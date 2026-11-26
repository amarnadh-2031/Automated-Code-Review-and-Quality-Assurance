package com.codepulse.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "code_review_reports")
public class CodeReviewReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "job_id", nullable = false)
    private ReviewJob reviewJob;

    @Column(name = "overall_quality_score")
    private Integer overallQualityScore;

    @Column(name = "security_score")
    private Integer securityScore;

    @Column(name = "maintainability_score")
    private Integer maintainabilityScore;

    @Column(name = "performance_score")
    private Integer performanceScore;

    @Column(name = "total_issues")
    private Integer totalIssues;

    @Column(name = "critical_issues")
    private Integer criticalIssues;

    @Column(name = "high_issues")
    private Integer highIssues;

    @Column(name = "medium_issues")
    private Integer mediumIssues;

    @Column(name = "low_issues")
    private Integer lowIssues;

    @Column(name = "pdf_path")
    private String pdfPath;

    @Column(name = "report_generated_at")
    private LocalDateTime reportGeneratedAt = LocalDateTime.now();

    public CodeReviewReport() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public ReviewJob getReviewJob() { return reviewJob; }
    public void setReviewJob(ReviewJob reviewJob) { this.reviewJob = reviewJob; }

    public Integer getOverallQualityScore() { return overallQualityScore; }
    public void setOverallQualityScore(Integer overallQualityScore) { this.overallQualityScore = overallQualityScore; }

    public Integer getSecurityScore() { return securityScore; }
    public void setSecurityScore(Integer securityScore) { this.securityScore = securityScore; }

    public Integer getMaintainabilityScore() { return maintainabilityScore; }
    public void setMaintainabilityScore(Integer maintainabilityScore) { this.maintainabilityScore = maintainabilityScore; }

    public Integer getPerformanceScore() { return performanceScore; }
    public void setPerformanceScore(Integer performanceScore) { this.performanceScore = performanceScore; }

    public Integer getTotalIssues() { return totalIssues; }
    public void setTotalIssues(Integer totalIssues) { this.totalIssues = totalIssues; }

    public Integer getCriticalIssues() { return criticalIssues; }
    public void setCriticalIssues(Integer criticalIssues) { this.criticalIssues = criticalIssues; }

    public Integer getHighIssues() { return highIssues; }
    public void setHighIssues(Integer highIssues) { this.highIssues = highIssues; }

    public Integer getMediumIssues() { return mediumIssues; }
    public void setMediumIssues(Integer mediumIssues) { this.mediumIssues = mediumIssues; }

    public Integer getLowIssues() { return lowIssues; }
    public void setLowIssues(Integer lowIssues) { this.lowIssues = lowIssues; }

    public String getPdfPath() { return pdfPath; }
    public void setPdfPath(String pdfPath) { this.pdfPath = pdfPath; }

    public LocalDateTime getReportGeneratedAt() { return reportGeneratedAt; }
    public void setReportGeneratedAt(LocalDateTime reportGeneratedAt) { this.reportGeneratedAt = reportGeneratedAt; }
}
