package com.codepulse.dto;

import com.codepulse.entity.Project;
import java.time.LocalDateTime;

public class ProjectDto {
    private Long id;
    private Long userId;
    private String userName;
    private String projectName;
    private String language;
    private LocalDateTime uploadDate;
    private Project.Status status;
    private Long fileSize;
    private String jobId;
    private String version = "1.0.0";
    private String gitUrl;
    private String branch = "main";
    private String qualityGateStatus = "PENDING";

    // Optional Embedded Analysis Score Summary
    private Integer overallScore;
    private Integer criticalIssues;
    private Integer totalIssues;

    public ProjectDto() {}

    public ProjectDto(Project project) {
        this.id = project.getId();
        if (project.getUser() != null) {
            this.userId = project.getUser().getId();
            this.userName = project.getUser().getName();
        }
        this.projectName = project.getProjectName();
        this.language = project.getLanguage();
        this.uploadDate = project.getUploadDate();
        this.status = project.getStatus();
        this.fileSize = project.getFileSize();
        this.version = project.getVersion();
        this.gitUrl = project.getGitUrl();
        this.branch = project.getBranch();
        this.qualityGateStatus = project.getQualityGateStatus();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public LocalDateTime getUploadDate() { return uploadDate; }
    public void setUploadDate(LocalDateTime uploadDate) { this.uploadDate = uploadDate; }

    public Project.Status getStatus() { return status; }
    public void setStatus(Project.Status status) { this.status = status; }

    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }

    public String getJobId() { return jobId; }
    public void setJobId(String jobId) { this.jobId = jobId; }

    public Integer getOverallScore() { return overallScore; }
    public void setOverallScore(Integer overallScore) { this.overallScore = overallScore; }

    public Integer getCriticalIssues() { return criticalIssues; }
    public void setCriticalIssues(Integer criticalIssues) { this.criticalIssues = criticalIssues; }

    public Integer getTotalIssues() { return totalIssues; }
    public void setTotalIssues(Integer totalIssues) { this.totalIssues = totalIssues; }

    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }

    public String getGitUrl() { return gitUrl; }
    public void setGitUrl(String gitUrl) { this.gitUrl = gitUrl; }

    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    public String getQualityGateStatus() { return qualityGateStatus; }
    public void setQualityGateStatus(String qualityGateStatus) { this.qualityGateStatus = qualityGateStatus; }
}
