package com.codepulse.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "analysis")
public class Analysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "overall_score", nullable = false)
    private Integer overallScore;

    @Column(nullable = false)
    private Integer maintainability;

    @Column(nullable = false)
    private Integer security;

    @Column(nullable = false)
    private Integer performance;

    @Column(nullable = false)
    private Integer readability;

    @Column(nullable = false)
    private Integer complexity;

    @Column(nullable = false)
    private Integer reliability = 85;

    @Column(name = "technical_debt_minutes")
    private Integer technicalDebtMinutes = 0;

    @Column(name = "quality_gate_passed")
    private Boolean qualityGatePassed = true;

    @Column(name = "quality_gate_details", columnDefinition = "TEXT")
    private String qualityGateDetails;

    @Column(name = "lines_of_code")
    private Integer linesOfCode = 0;

    @Column(name = "total_files")
    private Integer totalFiles = 0;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Analysis() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }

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

    public Integer getReliability() { return reliability; }
    public void setReliability(Integer reliability) { this.reliability = reliability; }

    public Integer getTechnicalDebtMinutes() { return technicalDebtMinutes; }
    public void setTechnicalDebtMinutes(Integer technicalDebtMinutes) { this.technicalDebtMinutes = technicalDebtMinutes; }

    public Boolean getQualityGatePassed() { return qualityGatePassed; }
    public void setQualityGatePassed(Boolean qualityGatePassed) { this.qualityGatePassed = qualityGatePassed; }

    public String getQualityGateDetails() { return qualityGateDetails; }
    public void setQualityGateDetails(String qualityGateDetails) { this.qualityGateDetails = qualityGateDetails; }
}
