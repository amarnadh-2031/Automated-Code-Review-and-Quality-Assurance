package com.codepulse.dto;

import com.codepulse.entity.QualityGateConfig;

public class QualityGateDto {
    private Long id;
    private String name;
    private String description;
    private Integer maxCriticalIssues;
    private Integer maxHighIssues;
    private Integer minOverallScore;
    private Integer minSecurityScore;
    private Integer minMaintainabilityScore;
    private Integer maxTechDebtHours;
    private Boolean isDefault;

    public QualityGateDto() {}

    public QualityGateDto(QualityGateConfig config) {
        this.id = config.getId();
        this.name = config.getName();
        this.description = config.getDescription();
        this.maxCriticalIssues = config.getMaxCriticalIssues();
        this.maxHighIssues = config.getMaxHighIssues();
        this.minOverallScore = config.getMinOverallScore();
        this.minSecurityScore = config.getMinSecurityScore();
        this.minMaintainabilityScore = config.getMinMaintainabilityScore();
        this.maxTechDebtHours = config.getMaxTechDebtHours();
        this.isDefault = config.getIsDefault();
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
}
