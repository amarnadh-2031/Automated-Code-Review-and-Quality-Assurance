package com.codepulse.controller;

import com.codepulse.entity.Analysis;
import com.codepulse.entity.Project;
import com.codepulse.entity.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.codepulse.repository.AnalysisRepository;
import com.codepulse.repository.ProjectRepository;
import com.codepulse.service.AiSuggestionService;
import com.codepulse.service.PdfReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private PdfReportService pdfReportService;

    @Autowired
    private AiSuggestionService aiSuggestionService;

    @GetMapping("/download/{projectId}")
    public ResponseEntity<InputStreamResource> downloadReport(
            @PathVariable Long projectId,
            @AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found: " + projectId));

        if (user.getRole() != User.Role.ADMIN
                && user.getRole() != User.Role.PROJECT_MANAGER
                && !project.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }

        Analysis analysis = analysisRepository.findByProject(project)
                .orElseThrow(() -> new RuntimeException("Analysis not completed for project: " + projectId));

        List<String> aiSuggestions = aiSuggestionService.generateSuggestions(analysis);

        ByteArrayInputStream pdfStream = pdfReportService.generatePdfReport(project, analysis, aiSuggestions);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=CodePulse_Report_" + project.getProjectName().replaceAll("\\s+", "_") + ".pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(pdfStream));
    }
}
