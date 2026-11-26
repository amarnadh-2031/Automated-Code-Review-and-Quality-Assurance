package com.codepulse.service;

import com.codepulse.entity.*;
import com.codepulse.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.File;
import java.util.List;

@Service
public class ProjectService {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private IssueRepository issueRepository;

    @Autowired
    private IssueCommentRepository issueCommentRepository;

    @Autowired
    private ReviewJobRepository reviewJobRepository;

    @Autowired
    private CodeReviewReportRepository codeReviewReportRepository;

    @Autowired
    private EmailDeliveryRepository emailDeliveryRepository;

    @Autowired
    private ReportRepository reportRepository;

    /**
     * Deletes a project and all dependent records in dependency order so JPA/H2/MySQL/PostgreSQL
     * never fail on foreign key constraints.
     */
    @Transactional
    public void deleteProjectCascade(Project project) {
        if (project == null) return;

        analysisRepository.findByProject(project).ifPresent(analysis -> {
            List<Issue> issues = issueRepository.findByAnalysis(analysis);
            for (Issue issue : issues) {
                issueCommentRepository.deleteByIssue(issue);
            }
            issueRepository.deleteAll(issues);
            analysisRepository.delete(analysis);
        });

        reviewJobRepository.findByProject(project).ifPresent(job -> {
            emailDeliveryRepository.findByReviewJob(job).ifPresent(emailDeliveryRepository::delete);
            codeReviewReportRepository.findByReviewJob(job).ifPresent(rep -> {
                deleteFileQuietly(rep.getPdfPath());
                codeReviewReportRepository.delete(rep);
            });
            reviewJobRepository.delete(job);
        });

        reportRepository.findByProject(project).ifPresent(rep -> {
            deleteFileQuietly(rep.getReportPath());
            reportRepository.delete(rep);
        });

        deleteFileQuietly(project.getFilePath());
        projectRepository.delete(project);
    }

    private void deleteFileQuietly(String path) {
        if (path == null || path.isBlank() || "N/A".equals(path)) return;
        try {
            File file = new File(path);
            if (file.exists() && file.isFile()) {
                file.delete();
            }
        } catch (Exception ignored) {
        }
    }
}

