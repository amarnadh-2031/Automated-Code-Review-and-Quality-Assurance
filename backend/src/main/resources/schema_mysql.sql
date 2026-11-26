-- CodePulse Advanced MySQL Database Schema
CREATE DATABASE IF NOT EXISTS codepulse_db;
USE codepulse_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'DEVELOPER',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_email (email)
);

-- 2. Quality Gate Configurations Table
CREATE TABLE IF NOT EXISTS quality_gate_configs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    max_critical_issues INT NOT NULL DEFAULT 0,
    max_high_issues INT NOT NULL DEFAULT 2,
    min_overall_score INT NOT NULL DEFAULT 75,
    min_security_score INT NOT NULL DEFAULT 80,
    min_maintainability_score INT NOT NULL DEFAULT 75,
    max_tech_debt_hours INT NOT NULL DEFAULT 8,
    is_default BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    language VARCHAR(100) NOT NULL,
    upload_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    file_path VARCHAR(500),
    file_size BIGINT,
    version VARCHAR(50) DEFAULT '1.0.0',
    git_url VARCHAR(500),
    branch VARCHAR(100) DEFAULT 'main',
    commit_hash VARCHAR(100),
    quality_gate_status VARCHAR(50) DEFAULT 'PENDING',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_project_user (user_id),
    INDEX idx_project_status (status)
);

-- 4. Review Jobs Table (Persistent Scan Queue)
CREATE TABLE IF NOT EXISTS review_jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_id VARCHAR(255) NOT NULL UNIQUE,
    project_id BIGINT NOT NULL,
    developer_id BIGINT NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    technology VARCHAR(100) NOT NULL,
    file_path VARCHAR(500),
    file_name VARCHAR(255),
    file_size BIGINT,
    status VARCHAR(50) NOT NULL DEFAULT 'UPLOADED',
    queue_position INT DEFAULT 0,
    progress_percentage INT DEFAULT 0,
    current_processing_step VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    started_at DATETIME,
    completed_at DATETIME,
    error_message TEXT,
    retry_count INT DEFAULT 0,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (developer_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_job_status (status),
    INDEX idx_job_created (created_at)
);

-- 5. Analysis Table
CREATE TABLE IF NOT EXISTS analysis (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL UNIQUE,
    overall_score INT NOT NULL,
    maintainability INT NOT NULL,
    security INT NOT NULL,
    performance INT NOT NULL,
    readability INT NOT NULL,
    complexity INT NOT NULL,
    reliability INT NOT NULL DEFAULT 85,
    technical_debt_minutes INT DEFAULT 0,
    quality_gate_passed BOOLEAN DEFAULT TRUE,
    quality_gate_details TEXT,
    lines_of_code INT DEFAULT 0,
    total_files INT DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 6. Issues Table
CREATE TABLE IF NOT EXISTS issues (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    analysis_id BIGINT NOT NULL,
    issue_type VARCHAR(255) NOT NULL,
    severity VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'OPEN',
    assigned_to_id BIGINT,
    line_number INT,
    file_name VARCHAR(255),
    description TEXT,
    solution TEXT,
    rule_category VARCHAR(100),
    code_snippet TEXT,
    cwe_id VARCHAR(50),
    remediation_notes TEXT,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (analysis_id) REFERENCES analysis(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_issue_severity (severity),
    INDEX idx_issue_status (status),
    INDEX idx_issue_category (rule_category)
);

-- 7. Issue Comments Table (Finding Remediation Collaboration)
CREATE TABLE IF NOT EXISTS issue_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    comment TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 8. Code Review Reports Table
CREATE TABLE IF NOT EXISTS code_review_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    review_job_id BIGINT NOT NULL UNIQUE,
    overall_quality_score INT NOT NULL,
    security_score INT NOT NULL,
    maintainability_score INT NOT NULL,
    performance_score INT NOT NULL,
    total_issues INT NOT NULL,
    critical_issues INT NOT NULL,
    high_issues INT NOT NULL,
    medium_issues INT NOT NULL,
    low_issues INT NOT NULL,
    pdf_path VARCHAR(500),
    report_generated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (review_job_id) REFERENCES review_jobs(id) ON DELETE CASCADE
);

-- 9. Email Deliveries Table
CREATE TABLE IF NOT EXISTS email_deliveries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    review_job_id BIGINT NOT NULL UNIQUE,
    developer_email VARCHAR(255) NOT NULL,
    email_status VARCHAR(50) NOT NULL,
    sent_at DATETIME,
    failure_reason TEXT,
    retry_count INT DEFAULT 0,
    FOREIGN KEY (review_job_id) REFERENCES review_jobs(id) ON DELETE CASCADE
);

-- 10. Reports Table (Legacy Project Mapping)
CREATE TABLE IF NOT EXISTS reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL UNIQUE,
    report_path VARCHAR(500) NOT NULL,
    generated_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 11. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    project_id BIGINT,
    quality_score INT DEFAULT 0,
    critical_count INT DEFAULT 0,
    high_count INT DEFAULT 0,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 12. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    ip_address VARCHAR(100),
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_audit_timestamp (timestamp)
);
