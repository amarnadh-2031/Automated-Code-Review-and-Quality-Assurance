package com.codepulse.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "quality_gate_configs")
public class QualityGateConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "max_critical_issues", nullable = false)
    private Integer maxCriticalIssues = 0;

    @Column(name = "max_high_issues", nullable = false)
    private Integer maxHighIssues = 2;

    @Column(name = "min_overall_score", nullable = false)
    private Integer minOverallScore = 75;

    @Column(name = "min_security_score", nullable = false)
    private Integer minSecurityScore = 80;

    @Column(name = "min_maintainability_score", nullable = false)
    private Integer minMaintainabilityScore = 75;

    @Column(name = "max_tech_debt_hours", nullable = false)
    private Integer maxTechDebtHours = 8;

    @Column(name = "is_default", nullable = false)
    private Boolean isDefault = true;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public QualityGateConfig() {}

    public QualityGateConfig(String name, String description, Integer maxCriticalIssues, Integer maxHighIssues, Integer minOverallScore, Integer minSecurityScore, Integer minMaintainabilityScore, Integer maxTechDebtHours, Boolean isDefault) {
        this.name = name;
        this.description = description;
        this.maxCriticalIssues = maxCriticalIssues;
        this.maxHighIssues = maxHighIssues;
        this.minOverallScore = minOverallScore;
        this.minSecurityScore = minSecurityScore;
        this.minMaintainabilityScore = minMaintainabilityScore;
        this.maxTechDebtHours = maxTechDebtHours;
        this.isDefault = isDefault;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getMaxCriticalIssues() { return maxCriticalIssues; }
    public void setMaxCriticalIssues(Integer maxCriticalIssues) { this.maxCriticalIssues = maxCriticalIssues; }

    public Integer getMaxHighIssues() { return maxHighIssues; }
    public void setMaxHighIssues(Integer maxHighIssues) { this.maxHighIssues = maxHighIssues; }

    public Integer getMinOverallScore() { return minOverallScore; }
    public void setMinOverallScore(Integer minOverallScore) { this.minOverallScore = minOverallScore; }

    public Integer getMinSecurityScore() { return minSecurityScore; }
    public void setMinSecurityScore(Integer minSecurityScore) { this.minSecurityScore = minSecurityScore; }

    public Integer getMinMaintainabilityScore() { return minMaintainabilityScore; }
    public void setMinMaintainabilityScore(Integer minMaintainabilityScore) { this.minMaintainabilityScore = minMaintainabilityScore; }

    public Integer getMaxTechDebtHours() { return maxTechDebtHours; }
    public void setMaxTechDebtHours(Integer maxTechDebtHours) { this.maxTechDebtHours = maxTechDebtHours; }

    public Boolean getIsDefault() { return isDefault; }
    public void setIsDefault(Boolean isDefault) { this.isDefault = isDefault; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
