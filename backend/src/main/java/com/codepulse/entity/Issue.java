package com.codepulse.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "issues")
public class Issue {

    public enum Severity {
        CRITICAL,
        HIGH,
        MEDIUM,
        LOW
    }

    public enum Status {
        OPEN,
        IN_PROGRESS,
        RESOLVED,
        ACCEPTED_RISK
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "analysis_id", nullable = false)
    private Analysis analysis;

    @Column(name = "issue_type", nullable = false)
    private String issueType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Severity severity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.OPEN;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "assigned_to_id")
    private User assignedTo;

    @Column(name = "line_number")
    private Integer lineNumber;

    @Column(name = "file_name")
    private String fileName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String solution;

    @Column(name = "rule_category")
    private String ruleCategory;

    @Column(name = "code_snippet", columnDefinition = "TEXT")
    private String codeSnippet;

    @Column(name = "cwe_id")
    private String cweId;

    @Column(name = "remediation_notes", columnDefinition = "TEXT")
    private String remediationNotes;

    @Column(name = "updated_at")
    private java.time.LocalDateTime updatedAt = java.time.LocalDateTime.now();

    public Issue() {}

    public Issue(Analysis analysis, String issueType, Severity severity, Integer lineNumber, String fileName, String description, String solution, String ruleCategory) {
        this.analysis = analysis;
        this.issueType = issueType;
        this.severity = severity;
        this.lineNumber = lineNumber;
        this.fileName = fileName;
        this.description = description;
        this.solution = solution;
        this.ruleCategory = ruleCategory;
    }

    public Issue(Analysis analysis, String issueType, Severity severity, Integer lineNumber, String fileName, String description, String solution, String ruleCategory, String codeSnippet) {
        this(analysis, issueType, severity, lineNumber, fileName, description, solution, ruleCategory);
        this.codeSnippet = codeSnippet;
    }

    public Issue(Analysis analysis, String issueType, Severity severity, Integer lineNumber, String fileName, String description, String solution, String ruleCategory, String codeSnippet, String cweId) {
        this(analysis, issueType, severity, lineNumber, fileName, description, solution, ruleCategory, codeSnippet);
        this.cweId = cweId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Analysis getAnalysis() { return analysis; }
    public void setAnalysis(Analysis analysis) { this.analysis = analysis; }

    public String getIssueType() { return issueType; }
    public void setIssueType(String issueType) { this.issueType = issueType; }

    public Severity getSeverity() { return severity; }
    public void setSeverity(Severity severity) { this.severity = severity; }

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

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }

    public User getAssignedTo() { return assignedTo; }
    public void setAssignedTo(User assignedTo) { this.assignedTo = assignedTo; }

    public String getCweId() { return cweId; }
    public void setCweId(String cweId) { this.cweId = cweId; }

    public String getRemediationNotes() { return remediationNotes; }
    public void setRemediationNotes(String remediationNotes) { this.remediationNotes = remediationNotes; }

    public java.time.LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(java.time.LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
