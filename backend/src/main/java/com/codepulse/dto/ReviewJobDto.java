package com.codepulse.dto;

import com.codepulse.entity.ReviewJob;
import java.time.LocalDateTime;

public class ReviewJobDto {
    private Long id;
    private String jobId;
    private Long projectId;
    private String projectName;
    private String technology;
    private String fileName;
    private Long fileSize;
    private String status;
    private Integer queuePosition;
    private Integer progressPercentage;
    private String currentProcessingStep;
    private LocalDateTime createdAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private String errorMessage;
    private Integer retryCount;
    private String emailStatus;
    private String emailFailureReason;
    private Integer overallScore;
    private Boolean hasReport;

    public ReviewJobDto() {}

    public ReviewJobDto(ReviewJob job) {
        this.id = job.getId();
        this.jobId = job.getJobId();
        if (job.getProject() != null) {
            this.projectId = job.getProject().getId();
        }
        this.projectName = job.getProjectName();
        this.technology = job.getTechnology();
        this.fileName = job.getFileName();
        this.fileSize = job.getFileSize();
        this.status = job.getStatus().name();
        this.queuePosition = job.getQueuePosition();
        this.progressPercentage = job.getProgressPercentage();
        this.currentProcessingStep = job.getCurrentProcessingStep();
        this.createdAt = job.getCreatedAt();
        this.startedAt = job.getStartedAt();
        this.completedAt = job.getCompletedAt();
        this.errorMessage = job.getErrorMessage();
        this.retryCount = job.getRetryCount();
        this.hasReport = false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getJobId() { return jobId; }
    public void setJobId(String jobId) { this.jobId = jobId; }

    public Long getProjectId() { return projectId; }
    public void setProjectId(Long projectId) { this.projectId = projectId; }

    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }

    public String getTechnology() { return technology; }
    public void setTechnology(String technology) { this.technology = technology; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getQueuePosition() { return queuePosition; }
    public void setQueuePosition(Integer queuePosition) { this.queuePosition = queuePosition; }

    public Integer getProgressPercentage() { return progressPercentage; }
    public void setProgressPercentage(Integer progressPercentage) { this.progressPercentage = progressPercentage; }

    public String getCurrentProcessingStep() { return currentProcessingStep; }
    public void setCurrentProcessingStep(String currentProcessingStep) { this.currentProcessingStep = currentProcessingStep; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

    public Integer getRetryCount() { return retryCount; }
    public void setRetryCount(Integer retryCount) { this.retryCount = retryCount; }

    public String getEmailStatus() { return emailStatus; }
    public void setEmailStatus(String emailStatus) { this.emailStatus = emailStatus; }

    public String getEmailFailureReason() { return emailFailureReason; }
    public void setEmailFailureReason(String emailFailureReason) { this.emailFailureReason = emailFailureReason; }

    public Integer getOverallScore() { return overallScore; }
    public void setOverallScore(Integer overallScore) { this.overallScore = overallScore; }

    public Boolean getHasReport() { return hasReport; }
    public void setHasReport(Boolean hasReport) { this.hasReport = hasReport; }
}
