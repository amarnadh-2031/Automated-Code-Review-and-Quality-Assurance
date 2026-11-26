package com.codepulse.dto;

import java.util.List;
import java.util.Map;

public class DashboardStatsDto {
    private long totalProjects;
    private long totalReviews;
    private double averageCodeQualityScore;
    private long criticalIssues;
    private long warnings;
    private long suggestionsCount;
    private double securityScore;
    private long completedReports;
    private long pendingJobs;
    private long projectsUnderAnalysis;
    private long failedJobs;
    private long totalDevelopers;
    private double averageProcessingTime;

    private List<ProjectDto> recentUploads;
    private List<Map<String, Object>> qualityTrends;
    private Map<String, Integer> issueDistribution;

    public DashboardStatsDto() {}

    public long getTotalProjects() { return totalProjects; }
    public void setTotalProjects(long totalProjects) { this.totalProjects = totalProjects; }

    public long getTotalReviews() { return totalReviews; }
    public void setTotalReviews(long totalReviews) { this.totalReviews = totalReviews; }

    public double getAverageCodeQualityScore() { return averageCodeQualityScore; }
    public void setAverageCodeQualityScore(double averageCodeQualityScore) { this.averageCodeQualityScore = averageCodeQualityScore; }

    public long getCriticalIssues() { return criticalIssues; }
    public void setCriticalIssues(long criticalIssues) { this.criticalIssues = criticalIssues; }

    public long getWarnings() { return warnings; }
    public void setWarnings(long warnings) { this.warnings = warnings; }

    public long getSuggestionsCount() { return suggestionsCount; }
    public void setSuggestionsCount(long suggestionsCount) { this.suggestionsCount = suggestionsCount; }

    public double getSecurityScore() { return securityScore; }
    public void setSecurityScore(double securityScore) { this.securityScore = securityScore; }

    public List<ProjectDto> getRecentUploads() { return recentUploads; }
    public void setRecentUploads(List<ProjectDto> recentUploads) { this.recentUploads = recentUploads; }

    public List<Map<String, Object>> getQualityTrends() { return qualityTrends; }
    public void setQualityTrends(List<Map<String, Object>> qualityTrends) { this.qualityTrends = qualityTrends; }

    public Map<String, Integer> getIssueDistribution() { return issueDistribution; }
    public void setIssueDistribution(Map<String, Integer> issueDistribution) { this.issueDistribution = issueDistribution; }

    public long getCompletedReports() { return completedReports; }
    public void setCompletedReports(long completedReports) { this.completedReports = completedReports; }

    public long getPendingJobs() { return pendingJobs; }
    public void setPendingJobs(long pendingJobs) { this.pendingJobs = pendingJobs; }

    public long getProjectsUnderAnalysis() { return projectsUnderAnalysis; }
    public void setProjectsUnderAnalysis(long projectsUnderAnalysis) { this.projectsUnderAnalysis = projectsUnderAnalysis; }

    public long getFailedJobs() { return failedJobs; }
    public void setFailedJobs(long failedJobs) { this.failedJobs = failedJobs; }

    public long getTotalDevelopers() { return totalDevelopers; }
    public void setTotalDevelopers(long totalDevelopers) { this.totalDevelopers = totalDevelopers; }

    public double getAverageProcessingTime() { return averageProcessingTime; }
    public void setAverageProcessingTime(double averageProcessingTime) { this.averageProcessingTime = averageProcessingTime; }
}
