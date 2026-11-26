package com.codepulse.controller;

import com.codepulse.dto.ProjectDto;
import com.codepulse.entity.Analysis;
import com.codepulse.entity.Issue;
import com.codepulse.entity.Project;
import com.codepulse.entity.ReviewJob;
import com.codepulse.entity.User;
import com.codepulse.repository.AnalysisRepository;
import com.codepulse.repository.IssueRepository;
import com.codepulse.repository.ProjectRepository;
import com.codepulse.repository.ReviewJobRepository;
import com.codepulse.service.CodeAnalyzerService;
import com.codepulse.service.AnalysisQueueManager;
import com.codepulse.service.AuditService;
import com.codepulse.service.ProjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private IssueRepository issueRepository;

    @Autowired
    private CodeAnalyzerService codeAnalyzerService;

    @Autowired
    private AnalysisQueueManager analysisQueueManager;

    @Autowired
    private AuditService auditService;

    @Autowired
    private ReviewJobRepository reviewJobRepository;

    @Autowired
    private ProjectService projectService;

    private static final Set<String> SUPPORTED_EXTENSIONS = Set.of(
            ".zip", ".java", ".js", ".jsx", ".ts", ".tsx", ".py", ".cs", ".cpp", ".c", ".go", ".php", ".rb"
    );

    private boolean isSupportedUpload(String filename) {
        String lower = filename.toLowerCase();
        return SUPPORTED_EXTENSIONS.stream().anyMatch(lower::endsWith);
    }

    /**
     * Single Project Upload Endpoint with enhanced metadata
     */
    @PostMapping("/upload")
    public ResponseEntity<?> uploadProject(
            @RequestParam("file") MultipartFile file,
            @RequestParam("projectName") String projectName,
            @RequestParam("language") String language,
            @RequestParam(value = "version", required = false, defaultValue = "1.0.0") String version,
            @RequestParam(value = "gitUrl", required = false) String gitUrl,
            @RequestParam(value = "branch", required = false, defaultValue = "main") String branch,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized", "message", "Please sign in to upload a project."));
        }

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "File is empty", "message", "Uploaded file is empty."));
        }

        String originalFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "project.zip";
        if (!isSupportedUpload(originalFilename)) {
            String msg = "Unsupported file type. Upload a .zip archive or supported source file (.java, .js, .jsx, .ts, .tsx, .py, .cs, .cpp, .c, .go, .php, .rb).";
            return ResponseEntity.badRequest().body(Map.of("error", msg, "message", msg));
        }

        try {
            File uploadFolder = new File(uploadDir);
            if (!uploadFolder.exists()) uploadFolder.mkdirs();

            // Sanitize filename to prevent directory traversal
            String safeBaseName = originalFilename.replaceAll("[^a-zA-Z0-9_\\-\\.]", "_");
            String fileName = System.currentTimeMillis() + "_" + safeBaseName;
            Path targetPath = Paths.get(uploadDir, fileName);
            Files.copy(file.getInputStream(), targetPath);

            Project project = new Project(user, projectName, language, targetPath.toString(), file.getSize(), version, gitUrl);
            project.setBranch(branch != null ? branch : "main");
            Project savedProject = projectRepository.save(project);
            
            // Create ReviewJob in persistent queue
            ReviewJob job = new ReviewJob();
            job.setJobId(UUID.randomUUID().toString());
            job.setProject(savedProject);
            job.setDeveloper(user);
            job.setProjectName(projectName);
            job.setTechnology(language);
            job.setFilePath(targetPath.toString());
            job.setFileName(originalFilename);
            job.setFileSize(file.getSize());
            job.setStatus(ReviewJob.JobStatus.QUEUED);
            job.setQueuePosition(0);
            job.setProgressPercentage(0);
            job.setCurrentProcessingStep("Queued for review");
            reviewJobRepository.save(job);

            auditService.log(user, "PROJECT_UPLOADED", "Uploaded project: " + savedProject.getProjectName() + " (Version: " + version + ")", null);

            // Submit to background queue for execution
            try {
                analysisQueueManager.submitProjectJob(job.getId());
            } catch (Exception ex) {
                // Background submit error logged by queue manager
            }

            return ResponseEntity.ok(mapToDto(savedProject));

        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to save upload: " + e.getMessage()));
        }
    }

    /**
     * Multi-Project and Bulk Code Upload Endpoint
     */
    @PostMapping("/bulk-upload")
    public ResponseEntity<?> bulkUploadProjects(
            @RequestParam("files") List<MultipartFile> files,
            @RequestParam("projectNames") List<String> projectNames,
            @RequestParam("languages") List<String> languages,
            @RequestParam(value = "versions", required = false) List<String> versions,
            @RequestParam(value = "gitUrls", required = false) List<String> gitUrls,
            @AuthenticationPrincipal User user) {

        if (files == null || files.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No files provided for bulk upload"));
        }

        List<ProjectDto> uploadedProjects = new ArrayList<>();
        List<String> errors = new ArrayList<>();

        File uploadFolder = new File(uploadDir);
        if (!uploadFolder.exists()) uploadFolder.mkdirs();

        for (int i = 0; i < files.size(); i++) {
            MultipartFile file = files.get(i);
            String projectName = (projectNames != null && i < projectNames.size()) ? projectNames.get(i) : ("Project-" + (i + 1));
            String language = (languages != null && i < languages.size()) ? languages.get(i) : "Multi-Language";
            String version = (versions != null && i < versions.size()) ? versions.get(i) : "1.0.0";
            String gitUrl = (gitUrls != null && i < gitUrls.size()) ? gitUrls.get(i) : null;

            if (file.isEmpty()) {
                errors.add("File at index " + i + " is empty.");
                continue;
            }

            String originalFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : ("project_" + i + ".zip");
            if (!isSupportedUpload(originalFilename)) {
                errors.add("File '" + originalFilename + "' rejected: unsupported archive or source extension.");
                continue;
            }

            try {
                String safeBaseName = originalFilename.replaceAll("[^a-zA-Z0-9_\\-\\.]", "_");
                String fileName = System.currentTimeMillis() + "_" + i + "_" + safeBaseName;
                Path targetPath = Paths.get(uploadDir, fileName);
                Files.copy(file.getInputStream(), targetPath);

                Project project = new Project(user, projectName, language, targetPath.toString(), file.getSize(), version, gitUrl);
                Project savedProject = projectRepository.save(project);

                ReviewJob job = new ReviewJob();
                job.setJobId(UUID.randomUUID().toString());
                job.setProject(savedProject);
                job.setDeveloper(user);
                job.setProjectName(projectName);
                job.setTechnology(language);
                job.setFilePath(targetPath.toString());
                job.setFileName(originalFilename);
                job.setFileSize(file.getSize());
                job.setStatus(ReviewJob.JobStatus.QUEUED);
                job.setQueuePosition(0);
                job.setProgressPercentage(0);
                job.setCurrentProcessingStep("Queued for review");
                reviewJobRepository.save(job);

                auditService.log(user, "BULK_PROJECT_UPLOADED", "Batch uploaded: " + projectName, null);

                // Queue worker
                analysisQueueManager.submitProjectJob(job.getId());
                uploadedProjects.add(mapToDto(savedProject));

            } catch (Exception ex) {
                errors.add("Failed to process '" + originalFilename + "': " + ex.getMessage());
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("uploadedCount", uploadedProjects.size());
        response.put("projects", uploadedProjects);
        response.put("errors", errors);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<ProjectDto>> getUserProjects(@AuthenticationPrincipal User user) {
        List<Project> projects;
        if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER) {
            projects = projectRepository.findAllByOrderByUploadDateDesc();
        } else {
            projects = projectRepository.findByUserOrderByUploadDateDesc(user);
        }

        List<ProjectDto> dtoList = projects.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtoList);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDto> getProjectById(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Optional<Project> projectOpt = projectRepository.findById(id);
        if (projectOpt.isPresent()) {
            Project p = projectOpt.get();
            if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER || p.getUser().getId().equals(user.getId())) {
                return ResponseEntity.ok(mapToDto(p));
            }
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Optional<Project> projectOpt = projectRepository.findById(id);
        if (projectOpt.isPresent()) {
            Project p = projectOpt.get();
            if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER || p.getUser().getId().equals(user.getId())) {
                String deletedName = p.getProjectName();
                projectService.deleteProjectCascade(p);
                auditService.log(user, "PROJECT_DELETED", "Deleted project: " + deletedName + " (ID: " + id + ")", null);
                return ResponseEntity.ok().build();
            }
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.notFound().build();
    }

    private ProjectDto mapToDto(Project project) {
        ProjectDto dto = new ProjectDto(project);
        
        reviewJobRepository.findByProject(project).ifPresent(job -> {
            dto.setJobId(job.getJobId());
        });

        Optional<Analysis> analysisOpt = analysisRepository.findByProject(project);
        if (analysisOpt.isPresent()) {
            Analysis a = analysisOpt.get();
            dto.setOverallScore(a.getOverallScore());
            List<Issue> issues = issueRepository.findByAnalysis(a);
            dto.setTotalIssues(issues.size());
            dto.setCriticalIssues((int) issues.stream().filter(i -> i.getSeverity() == Issue.Severity.CRITICAL).count());
        }
        return dto;
    }
}
