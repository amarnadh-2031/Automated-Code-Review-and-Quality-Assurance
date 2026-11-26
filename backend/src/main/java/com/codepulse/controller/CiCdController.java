package com.codepulse.controller;

import com.codepulse.dto.AnalysisResultDto;
import com.codepulse.entity.Analysis;
import com.codepulse.entity.Project;
import com.codepulse.entity.User;
import com.codepulse.repository.AnalysisRepository;
import com.codepulse.repository.ProjectRepository;
import com.codepulse.repository.UserRepository;
import com.codepulse.service.CodeAnalyzerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/cicd")
public class CiCdController {

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CodeAnalyzerService codeAnalyzerService;

    /**
     * Webhook-triggered code review execution.
     * Can be invoked by GitHub, GitLab, or Bitbucket webhooks upon git push.
     */
    @PostMapping("/webhook/{projectId}")
    public ResponseEntity<?> handleGitWebhook(
            @PathVariable Long projectId,
            @RequestHeader(value = "X-CodePulse-Token", required = false) String token,
            @RequestBody(required = false) Map<String, Object> payload) {

        Project project = projectRepository.findById(projectId).orElse(null);
        if (project == null) {
            return ResponseEntity.notFound().build();
        }

        // Webhook trigger triggers asynchronous project analysis
        try {
            Analysis analysis = codeAnalyzerService.analyzeProject(projectId);
            Map<String, Object> resp = new HashMap<>();
            resp.put("status", "SUCCESS");
            resp.put("projectId", projectId);
            resp.put("projectName", project.getProjectName());
            resp.put("qualityGate", project.getQualityGateStatus());
            resp.put("overallScore", analysis.getOverallScore());
            return ResponseEntity.ok(resp);
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("error", ex.getMessage()));
        }
    }

    /**
     * Direct CI/CD Pipeline Scan Trigger Endpoint.
     * Used by GitHub Actions, Jenkins, or CLI runners:
     * curl -X POST http://localhost:8085/api/cicd/scan-trigger -F "file=@app.zip" -F "projectName=MyApp"
     */
    @PostMapping("/scan-trigger")
    public ResponseEntity<?> runPipelineScan(
            @RequestParam("file") MultipartFile file,
            @RequestParam("projectName") String projectName,
            @RequestParam(value = "language", defaultValue = "Java") String language,
            @RequestParam(value = "version", defaultValue = "CI-Build") String version,
            @RequestParam(value = "commitHash", required = false) String commitHash,
            @RequestParam(value = "branch", defaultValue = "main") String branch) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No archive provided."));
        }

        try {
            File uploadFolder = new File(uploadDir);
            if (!uploadFolder.exists()) uploadFolder.mkdirs();

            String safeBaseName = (file.getOriginalFilename() != null ? file.getOriginalFilename() : "ci_project.zip")
                    .replaceAll("[^a-zA-Z0-9_\\-\\.]", "_");
            String fileName = System.currentTimeMillis() + "_ci_" + safeBaseName;
            Path targetPath = Paths.get(uploadDir, fileName);
            Files.copy(file.getInputStream(), targetPath);

            // Default CI service user or first admin
            User ciUser = userRepository.findAll().stream().findFirst().orElse(null);
            if (ciUser == null) {
                return ResponseEntity.internalServerError().body(Map.of("error", "No users initialized in database."));
            }

            Project project = new Project(ciUser, projectName, language, targetPath.toString(), file.getSize(), version, null);
            project.setBranch(branch);
            project.setCommitHash(commitHash);
            Project savedProject = projectRepository.save(project);

            // Execute synchronous scan for CI pipeline feedback
            Analysis analysis = codeAnalyzerService.analyzeProject(savedProject.getId());

            Map<String, Object> ciResult = new HashMap<>();
            ciResult.put("projectId", savedProject.getId());
            ciResult.put("projectName", savedProject.getProjectName());
            ciResult.put("qualityScore", analysis.getOverallScore());
            ciResult.put("securityScore", analysis.getSecurity());
            ciResult.put("maintainabilityScore", analysis.getMaintainability());
            ciResult.put("qualityGateStatus", savedProject.getQualityGateStatus());
            ciResult.put("qualityGatePassed", analysis.getQualityGatePassed());
            ciResult.put("qualityGateDetails", analysis.getQualityGateDetails());
            ciResult.put("exitCode", Boolean.TRUE.equals(analysis.getQualityGatePassed()) ? 0 : 1);

            return ResponseEntity.ok(ciResult);

        } catch (IOException ex) {
            return ResponseEntity.internalServerError().body(Map.of("error", ex.getMessage()));
        }
    }

    /**
     * Downloadable GitHub Actions Workflow Example
     */
    @GetMapping("/templates/github-actions")
    public ResponseEntity<Map<String, String>> getGitHubActionsTemplate() {
        String yaml = """
name: CodePulse Quality & Security Assurance

on:
  push:
    branches: [ "main", "develop" ]
  pull_request:
    branches: [ "main" ]

jobs:
  code-review:
    name: CodePulse Automated Code Review
    runs-on: ubuntu-latest

    steps:
    - name: Checkout Source Code
      uses: actions/checkout@v4

    - name: Package Project Repository
      run: |
        zip -r project.zip . -x "*.git*" "*target*" "*node_modules*" "*build*"

    - name: Trigger CodePulse Quality Gate Scan
      id: codepulse_scan
      run: |
        RESPONSE=$(curl -s -X POST "${{ secrets.CODEPULSE_SERVER_URL }}/api/cicd/scan-trigger" \\
          -F "file=@project.zip" \\
          -F "projectName=${{ github.repository }}" \\
          -F "commitHash=${{ github.sha }}" \\
          -F "branch=${{ github.ref_name }}")
        
        echo "Scan Result: $RESPONSE"
        EXIT_CODE=$(echo $RESPONSE | jq -r '.exitCode')
        GATE_STATUS=$(echo $RESPONSE | jq -r '.qualityGateStatus')
        SCORE=$(echo $RESPONSE | jq -r '.qualityScore')
        
        echo "Quality Gate: $GATE_STATUS (Overall Quality Score: $SCORE/100)"
        
        if [ "$EXIT_CODE" -ne 0 ]; then
          echo "::error::CodePulse Quality Gate Failed! Refusing build."
          exit 1
        fi
""";
        return ResponseEntity.ok(Map.of("content", yaml, "filename", "codepulse.yml"));
    }

    /**
     * Downloadable Jenkinsfile Pipeline Example
     */
    @GetMapping("/templates/jenkinsfile")
    public ResponseEntity<Map<String, String>> getJenkinsfileTemplate(
            @RequestParam(value = "serverUrl", required = false) String serverUrl,
            jakarta.servlet.http.HttpServletRequest request) {
        String baseUrl = (serverUrl != null && !serverUrl.isBlank())
                ? serverUrl
                : org.springframework.web.servlet.support.ServletUriComponentsBuilder.fromRequestUri(request)
                        .replacePath(null)
                        .build()
                        .toUriString();
        String jenkinsfile = """
pipeline {
    agent any

    environment {
        CODEPULSE_URL = '%s'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Archive Code') {
            steps {
                sh 'zip -r project.zip . -x "*.git*" "*target*" "*node_modules*" "*build*"'
            }
        }

        stage('CodePulse QA Scan') {
            steps {
                script {
                    def response = sh(
                        script: "curl -s -X POST '${CODEPULSE_URL}/api/cicd/scan-trigger' -F 'file=@project.zip' -F 'projectName=${JOB_NAME}'",
                        returnStdout: true
                    ).trim()
                    echo "CodePulse Response: ${response}"
                    if (response.contains('"exitCode":1') || response.contains('"qualityGateStatus":"FAILED"')) {
                        error("CodePulse Quality Gate FAILED. Halting build.")
                    }
                }
            }
        }
    }
}
""".formatted(baseUrl);
        return ResponseEntity.ok(Map.of("content", jenkinsfile, "filename", "Jenkinsfile"));
    }
}
