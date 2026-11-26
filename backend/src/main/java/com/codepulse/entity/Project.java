package com.codepulse.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "projects")
public class Project {

    public enum Status {
        PENDING,
        QUEUED,
        PROCESSING,
        REPORT_GENERATION,
        COMPLETED,
        FAILED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "project_name", nullable = false)
    private String projectName;

    @Column(nullable = false)
    private String language;

    @Column(name = "upload_date", nullable = false)
    private LocalDateTime uploadDate = LocalDateTime.now();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.PENDING;

    @Column(name = "file_path")
    private String filePath;

    @Column(name = "file_size")
    private Long fileSize;

    @Column(name = "version")
    private String version = "1.0.0";

    @Column(name = "git_url")
    private String gitUrl;

    @Column(name = "branch")
    private String branch = "main";

    @Column(name = "commit_hash")
    private String commitHash;

    @Column(name = "quality_gate_status")
    private String qualityGateStatus = "PENDING";

    public Project() {}

    public Project(User user, String projectName, String language, String filePath, Long fileSize) {
        this.user = user;
        this.projectName = projectName;
        this.language = language;
        this.filePath = filePath;
        this.fileSize = fileSize;
    }

    public Project(User user, String projectName, String language, String filePath, Long fileSize, String version, String gitUrl) {
        this(user, projectName, language, filePath, fileSize);
        this.version = (version != null && !version.isBlank()) ? version : "1.0.0";
        this.gitUrl = gitUrl;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public LocalDateTime getUploadDate() { return uploadDate; }
    public void setUploadDate(LocalDateTime uploadDate) { this.uploadDate = uploadDate; }

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }

    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }

    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }

    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }

    public String getGitUrl() { return gitUrl; }
    public void setGitUrl(String gitUrl) { this.gitUrl = gitUrl; }

    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    public String getCommitHash() { return commitHash; }
    public void setCommitHash(String commitHash) { this.commitHash = commitHash; }

    public String getQualityGateStatus() { return qualityGateStatus; }
    public void setQualityGateStatus(String qualityGateStatus) { this.qualityGateStatus = qualityGateStatus; }
}
