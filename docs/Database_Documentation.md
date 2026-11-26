# CodePulse — Database Architecture & Schema Specification

**System:** Automated Code Review and Quality Assurance System  
**Supported RDBMS Engines:** 
- In-Memory Relational Engine: **H2 Database** (`jdbc:h2:mem:codepulsedb`)
- Production Enterprise Engine: **MySQL 8.0** (`codepulse_db` on port 3306)
**ORM Layer:** Spring Data JPA with Hibernate 6.x Dialect  
**Schema Definition File:** `backend/src/main/resources/schema_mysql.sql`

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : "owns"
    USERS ||--o{ REVIEW_JOBS : "triggers"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AUDIT_LOGS : "generates"
    USERS ||--o{ ISSUES : "is assigned to"
    USERS ||--o{ ISSUE_COMMENTS : "authors"

    PROJECTS ||--|| ANALYSIS : "evaluates to"
    PROJECTS ||--o{ REVIEW_JOBS : "tracks executions"
    PROJECTS ||--o| REPORTS : "maps legacy report"

    ANALYSIS ||--o{ ISSUES : "contains"
    ISSUES ||--o{ ISSUE_COMMENTS : "has discussion"

    REVIEW_JOBS ||--o| CODE_REVIEW_REPORTS : "generates"
    REVIEW_JOBS ||--o| EMAIL_DELIVERIES : "triggers dispatch"

    QUALITY_GATE_CONFIGS {
        BIGINT id PK
        VARCHAR name UK
        INT max_critical_issues
        INT max_high_issues
        INT min_overall_score
        INT min_security_score
        INT min_maintainability_score
        INT max_tech_debt_hours
        BOOLEAN is_default
    }

    USERS {
        BIGINT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password
        VARCHAR role
        DATETIME created_at
    }

    PROJECTS {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR project_name
        VARCHAR language
        VARCHAR status
        VARCHAR file_path
        BIGINT file_size
        VARCHAR version
        VARCHAR git_url
        VARCHAR branch
        VARCHAR commit_hash
        VARCHAR quality_gate_status
        DATETIME upload_date
    }

    REVIEW_JOBS {
        BIGINT id PK
        VARCHAR job_id UK
        BIGINT project_id FK
        BIGINT developer_id FK
        VARCHAR project_name
        VARCHAR technology
        VARCHAR file_path
        VARCHAR status
        INT progress_percentage
        VARCHAR current_processing_step
        INT retry_count
        DATETIME created_at
        DATETIME started_at
        DATETIME completed_at
    }

    ANALYSIS {
        BIGINT id PK
        BIGINT project_id FK, UK
        INT overall_score
        INT maintainability
        INT security
        INT performance
        INT readability
        INT complexity
        INT reliability
        INT technical_debt_minutes
        BOOLEAN quality_gate_passed
        TEXT quality_gate_details
        INT lines_of_code
        INT total_files
        DATETIME created_at
    }

    ISSUES {
        BIGINT id PK
        BIGINT analysis_id FK
        VARCHAR issue_type
        VARCHAR severity
        VARCHAR status
        BIGINT assigned_to_id FK
        INT line_number
        VARCHAR file_name
        TEXT description
        TEXT solution
        VARCHAR rule_category
        TEXT code_snippet
        VARCHAR cwe_id
        TEXT remediation_notes
        DATETIME updated_at
    }

    ISSUE_COMMENTS {
        BIGINT id PK
        BIGINT issue_id FK
        BIGINT user_id FK
        TEXT comment
        DATETIME created_at
    }

    CODE_REVIEW_REPORTS {
        BIGINT id PK
        BIGINT review_job_id FK, UK
        INT overall_quality_score
        INT security_score
        INT maintainability_score
        INT performance_score
        INT total_issues
        INT critical_issues
        INT high_issues
        INT medium_issues
        INT low_issues
        VARCHAR pdf_path
        DATETIME report_generated_at
    }

    EMAIL_DELIVERIES {
        BIGINT id PK
        BIGINT review_job_id FK, UK
        VARCHAR developer_email
        VARCHAR email_status
        DATETIME sent_at
        TEXT failure_reason
        INT retry_count
    }

    REPORTS {
        BIGINT id PK
        BIGINT project_id FK, UK
        VARCHAR report_path
        DATETIME generated_date
    }

    NOTIFICATIONS {
        BIGINT id PK
        BIGINT user_id FK
        TEXT message
        VARCHAR type
        BIGINT project_id
        INT quality_score
        INT critical_count
        INT high_count
        BOOLEAN is_read
        DATETIME created_at
    }

    AUDIT_LOGS {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR action
        TEXT details
        VARCHAR ip_address
        DATETIME timestamp
    }
```

---

## 2. Comprehensive Data Dictionary

### Table 1: `users`
Stores system accounts, credentials, and role authorizations.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique user identifier |
| `name` | `VARCHAR(255)` | NO | None | Full display name of the user |
| `email` | `VARCHAR(255)` | NO | `UNIQUE`, `INDEX idx_user_email` | User login email address |
| `password` | `VARCHAR(255)` | NO | None | BCrypt salted hash (`$2a$10$...`) |
| `role` | `VARCHAR(50)` | NO | `DEFAULT 'DEVELOPER'` | Access role: `DEVELOPER`, `PROJECT_MANAGER`, `ADMIN` |
| `created_at` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP` | Account creation timestamp |

---

### Table 2: `quality_gate_configs`
Configurable rules and thresholds governing project pass/fail quality criteria.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique gate identifier |
| `name` | `VARCHAR(255)` | NO | `UNIQUE` | Quality gate policy name |
| `description` | `TEXT` | YES | None | Detailed policy explanation |
| `max_critical_issues` | `INT` | NO | `DEFAULT 0` | Threshold: max allowed critical vulnerabilities |
| `max_high_issues` | `INT` | NO | `DEFAULT 2` | Threshold: max allowed high severity issues |
| `min_overall_score` | `INT` | NO | `DEFAULT 75` | Threshold: minimum composite quality score (0-100) |
| `min_security_score` | `INT` | NO | `DEFAULT 80` | Threshold: minimum security score (0-100) |
| `min_maintainability_score` | `INT` | NO | `DEFAULT 75` | Threshold: minimum maintainability score |
| `max_tech_debt_hours` | `INT` | NO | `DEFAULT 8` | Threshold: max acceptable technical debt hours |
| `is_default` | `BOOLEAN` | NO | `DEFAULT TRUE` | Flag indicating whether this is active default policy |
| `created_at` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP` | Policy creation timestamp |

---

### Table 3: `projects`
Represents uploaded codebases and Git repositories under quality management.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique project identifier |
| `user_id` | `BIGINT` | NO | `FOREIGN KEY (users.id) ON DELETE CASCADE` | Creator/Owner ID |
| `project_name` | `VARCHAR(255)` | NO | None | Human-readable project title |
| `language` | `VARCHAR(100)` | NO | None | Target language stack |
| `upload_date` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP` | Project registration timestamp |
| `status` | `VARCHAR(50)` | NO | `DEFAULT 'PENDING'`, `INDEX idx_project_status` | Status: `PENDING`, `QUEUED`, `PROCESSING`, `REPORT_GENERATION`, `COMPLETED`, `FAILED` |
| `file_path` | `VARCHAR(500)` | YES | None | Server disk storage path of uploaded `.zip` |
| `file_size` | `BIGINT` | YES | None | Uploaded archive size in bytes |
| `version` | `VARCHAR(50)` | YES | `DEFAULT '1.0.0'` | Software release version |
| `git_url` | `VARCHAR(500)` | YES | None | Remote repository link |
| `branch` | `VARCHAR(100)` | YES | `DEFAULT 'main'` | Git branch inspected |
| `commit_hash` | `VARCHAR(100)` | YES | None | Git commit SHA |
| `quality_gate_status` | `VARCHAR(50)` | YES | `DEFAULT 'PENDING'` | Quality gate result: `PASSED`, `FAILED`, `PENDING` |

---

### Table 4: `review_jobs`
Persistent scan queue managing the asynchronous review lifecycle.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique review job ID |
| `job_id` | `VARCHAR(255)` | NO | `UNIQUE` | UUID string identifying job |
| `project_id` | `BIGINT` | NO | `FOREIGN KEY (projects.id) ON DELETE CASCADE` | Associated project ID |
| `developer_id` | `BIGINT` | NO | `FOREIGN KEY (users.id) ON DELETE CASCADE` | Submitting developer user ID |
| `project_name` | `VARCHAR(255)` | NO | None | Cached project name |
| `technology` | `VARCHAR(100)` | NO | None | Cached technology stack |
| `file_path` | `VARCHAR(500)` | YES | None | Physical archive path |
| `file_name` | `VARCHAR(255)` | YES | None | Original archive file name |
| `file_size` | `BIGINT` | YES | None | File size in bytes |
| `status` | `VARCHAR(50)` | NO | `DEFAULT 'UPLOADED'`, `INDEX idx_job_status` | Lifecycle status: `UPLOADED`, `QUEUED`, `WAITING_FOR_PROCESSING`, `PROCESSING`, `AI_ANALYSIS_IN_PROGRESS`, `GENERATING_REPORT`, `COMPLETED`, `FAILED` |
| `queue_position` | `INT` | YES | `DEFAULT 0` | Dynamic queue position offset |
| `progress_percentage` | `INT` | YES | `DEFAULT 0` | Progress indicator (0 to 100) |
| `current_processing_step` | `VARCHAR(255)` | YES | None | Current task message |
| `created_at` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP`, `INDEX idx_job_created` | Enqueue timestamp |
| `started_at` | `DATETIME` | YES | None | Worker thread pickup timestamp |
| `completed_at` | `DATETIME` | YES | None | Execution completion timestamp |
| `error_message` | `TEXT` | YES | None | Exception or failure reason |
| `retry_count` | `INT` | YES | `DEFAULT 0` | Number of execution retries |

---

### Table 5: `analysis`
Aggregated quality metrics, engineering dimensions, and quality gate results.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique analysis record ID |
| `project_id` | `BIGINT` | NO | `FOREIGN KEY (projects.id) ON DELETE CASCADE`, `UNIQUE` | One-to-One mapping to project |
| `overall_score` | `INT` | NO | None | Composite quality score (30 to 100) |
| `maintainability` | `INT` | NO | None | Maintainability metric (35 to 100) |
| `security` | `INT` | NO | None | Security posture metric (25 to 100) |
| `performance` | `INT` | NO | None | Efficiency metric (45 to 100) |
| `readability` | `INT` | NO | None | Code clarity metric (40 to 100) |
| `complexity` | `INT` | NO | None | Structural metric (30 to 100) |
| `reliability` | `INT` | NO | `DEFAULT 85` | Robustness metric (30 to 100) |
| `technical_debt_minutes` | `INT` | YES | `DEFAULT 0` | Estimated remediation time in minutes |
| `quality_gate_passed` | `BOOLEAN` | YES | `DEFAULT TRUE` | Pass/Fail boolean outcome |
| `quality_gate_details` | `TEXT` | YES | None | Explanation of gate rule triggers |
| `lines_of_code` | `INT` | YES | `DEFAULT 0` | Total non-excluded source lines analyzed |
| `total_files` | `INT` | YES | `DEFAULT 0` | Number of source files scanned |
| `created_at` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP` | Analysis completion timestamp |

---

### Table 6: `issues`
Individual anti-patterns, code smells, vulnerabilities, and defects detected.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique finding identifier |
| `analysis_id` | `BIGINT` | NO | `FOREIGN KEY (analysis.id) ON DELETE CASCADE` | Associated analysis record ID |
| `issue_type` | `VARCHAR(255)` | NO | None | Finding name (e.g. `SQL Injection Vulnerability`) |
| `severity` | `VARCHAR(50)` | NO | `INDEX idx_issue_severity` | Severity level: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW` |
| `status` | `VARCHAR(50)` | NO | `DEFAULT 'OPEN'`, `INDEX idx_issue_status` | Status: `OPEN`, `IN_PROGRESS`, `RESOLVED`, `ACCEPTED_RISK` |
| `assigned_to_id` | `BIGINT` | YES | `FOREIGN KEY (users.id) ON DELETE SET NULL` | Developer assigned to remediate |
| `line_number` | `INT` | YES | None | Line number in offending file |
| `file_name` | `VARCHAR(255)` | YES | None | Relative file path within archive |
| `description` | `TEXT` | YES | None | Detailed defect explanation |
| `solution` | `TEXT` | YES | None | Recommended code fix guidance |
| `rule_category` | `VARCHAR(100)` | YES | `INDEX idx_issue_category` | Category: `Security`, `Code Quality`, `Reliability`, `Performance`, `Standards Compliance` |
| `code_snippet` | `TEXT` | YES | None | Offending code line and context |
| `cwe_id` | `VARCHAR(50)` | YES | None | Common Weakness Enumeration ID (e.g., `CWE-89`) |
| `remediation_notes` | `TEXT` | YES | None | Developer progress notes |
| `updated_at` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP` | Finding update timestamp |

---

### Table 7: `issue_comments`
Team discussion and collaborative remediation notes attached to findings.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique comment ID |
| `issue_id` | `BIGINT` | NO | `FOREIGN KEY (issues.id) ON DELETE CASCADE` | Target issue ID |
| `user_id` | `BIGINT` | NO | `FOREIGN KEY (users.id) ON DELETE CASCADE` | Comment author ID |
| `comment` | `TEXT` | NO | None | Discussion text |
| `created_at` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP` | Post timestamp |

---

### Table 8: `code_review_reports`
Executive report summary snapshot generated per review job.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique report record ID |
| `review_job_id` | `BIGINT` | NO | `FOREIGN KEY (review_jobs.id) ON DELETE CASCADE`, `UNIQUE` | One-to-One mapping to review job |
| `overall_quality_score` | `INT` | NO | None | Cached score |
| `security_score` | `INT` | NO | None | Cached security score |
| `maintainability_score` | `INT` | NO | None | Cached maintainability score |
| `performance_score` | `INT` | NO | None | Cached performance score |
| `total_issues` | `INT` | NO | None | Sum of all issues |
| `critical_issues` | `INT` | NO | None | Count of critical issues |
| `high_issues` | `INT` | NO | None | Count of high severity issues |
| `medium_issues` | `INT` | NO | None | Count of medium severity issues |
| `low_issues` | `INT` | NO | None | Count of low severity issues |
| `pdf_path` | `VARCHAR(500)` | YES | None | Disk file path to generated PDF |
| `report_generated_at`| `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP` | Generation timestamp |

---

### Table 9: `email_deliveries`
Tracks the delivery state and failure retries of PDF report dispatch via SMTP.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique delivery record ID |
| `review_job_id` | `BIGINT` | NO | `FOREIGN KEY (review_jobs.id) ON DELETE CASCADE`, `UNIQUE` | One-to-One mapping to review job |
| `developer_email` | `VARCHAR(255)` | NO | None | Destination email address |
| `email_status` | `VARCHAR(50)` | NO | None | Status: `PENDING`, `SENDING`, `SENT`, `FAILED` |
| `sent_at` | `DATETIME` | YES | None | Successful dispatch timestamp |
| `failure_reason` | `TEXT` | YES | None | Error log or SMTP exception message |
| `retry_count` | `INT` | YES | `DEFAULT 0` | Count of delivery retry attempts |

---

### Table 10: `reports`
Legacy project-to-report file link table maintained for backward compatibility.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique ID |
| `project_id` | `BIGINT` | NO | `FOREIGN KEY (projects.id) ON DELETE CASCADE`, `UNIQUE` | Linked project ID |
| `report_path` | `VARCHAR(500)` | NO | None | Disk path to PDF |
| `generated_date` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP` | Generation date |

---

### Table 11: `notifications`
User alert inbox notifications regarding scan outcomes, quality gate failures, and critical findings.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique notification ID |
| `user_id` | `BIGINT` | NO | `FOREIGN KEY (users.id) ON DELETE CASCADE` | Recipient user ID |
| `message` | `TEXT` | NO | None | Notification alert message |
| `type` | `VARCHAR(50)` | NO | None | Alert category: `SUCCESS`, `WARNING`, `ERROR` |
| `project_id` | `BIGINT` | YES | None | Reference project ID |
| `quality_score` | `INT` | YES | `DEFAULT 0` | Scored result |
| `critical_count` | `INT` | YES | `DEFAULT 0` | Critical findings in alert |
| `high_count` | `INT` | YES | `DEFAULT 0` | High severity findings in alert |
| `is_read` | `BOOLEAN` | NO | `DEFAULT FALSE` | Read status badge |
| `created_at` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP` | Creation timestamp |

---

### Table 12: `audit_logs`
Security and administrative audit trail logging user and system operations.
| Column | Data Type | Nullable | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | `PRIMARY KEY AUTO_INCREMENT` | Unique audit record ID |
| `user_id` | `BIGINT` | YES | `FOREIGN KEY (users.id) ON DELETE SET NULL` | Performing user ID |
| `action` | `VARCHAR(255)` | NO | None | Event name (e.g. `PROJECT_UPLOADED`) |
| `details` | `TEXT` | YES | None | Detailed audit metadata |
| `ip_address` | `VARCHAR(100)` | YES | None | Client IP address |
| `timestamp` | `DATETIME` | NO | `DEFAULT CURRENT_TIMESTAMP`, `INDEX idx_audit_timestamp` | Event timestamp |

---

## 3. Database Indexes and Constraints Summary

1. **Foreign Key Integrity:**
   - Deleting a `User` cascades deletions to their owned `projects`, `review_jobs`, `notifications`, and `issue_comments`.
   - `issues.assigned_to_id` and `audit_logs.user_id` are configured with `ON DELETE SET NULL` to preserve historical integrity if an assigned developer is removed.
   - Deleting a `Project` cascades deletions to `analysis`, `review_jobs`, and `reports`.
   - Deleting an `Analysis` cascades deletions to `issues` and their associated `issue_comments`.
2. **Performance Indexes:**
   - `users.email`: Indexed (`idx_user_email`) for $O(1)$ JWT principal resolution during every authenticated request.
   - `projects.user_id` & `projects.status`: Indexed for instant dashboard project queries.
   - `review_jobs.status` & `review_jobs.created_at`: Indexed for FIFO queue position calculations (`countJobsBefore()`).
   - `issues.severity`, `issues.status`, and `issues.rule_category`: Indexed for multi-dimensional filtering on the findings dashboard.
   - `audit_logs.timestamp`: Indexed for rapid chronological auditing queries.

