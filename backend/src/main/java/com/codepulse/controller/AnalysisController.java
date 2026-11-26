package com.codepulse.controller;

import com.codepulse.dto.*;
import com.codepulse.entity.*;
import com.codepulse.repository.*;
import com.codepulse.service.AiSuggestionService;
import com.codepulse.service.CodeAnalyzerService;
import com.codepulse.service.AnalysisQueueManager;
import com.codepulse.service.PdfReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analysis")
public class AnalysisController {

    @Autowired
    private CodeAnalyzerService codeAnalyzerService;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private IssueRepository issueRepository;

    @Autowired
    private IssueCommentRepository issueCommentRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private AiSuggestionService aiSuggestionService;

    @Autowired
    private ReviewJobRepository reviewJobRepository;

    @Autowired
    private CodeReviewReportRepository codeReviewReportRepository;

    @Autowired
    private EmailDeliveryRepository emailDeliveryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AnalysisQueueManager analysisQueueManager;

    @Autowired
    private PdfReportService pdfReportService;

    private boolean canAccessProject(User user, Project project) {
        return user != null && (user.getRole() == User.Role.ADMIN
                || user.getRole() == User.Role.PROJECT_MANAGER
                || (project.getUser() != null && project.getUser().getId().equals(user.getId())));
    }

    @PostMapping("/analyze/{projectId}")
    public ResponseEntity<AnalysisResultDto> analyzeProject(@PathVariable Long projectId, @AuthenticationPrincipal User user) {
        Optional<Project> projectOpt = projectRepository.findById(projectId);
        if (projectOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        if (!canAccessProject(user, projectOpt.get())) {
            return ResponseEntity.status(403).build();
        }
        Analysis analysis = codeAnalyzerService.analyzeProject(projectId);
        return ResponseEntity.ok(buildAnalysisResult(analysis));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AnalysisResultDto> getAnalysisById(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Optional<Analysis> analysisOpt = analysisRepository.findById(id);
        if (analysisOpt.isPresent()) {
            Analysis a = analysisOpt.get();
            if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER || a.getProject().getUser().getId().equals(user.getId())) {
                return ResponseEntity.ok(buildAnalysisResult(a));
            }
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<AnalysisResultDto> getAnalysisByProjectId(@PathVariable Long projectId, @AuthenticationPrincipal User user) {
        Optional<Analysis> analysisOpt = analysisRepository.findByProjectId(projectId);
        if (analysisOpt.isPresent()) {
            Analysis a = analysisOpt.get();
            if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER || a.getProject().getUser().getId().equals(user.getId())) {
                return ResponseEntity.ok(buildAnalysisResult(a));
            }
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/issues/{analysisId}")
    public ResponseEntity<List<IssueDto>> getIssuesForAnalysis(@PathVariable Long analysisId, @AuthenticationPrincipal User user) {
        Optional<Analysis> analysisOpt = analysisRepository.findById(analysisId);
        if (analysisOpt.isPresent()) {
            Analysis a = analysisOpt.get();
            if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER || a.getProject().getUser().getId().equals(user.getId())) {
                List<Issue> issues = issueRepository.findByAnalysisId(analysisId);
                List<IssueDto> dtoList = issues.stream().map(IssueDto::new).collect(Collectors.toList());
                return ResponseEntity.ok(dtoList);
            }
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/issues/{id}/status")
    public ResponseEntity<IssueDto> updateIssueStatus(
            @PathVariable Long id,
            @RequestParam("status") Issue.Status status,
            @RequestParam(value = "notes", required = false) String notes,
            @AuthenticationPrincipal User user) {
        Issue issue = issueRepository.findById(id).orElse(null);
        if (issue == null) return ResponseEntity.notFound().build();
        if (!canAccessProject(user, issue.getAnalysis().getProject())) {
            return ResponseEntity.status(403).build();
        }
        issue.setStatus(status);
        if (notes != null) issue.setRemediationNotes(notes);
        issue.setUpdatedAt(LocalDateTime.now());
        Issue saved = issueRepository.save(issue);
        return ResponseEntity.ok(new IssueDto(saved));
    }

    @PutMapping("/issues/{id}/assign")
    public ResponseEntity<IssueDto> assignIssue(
            @PathVariable Long id,
            @RequestParam(value = "developerId", required = false) Long developerId,
            @AuthenticationPrincipal User user) {
        Issue issue = issueRepository.findById(id).orElse(null);
        if (issue == null) return ResponseEntity.notFound().build();
        if (!canAccessProject(user, issue.getAnalysis().getProject())) {
            return ResponseEntity.status(403).build();
        }
        User dev = developerId != null ? userRepository.findById(developerId).orElse(null) : null;
        issue.setAssignedTo(dev);
        issue.setUpdatedAt(LocalDateTime.now());
        Issue saved = issueRepository.save(issue);
        return ResponseEntity.ok(new IssueDto(saved));
    }

    @GetMapping("/issues/{id}/comments")
    public ResponseEntity<List<IssueCommentDto>> getIssueComments(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Issue issue = issueRepository.findById(id).orElse(null);
        if (issue == null) return ResponseEntity.notFound().build();
        if (!canAccessProject(user, issue.getAnalysis().getProject())) {
            return ResponseEntity.status(403).build();
        }
        List<IssueComment> comments = issueCommentRepository.findByIssueIdOrderByCreatedAtAsc(id);
        return ResponseEntity.ok(comments.stream().map(IssueCommentDto::new).collect(Collectors.toList()));
    }

    @PostMapping("/issues/{id}/comments")
    public ResponseEntity<IssueCommentDto> addIssueComment(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User user) {
        Issue issue = issueRepository.findById(id).orElse(null);
        if (issue == null) return ResponseEntity.notFound().build();
        if (!canAccessProject(user, issue.getAnalysis().getProject())) {
            return ResponseEntity.status(403).build();
        }
        String commentText = body.get("comment");
        if (commentText == null || commentText.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        IssueComment comment = new IssueComment(issue, user, commentText.trim());
        IssueComment saved = issueCommentRepository.save(comment);
        return ResponseEntity.ok(new IssueCommentDto(saved));
    }

    @PostMapping("/ai/ask/{issueId}")
    public ResponseEntity<Map<String, String>> askAiAboutFinding(
            @PathVariable Long issueId,
            @RequestBody(required = false) Map<String, String> body) {
        String question = body != null ? body.get("question") : null;
        Map<String, String> answer = aiSuggestionService.askAiAboutFinding(issueId, question);
        return ResponseEntity.ok(answer);
    }

    @GetMapping("/security")
    public ResponseEntity<Map<String, Object>> getSecurityAnalysis(@AuthenticationPrincipal User user) {
        Map<String, Object> sec = new HashMap<>();
        List<Issue> securityIssues = (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER)
                ? issueRepository.findByRuleCategory("Security")
                : issueRepository.findByRuleCategory("Security").stream()
                    .filter(i -> i.getAnalysis().getProject().getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());

        long criticalSec = securityIssues.stream().filter(i -> i.getSeverity() == Issue.Severity.CRITICAL).count();
        long highSec = securityIssues.stream().filter(i -> i.getSeverity() == Issue.Severity.HIGH).count();
        long mediumSec = securityIssues.stream().filter(i -> i.getSeverity() == Issue.Severity.MEDIUM).count();
        long lowSec = securityIssues.stream().filter(i -> i.getSeverity() == Issue.Severity.LOW).count();

        sec.put("totalSecurityIssues", securityIssues.size());
        sec.put("critical", criticalSec);
        sec.put("high", highSec);
        sec.put("medium", mediumSec);
        sec.put("low", lowSec);

        Map<String, Long> owaspBreakdown = securityIssues.stream()
                .collect(Collectors.groupingBy(i -> i.getCweId() != null ? i.getCweId() : "CWE-General", Collectors.counting()));
        sec.put("owaspBreakdown", owaspBreakdown);

        sec.put("securityIssues", securityIssues.stream().map(IssueDto::new).collect(Collectors.toList()));
        return ResponseEntity.ok(sec);
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getCodeQualityAnalytics(@AuthenticationPrincipal User user) {
        Map<String, Object> data = new HashMap<>();
        List<Project> projects = (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER)
                ? projectRepository.findAllByOrderByUploadDateDesc()
                : projectRepository.findByUserOrderByUploadDateDesc(user);

        List<Analysis> analyses = projects.stream()
                .map(p -> analysisRepository.findByProject(p).orElse(null))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        int totalTechDebtMinutes = analyses.stream().mapToInt(a -> a.getTechnicalDebtMinutes() != null ? a.getTechnicalDebtMinutes() : 0).sum();
        double totalTechDebtHours = Math.round((totalTechDebtMinutes / 60.0) * 10.0) / 10.0;
        data.put("totalTechnicalDebtHours", totalTechDebtHours);

        long gatesPassed = projects.stream().filter(p -> "PASSED".equalsIgnoreCase(p.getQualityGateStatus())).count();
        long gatesFailed = projects.stream().filter(p -> "FAILED".equalsIgnoreCase(p.getQualityGateStatus())).count();
        data.put("qualityGatesPassed", gatesPassed);
        data.put("qualityGatesFailed", gatesFailed);

        double avgMaintainability = analyses.stream().mapToInt(Analysis::getMaintainability).average().orElse(85.0);
        double avgReliability = analyses.stream().mapToInt(a -> a.getReliability() != null ? a.getReliability() : 85).average().orElse(85.0);
        double avgSecurity = analyses.stream().mapToInt(Analysis::getSecurity).average().orElse(85.0);
        double avgComplexity = analyses.stream().mapToInt(Analysis::getComplexity).average().orElse(80.0);

        data.put("averageMaintainability", Math.round(avgMaintainability * 10.0) / 10.0);
        data.put("averageReliability", Math.round(avgReliability * 10.0) / 10.0);
        data.put("averageSecurity", Math.round(avgSecurity * 10.0) / 10.0);
        data.put("averageComplexity", Math.round(avgComplexity * 10.0) / 10.0);

        Map<String, Long> languageDist = projects.stream()
                .collect(Collectors.groupingBy(Project::getLanguage, Collectors.counting()));
        data.put("languageDistribution", languageDist);

        List<Map<String, Object>> matrix = new ArrayList<>();
        for (Project p : projects) {
            analysisRepository.findByProject(p).ifPresent(a -> {
                Map<String, Object> item = new HashMap<>();
                item.put("projectName", p.getProjectName());
                item.put("overallScore", a.getOverallScore());
                item.put("maintainability", a.getMaintainability());
                item.put("security", a.getSecurity());
                item.put("complexity", a.getComplexity());
                item.put("reliability", a.getReliability() != null ? a.getReliability() : 85);
                item.put("qualityGate", p.getQualityGateStatus());
                matrix.add(item);
            });
        }
        data.put("projectMatrix", matrix);

        return ResponseEntity.ok(data);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDto> getDashboardStats(@AuthenticationPrincipal User user) {
        DashboardStatsDto stats = new DashboardStatsDto();

        List<Project> userProjects = (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER) ? 
                projectRepository.findAllByOrderByUploadDateDesc() : 
                projectRepository.findByUserOrderByUploadDateDesc(user);

        stats.setTotalProjects(userProjects.size());
        stats.setTotalReviews(userProjects.stream().filter(p -> p.getStatus() == Project.Status.COMPLETED).count());

        List<ReviewJob> userJobs = (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER) ? 
                reviewJobRepository.findAll() : 
                reviewJobRepository.findByDeveloperOrderByCreatedAtDesc(user);

        long pending = userJobs.stream().filter(j -> j.getStatus() == ReviewJob.JobStatus.QUEUED || j.getStatus() == ReviewJob.JobStatus.WAITING_FOR_PROCESSING).count();
        long processing = userJobs.stream().filter(j -> j.getStatus() == ReviewJob.JobStatus.PROCESSING || j.getStatus() == ReviewJob.JobStatus.AI_ANALYSIS_IN_PROGRESS || j.getStatus() == ReviewJob.JobStatus.GENERATING_REPORT).count();
        long completed = userJobs.stream().filter(j -> j.getStatus() == ReviewJob.JobStatus.COMPLETED).count();
        long failed = userJobs.stream().filter(j -> j.getStatus() == ReviewJob.JobStatus.FAILED).count();

        stats.setPendingJobs(pending);
        stats.setProjectsUnderAnalysis(processing);
        stats.setCompletedReports(completed);
        stats.setFailedJobs(failed);

        long devsCount = userRepository.findAll().stream().filter(u -> u.getRole() == User.Role.DEVELOPER).count();
        stats.setTotalDevelopers(devsCount);

        double avgDuration = userJobs.stream()
                .filter(j -> j.getStatus() == ReviewJob.JobStatus.COMPLETED && j.getStartedAt() != null && j.getCompletedAt() != null)
                .mapToLong(j -> java.time.Duration.between(j.getStartedAt(), j.getCompletedAt()).getSeconds())
                .average()
                .orElse(35.0);
        stats.setAverageProcessingTime(Math.round(avgDuration * 10.0) / 10.0);

        boolean isPrivileged = user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER;
        List<ProjectDto> recentUploads = userProjects.stream()
                .limit(5)
                .map(p -> {
                    ProjectDto dto = new ProjectDto(p);
                    analysisRepository.findByProject(p).ifPresent(a -> {
                        dto.setOverallScore(a.getOverallScore());
                        List<Issue> projIssues = issueRepository.findByAnalysis(a);
                        dto.setTotalIssues(projIssues.size());
                        dto.setCriticalIssues((int) projIssues.stream().filter(i -> i.getSeverity() == Issue.Severity.CRITICAL).count());
                    });
                    return dto;
                })
                .collect(Collectors.toList());
        stats.setRecentUploads(recentUploads);

        List<Analysis> scopedAnalyses = userProjects.stream()
                .map(p -> analysisRepository.findByProject(p).orElse(null))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        double avgScore = scopedAnalyses.stream()
                .mapToInt(Analysis::getOverallScore)
                .average()
                .orElse(0.0);
        stats.setAverageCodeQualityScore(Math.round(avgScore * 10.0) / 10.0);

        long criticals = isPrivileged ?
                issueRepository.countBySeverity(Issue.Severity.CRITICAL) :
                issueRepository.countByUserIdAndSeverity(user.getId(), Issue.Severity.CRITICAL);
        stats.setCriticalIssues(criticals);

        long highs = isPrivileged ?
                issueRepository.countBySeverity(Issue.Severity.HIGH) :
                issueRepository.countByUserIdAndSeverity(user.getId(), Issue.Severity.HIGH);
        stats.setWarnings(highs);

        long mediums = isPrivileged ?
                issueRepository.countBySeverity(Issue.Severity.MEDIUM) :
                issueRepository.countByUserIdAndSeverity(user.getId(), Issue.Severity.MEDIUM);
        long lows = isPrivileged ?
                issueRepository.countBySeverity(Issue.Severity.LOW) :
                issueRepository.countByUserIdAndSeverity(user.getId(), Issue.Severity.LOW);
        stats.setSuggestionsCount(mediums + lows);

        double avgSecurity = scopedAnalyses.stream()
                .mapToInt(Analysis::getSecurity)
                .average()
                .orElse(Math.max(65.0, 100.0 - (criticals * 10 + highs * 4)));
        stats.setSecurityScore(Math.round(avgSecurity * 10.0) / 10.0);

        List<Map<String, Object>> trends = new ArrayList<>();
        for (Project p : userProjects) {
            Optional<Analysis> a = analysisRepository.findByProject(p);
            if (a.isPresent()) {
                Map<String, Object> map = new HashMap<>();
                map.put("name", p.getProjectName());
                map.put("score", a.get().getOverallScore());
                map.put("security", a.get().getSecurity());
                map.put("maintainability", a.get().getMaintainability());
                trends.add(map);
            }
        }
        stats.setQualityTrends(trends);

        Map<String, Integer> dist = new HashMap<>();
        dist.put("CRITICAL", (int) criticals);
        dist.put("HIGH", (int) highs);
        dist.put("MEDIUM", (int) mediums);
        dist.put("LOW", (int) lows);
        stats.setIssueDistribution(dist);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/queue")
    public ResponseEntity<List<ReviewJobDto>> getReviewQueue(@AuthenticationPrincipal User user) {
        List<ReviewJob> jobs;
        if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER) {
            jobs = reviewJobRepository.findAllByOrderByCreatedAtDesc();
        } else {
            jobs = reviewJobRepository.findByDeveloperOrderByCreatedAtDesc(user);
        }

        List<ReviewJobDto> dtoList = jobs.stream()
                .map(this::mapToReviewJobDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtoList);
    }

    @GetMapping("/queue/job/{jobId}")
    public ResponseEntity<ReviewJobDto> getReviewJobStatus(@PathVariable String jobId, @AuthenticationPrincipal User user) {
        Optional<ReviewJob> jobOpt = Optional.empty();
        try {
            Long id = Long.parseLong(jobId);
            jobOpt = reviewJobRepository.findById(id);
        } catch (NumberFormatException e) {
            jobOpt = reviewJobRepository.findByJobId(jobId);
        }

        if (jobOpt.isPresent()) {
            ReviewJob job = jobOpt.get();
            if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER || job.getDeveloper().getId().equals(user.getId())) {
                return ResponseEntity.ok(mapToReviewJobDto(job));
            }
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/queue/cancel/{id}")
    public ResponseEntity<Void> cancelReviewJob(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Optional<ReviewJob> jobOpt = reviewJobRepository.findById(id);
        if (jobOpt.isPresent()) {
            ReviewJob job = jobOpt.get();
            if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER || job.getDeveloper().getId().equals(user.getId())) {
                boolean success = analysisQueueManager.cancelJob(id);
                return success ? ResponseEntity.ok().build() : ResponseEntity.badRequest().build();
            }
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/queue/retry/{id}")
    public ResponseEntity<Void> retryReviewJob(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Optional<ReviewJob> jobOpt = reviewJobRepository.findById(id);
        if (jobOpt.isPresent()) {
            ReviewJob job = jobOpt.get();
            if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER || job.getDeveloper().getId().equals(user.getId())) {
                analysisQueueManager.retryJob(id);
                return ResponseEntity.ok().build();
            }
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/queue/report/download/{id}")
    public ResponseEntity<org.springframework.core.io.Resource> downloadPdfReport(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Optional<ReviewJob> jobOpt = reviewJobRepository.findById(id);
        if (jobOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        ReviewJob job = jobOpt.get();
        if (user == null || (user.getRole() != User.Role.ADMIN && user.getRole() != User.Role.PROJECT_MANAGER && !job.getDeveloper().getId().equals(user.getId()))) {
            return ResponseEntity.status(403).build();
        }

        Optional<CodeReviewReport> reportOpt = codeReviewReportRepository.findByReviewJob(job);
        if (reportOpt.isPresent() && reportOpt.get().getPdfPath() != null && !"N/A".equals(reportOpt.get().getPdfPath())) {
            File file = new File(reportOpt.get().getPdfPath());
            if (file.exists() && file.isFile()) {
                org.springframework.core.io.Resource resource = new org.springframework.core.io.FileSystemResource(file);
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.getName() + "\"")
                        .contentType(MediaType.APPLICATION_PDF)
                        .body(resource);
            }
        }

        // Dynamically regenerate PDF if file is absent (e.g. seeded demo projects or ephemeral storage)
        Optional<Analysis> analysisOpt = analysisRepository.findByProject(job.getProject());
        if (analysisOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Analysis analysis = analysisOpt.get();
        List<String> aiSuggestions = aiSuggestionService.generateSuggestions(analysis);
        ByteArrayInputStream pdfStream = pdfReportService.generatePdfReport(job.getProject(), analysis, aiSuggestions);
        String safeName = job.getProjectName().replaceAll("[^a-zA-Z0-9_\\-]", "_");
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"CodePulse_Report_" + safeName + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(pdfStream));
    }

    @GetMapping("/queue/reports")
    public ResponseEntity<List<ReviewJobDto>> getCompletedReports(@AuthenticationPrincipal User user) {
        List<ReviewJob> jobs;
        if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.PROJECT_MANAGER) {
            jobs = reviewJobRepository.findAllByOrderByCreatedAtDesc();
        } else {
            jobs = reviewJobRepository.findByDeveloperOrderByCreatedAtDesc(user);
        }

        List<ReviewJobDto> dtoList = jobs.stream()
                .filter(job -> job.getStatus() == ReviewJob.JobStatus.COMPLETED)
                .map(this::mapToReviewJobDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtoList);
    }

    private ReviewJobDto mapToReviewJobDto(ReviewJob job) {
        List<ReviewJob.JobStatus> activeStatuses = Arrays.asList(
                ReviewJob.JobStatus.QUEUED,
                ReviewJob.JobStatus.WAITING_FOR_PROCESSING
        );
        long countBefore = reviewJobRepository.countJobsBefore(activeStatuses, job.getCreatedAt());
        int queuePosition = (job.getStatus() == ReviewJob.JobStatus.QUEUED || 
                             job.getStatus() == ReviewJob.JobStatus.WAITING_FOR_PROCESSING) ? 
                             (int) countBefore + 1 : 0;

        ReviewJobDto dto = new ReviewJobDto(job);
        dto.setQueuePosition(queuePosition);

        emailDeliveryRepository.findByReviewJob(job).ifPresent(ed -> {
            dto.setEmailStatus(ed.getEmailStatus().name());
            dto.setEmailFailureReason(ed.getFailureReason());
        });

        codeReviewReportRepository.findByReviewJob(job).ifPresent(rep -> {
            dto.setOverallScore(rep.getOverallQualityScore());
            dto.setHasReport(true);
        });

        return dto;
    }

    private AnalysisResultDto buildAnalysisResult(Analysis analysis) {
        AnalysisResultDto dto = new AnalysisResultDto(analysis);
        List<Issue> issues = issueRepository.findByAnalysis(analysis);
        dto.setIssues(issues.stream().map(IssueDto::new).collect(Collectors.toList()));
        dto.setAiSuggestions(aiSuggestionService.generateSuggestions(analysis));
        return dto;
    }
}
