package com.codepulse.dto;

import com.codepulse.entity.Analysis;
import java.time.LocalDateTime;
import java.util.List;

public class AnalysisResultDto {
    private Long id;
    private Long projectId;
    private String projectName;
    private Integer overallScore;
    private Integer maintainability;
    private Integer security;
    private Integer performance;
    private Integer readability;
    private Integer complexity;
    private Integer reliability;
    private Integer technicalDebtMinutes;
    private Boolean qualityGatePassed;
    private String qualityGateDetails;
    private Integer linesOfCode;
    private Integer totalFiles;
    private LocalDateTime createdAt;

    private List<IssueDto> issues;
    private List<String> aiSuggestions;

    public AnalysisResultDto() {}

    public AnalysisResultDto(Analysis analysis) {
        this.id = analysis.getId();
        if (analysis.getProject() != null) {
            this.projectId = analysis.getProject().getId();
            this.projectName = analysis.getProject().getProjectName();
        }
        this.overallScore = analysis.getOverallScore();
        this.maintainability = analysis.getMaintainability();
        this.security = analysis.getSecurity();
        this.performance = analysis.getPerformance();
        this.readability = analysis.getReadability();
        this.complexity = analysis.getComplexity();
        this.reliability = analysis.getReliability();
        this.technicalDebtMinutes = analysis.getTechnicalDebtMinutes();
        this.qualityGatePassed = analysis.getQualityGatePassed();
        this.qualityGateDetails = analysis.getQualityGateDetails();
        this.linesOfCode = analysis.getLinesOfCode();
        this.totalFiles = analysis.getTotalFiles();
        this.createdAt = analysis.getCreatedAt();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getProjectId() { return projectId; }
    public void setProjectId(Long projectId) { this.projectId = projectId; }

    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }

    public Integer getOverallScore() { return overallScore; }
    public void setOverallScore(Integer overallScore) { this.overallScore = overallScore; }

    public Integer getMaintainability() { return maintainability; }
    public void setMaintainability(Integer maintainability) { this.maintainability = maintainability; }

    public Integer getSecurity() { return security; }
    public void setSecurity(Integer security) { this.security = security; }

    public Integer getPerformance() { return performance; }
    public void setPerformance(Integer performance) { this.performance = performance; }

    public Integer getReadability() { return readability; }
    public void setReadability(Integer readability) { this.readability = readability; }

    public Integer getComplexity() { return complexity; }
    public void setComplexity(Integer complexity) { this.complexity = complexity; }

    public Integer getLinesOfCode() { return linesOfCode; }
    public void setLinesOfCode(Integer linesOfCode) { this.linesOfCode = linesOfCode; }

    public Integer getTotalFiles() { return totalFiles; }
    public void setTotalFiles(Integer totalFiles) { this.totalFiles = totalFiles; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public List<IssueDto> getIssues() { return issues; }
    public void setIssues(List<IssueDto> issues) { this.issues = issues; }

    public List<String> getAiSuggestions() { return aiSuggestions; }
    public void setAiSuggestions(List<String> aiSuggestions) { this.aiSuggestions = aiSuggestions; }

    public Integer getReliability() { return reliability; }
    public void setReliability(Integer reliability) { this.reliability = reliability; }

    public Integer getTechnicalDebtMinutes() { return technicalDebtMinutes; }
    public void setTechnicalDebtMinutes(Integer technicalDebtMinutes) { this.technicalDebtMinutes = technicalDebtMinutes; }

    public Boolean getQualityGatePassed() { return qualityGatePassed; }
    public void setQualityGatePassed(Boolean qualityGatePassed) { this.qualityGatePassed = qualityGatePassed; }

    public String getQualityGateDetails() { return qualityGateDetails; }
    public void setQualityGateDetails(String qualityGateDetails) { this.qualityGateDetails = qualityGateDetails; }
}
