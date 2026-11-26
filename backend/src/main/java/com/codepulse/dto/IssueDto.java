package com.codepulse.dto;

import com.codepulse.entity.Issue;

public class IssueDto {
    private Long id;
    private Long analysisId;
    private Long projectId;
    private String issueType;
    private Issue.Severity severity;
    private Integer lineNumber;
    private String fileName;
    private String description;
    private String solution;
    private String ruleCategory;
    private String codeSnippet;
    private Issue.Status status = Issue.Status.OPEN;
    private Long assignedToId;
    private String assignedToName;
    private String cweId;
    private String remediationNotes;
    private String updatedAt;

    public IssueDto() {}

    public IssueDto(Issue issue) {
        this.id = issue.getId();
        if (issue.getAnalysis() != null) {
            this.analysisId = issue.getAnalysis().getId();
            if (issue.getAnalysis().getProject() != null) {
                this.projectId = issue.getAnalysis().getProject().getId();
            }
        }
        this.issueType = issue.getIssueType();
        this.severity = issue.getSeverity();
        this.lineNumber = issue.getLineNumber();
        this.fileName = issue.getFileName();
        this.description = issue.getDescription();
        this.solution = issue.getSolution();
        this.ruleCategory = issue.getRuleCategory();
        this.codeSnippet = issue.getCodeSnippet();
        this.status = issue.getStatus() != null ? issue.getStatus() : Issue.Status.OPEN;
        if (issue.getAssignedTo() != null) {
            this.assignedToId = issue.getAssignedTo().getId();
            this.assignedToName = issue.getAssignedTo().getName();
        }
        this.cweId = issue.getCweId();
        this.remediationNotes = issue.getRemediationNotes();
        if (issue.getUpdatedAt() != null) {
            this.updatedAt = issue.getUpdatedAt().toString();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getAnalysisId() { return analysisId; }
    public void setAnalysisId(Long analysisId) { this.analysisId = analysisId; }

    public Long getProjectId() { return projectId; }
    public void setProjectId(Long projectId) { this.projectId = projectId; }

    public String getIssueType() { return issueType; }
    public void setIssueType(String issueType) { this.issueType = issueType; }

    public Issue.Severity getSeverity() { return severity; }
    public void setSeverity(Issue.Severity severity) { this.severity = severity; }

    public Integer getLineNumber() { return lineNumber; }
    public void setLineNumber(Integer lineNumber) { this.lineNumber = lineNumber; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getSolution() { return solution; }
    public void setSolution(String solution) { this.solution = solution; }

    public String getRuleCategory() { return ruleCategory; }
    public void setRuleCategory(String ruleCategory) { this.ruleCategory = ruleCategory; }

    public String getCodeSnippet() { return codeSnippet; }
    public void setCodeSnippet(String codeSnippet) { this.codeSnippet = codeSnippet; }

    public Issue.Status getStatus() { return status; }
    public void setStatus(Issue.Status status) { this.status = status; }

    public Long getAssignedToId() { return assignedToId; }
    public void setAssignedToId(Long assignedToId) { this.assignedToId = assignedToId; }

    public String getAssignedToName() { return assignedToName; }
    public void setAssignedToName(String assignedToName) { this.assignedToName = assignedToName; }

    public String getCweId() { return cweId; }
    public void setCweId(String cweId) { this.cweId = cweId; }

    public String getRemediationNotes() { return remediationNotes; }
    public void setRemediationNotes(String remediationNotes) { this.remediationNotes = remediationNotes; }

    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
