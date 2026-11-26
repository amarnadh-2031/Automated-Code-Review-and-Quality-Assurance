# CodePulse — REST API Technical Reference Manual

**System:** Automated Code Review and Quality Assurance System  
**Backend Framework:** Spring Boot 3.2.4 with Spring Security 6 & Java 17  
**Base URL:** `http://localhost:8085/api`  
**Authentication Scheme:** HTTP Bearer JSON Web Token (JWT) — `Authorization: Bearer <token>`  
**Default Response Encoding:** `application/json;charset=UTF-8`

---

## 1. Authentication & Identity Management (`/api/auth`)

### 1.1 Register New User
- **Endpoint:** `POST /api/auth/register`
- **Access Level:** Public (No authentication required)
- **Description:** Registers a new user account with BCrypt password hashing. Defaults to `DEVELOPER` role unless otherwise specified.
- **Request Headers:**
  - `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@codepulse.io",
    "password": "SecurePassword123!",
    "role": "DEVELOPER"
  }
  ```
- **Validation Rules:**
  - `name`: Must not be blank (`@NotBlank`).
  - `email`: Must be a valid email format (`@Email`, `@NotBlank`). Must be unique in `users` table.
  - `password`: Must be at least 6 characters (`@Size(min = 6)`).
  - `role`: Optional string. Permitted values: `DEVELOPER`, `PROJECT_MANAGER`, `ADMIN`. Defaults to `DEVELOPER`.
- **Responses:**
  - `200 OK`: Account created and JWT issued.
    ```json
    {
      "token": "eyJhbGciOiJIUzUxMiJ9...",
      "type": "Bearer",
      "id": 4,
      "name": "Jane Doe",
      "email": "jane@codepulse.io",
      "role": "DEVELOPER"
    }
    ```
  - `400 Bad Request`: Validation failure or duplicate email address.
    ```json
    {
      "status": 400,
      "message": "Email is already registered in CodePulse.",
      "timestamp": "2026-10-29T22:50:00"
    }
    ```

---

### 1.2 User Login & Token Generation
- **Endpoint:** `POST /api/auth/login`
- **Access Level:** Public
- **Description:** Authenticates user credentials via Spring Security `AuthenticationManager`. On success, issues a signed HMAC-SHA512 JWT valid for 24 hours (86,400,000 ms).
- **Request Body:**
  ```json
  {
    "email": "alex@codepulse.com",
    "password": "dev123"
  }
  ```
- **Responses:**
  - `200 OK`: Successful authentication.
    ```json
    {
      "token": "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJhbGV4QGNvZGVwdWxzZS5jb20iLCJyb2xlIjoiREVWRUxPUEVSIiwiaWF0IjoxNzM...",
      "type": "Bearer",
      "id": 3,
      "name": "Alex Rivera",
      "email": "alex@codepulse.com",
      "role": "DEVELOPER"
    }
    ```
  - `401 Unauthorized`: Bad credentials.

---

### 1.3 Get Current User Profile
- **Endpoint:** `GET /api/auth/profile`
- **Access Level:** Authenticated (`Bearer <token>`)
- **Description:** Retrieves the profile details of the authenticated caller extracted from the JWT token principal.
- **Responses:**
  - `200 OK`:
    ```json
    {
      "id": 3,
      "name": "Alex Rivera",
      "email": "alex@codepulse.com",
      "role": "DEVELOPER",
      "createdAt": "2026-10-27T10:15:30"
    }
    ```
  - `401 Unauthorized`: Missing or invalid bearer token.

---

## 2. Project Ingestion & Repository Management (`/api/projects`)

### 2.1 Upload Single Project Archive
- **Endpoint:** `POST /api/projects/upload`
- **Access Level:** Authenticated (`DEVELOPER`, `PROJECT_MANAGER`, `ADMIN`)
- **Content-Type:** `multipart/form-data`
- **Form Parameters:**
  - `file` (MultipartFile, Required): Source code `.zip` archive (Max 50 MB HTTP payload limit).
  - `projectName` (String, Required): Human-readable project name.
  - `language` (String, Required): Target primary technology (e.g., `Java`, `React`, `Python`, `Go`, `Multi-Language`).
  - `version` (String, Optional, Default: `"1.0.0"`): Release or build version string.
  - `gitUrl` (String, Optional): Source code Git remote repository URL.
  - `branch` (String, Optional, Default: `"main"`): Active branch name.
- **Processing Logic:**
  1. Validates that the uploaded file is not empty and possesses a `.zip` extension.
  2. Sanitizes the original filename to prevent path injection (`[^a-zA-Z0-9_\-\.]` replaced with `_`).
  3. Writes the archive to the local storage directory (`uploads/`).
  4. Creates a `projects` table record with status `PENDING`.
  5. Creates a `review_jobs` table record with status `QUEUED`.
  6. Submits the job to `AnalysisQueueManager` for background execution.
  7. Records an audit entry in `audit_logs`.
- **Responses:**
  - `200 OK`:
    ```json
    {
      "id": 5,
      "projectName": "E-Commerce Payment Service",
      "language": "Java",
      "uploadDate": "2026-10-29T22:52:10",
      "status": "QUEUED",
      "fileSize": 1048576,
      "version": "1.0.0",
      "gitUrl": "https://github.com/org/payment-svc",
      "branch": "main",
      "qualityGateStatus": "PENDING",
      "jobId": "b1b72e9a-76d3-4f9e-a890-7cb84918e219",
      "overallScore": null,
      "totalIssues": 0,
      "criticalIssues": 0
    }
    ```
  - `400 Bad Request`: Non-ZIP file uploaded or missing required parameters.

---

### 2.2 Bulk Upload Multiple Projects
- **Endpoint:** `POST /api/projects/bulk-upload`
- **Access Level:** Authenticated
- **Content-Type:** `multipart/form-data`
- **Form Parameters:**
  - `files` (List<MultipartFile>, Required): Multiple `.zip` files.
  - `projectNames` (List<String>, Optional): Project names corresponding to index.
  - `languages` (List<String>, Optional): Languages corresponding to index.
  - `versions` (List<String>, Optional): Versions corresponding to index.
  - `gitUrls` (List<String>, Optional): Git URLs corresponding to index.
- **Responses:**
  - `200 OK`:
    ```json
    {
      "uploadedCount": 2,
      "projects": [ ... ],
      "errors": []
    }
    ```

---

### 2.3 List User Projects
- **Endpoint:** `GET /api/projects`
- **Access Level:** Authenticated
- **Role Behavior:**
  - `ADMIN` or `PROJECT_MANAGER`: Returns all projects across all users.
  - `DEVELOPER`: Returns only projects owned by the authenticated user.
- **Responses:**
  - `200 OK`: Array of `ProjectDto` objects ordered by `uploadDate DESC`.

---

### 2.4 Get Project by ID
- **Endpoint:** `GET /api/projects/{id}`
- **Access Level:** Authenticated (Owner, PM, or Admin)
- **Path Parameters:**
  - `id` (Long, Required): Unique project ID.
- **Responses:**
  - `200 OK`: `ProjectDto` object.
  - `403 Forbidden`: Caller does not own the project and is not an Admin/PM.
  - `404 Not Found`: Project ID does not exist.

---

### 2.5 Delete Project
- **Endpoint:** `DELETE /api/projects/{id}`
- **Access Level:** Authenticated (Owner, PM, or Admin)
- **Responses:**
  - `200 OK`: Project, associated analysis, issues, review jobs, reports, and audit logs cascaded/deleted.
  - `403 Forbidden`: Unauthorized to delete.
  - `404 Not Found`: Target project not found.

---

## 3. Code Analysis & Quality Audit (`/api/analysis`)

### 3.1 Synchronous Scan Execution
- **Endpoint:** `POST /api/analysis/analyze/{projectId}`
- **Access Level:** Authenticated
- **Description:** Triggers an immediate static code review scan on the target project, executing extraction, AST/pattern inspection, quality gate evaluation, and report creation synchronously.
- **Responses:**
  - `200 OK`: `AnalysisResultDto` containing complete metrics, findings, and AI suggestions.

---

### 3.2 Get Analysis by ID
- **Endpoint:** `GET /api/analysis/{id}`
- **Access Level:** Authenticated (Owner, PM, or Admin)
- **Responses:**
  - `200 OK`:
    ```json
    {
      "id": 1,
      "projectId": 1,
      "projectName": "Spring Boot Microservice Core",
      "overallScore": 92,
      "maintainability": 94,
      "security": 96,
      "performance": 90,
      "readability": 91,
      "complexity": 88,
      "reliability": 95,
      "technicalDebtMinutes": 45,
      "qualityGatePassed": true,
      "qualityGateDetails": "Passed: 0 Critical issues, 0 High issues, Score: 92/100 (Threshold: 75).",
      "linesOfCode": 1420,
      "totalFiles": 18,
      "createdAt": "2026-10-27T10:20:00",
      "issues": [ ... ],
      "aiSuggestions": [ ... ]
    }
    ```

---

### 3.3 Get Analysis by Project ID
- **Endpoint:** `GET /api/analysis/project/{projectId}`
- **Access Level:** Authenticated (Owner, PM, or Admin)
- **Responses:**
  - `200 OK`: `AnalysisResultDto` matching the target project.
  - `404 Not Found`: Project not analyzed yet.

---

### 3.4 List Findings for Analysis
- **Endpoint:** `GET /api/analysis/issues/{analysisId}`
- **Access Level:** Authenticated
- **Responses:**
  - `200 OK`: Array of `IssueDto` objects containing file names, line numbers, CWE tags, code snippets, and remediation guidance.

---

### 3.5 Update Finding Status
- **Endpoint:** `PUT /api/analysis/issues/{id}/status`
- **Access Level:** Authenticated
- **Query Parameters:**
  - `status` (Enum, Required): `OPEN`, `IN_PROGRESS`, `RESOLVED`, `ACCEPTED_RISK`.
  - `notes` (String, Optional): Remediation log or developer explanation.
- **Responses:**
  - `200 OK`: Updated `IssueDto`.

---

### 3.6 Assign Finding to Developer
- **Endpoint:** `PUT /api/analysis/issues/{id}/assign`
- **Access Level:** Authenticated
- **Query Parameters:**
  - `developerId` (Long, Required): Target user ID.
- **Responses:**
  - `200 OK`: Updated `IssueDto` reflecting `assignedToName` and `assignedToId`.

---

### 3.7 Finding Comments Collaboration
- **Endpoint:** `GET /api/analysis/issues/{id}/comments`
  - Returns chronological list of team discussion comments on a finding.
- **Endpoint:** `POST /api/analysis/issues/{id}/comments`
  - Body: `{"comment": "Applied parameterization via PreparedStatement."}`
  - Returns newly created `IssueCommentDto`.

---

### 3.8 Interactive AI Finding Assistant
- **Endpoint:** `POST /api/analysis/ai/ask/{issueId}`
- **Access Level:** Authenticated
- **Request Body:**
  ```json
  {
    "question": "How can I parameterize this dynamic SQL query in Spring JDBC without performance penalty?"
  }
  ```
- **Processing Logic:**
  1. Loads target finding and sanitizes code snippet using `AiSuggestionService.redactSecrets()`.
  2. If `GEMINI_API_KEY` is configured, calls Google Gemini 1.5 Flash REST API (`generateContent`).
  3. If API key is missing or call fails, falls back gracefully to CodePulse Heuristic Rules Engine.
- **Responses:**
  - `200 OK`:
    ```json
    {
      "issueType": "SQL Injection Vulnerability",
      "cweId": "CWE-89",
      "fileName": "OrderController.java",
      "source": "Gemini AI Assistant",
      "explanation": "### Remediation Architecture Guidance\nTo eliminate SQL injection, replace raw string concatenation with a PreparedStatement...\n```java\nString sql = \"SELECT * FROM orders WHERE customer_id = ?\";\nPreparedStatement ps = conn.prepareStatement(sql);\nps.setString(1, customerId);\n```"
    }
    ```

---

### 3.9 Security Analytics & OWASP Breakdown
- **Endpoint:** `GET /api/analysis/security`
- **Access Level:** Authenticated
- **Responses:**
  - `200 OK`:
    ```json
    {
      "totalSecurityIssues": 5,
      "critical": 3,
      "high": 2,
      "medium": 0,
      "low": 0,
      "owaspBreakdown": {
        "CWE-89": 1,
        "CWE-798": 2,
        "CWE-502": 1,
        "CWE-327": 1
      },
      "securityIssues": [ ... ]
    }
    ```

---

### 3.10 Code Quality Analytics
- **Endpoint:** `GET /api/analysis/analytics`
- **Access Level:** Authenticated
- **Responses:**
  - `200 OK`: Returns aggregated technical debt hours, quality gate pass/fail ratios, average maintainability/reliability/security scores, language distribution map, and per-project quality matrix.

---

### 3.11 Main Dashboard Metrics
- **Endpoint:** `GET /api/analysis/dashboard`
- **Access Level:** Authenticated
- **Responses:**
  - `200 OK`: Returns `DashboardStatsDto` with project counters, active queue states, average processing duration, quality score averages, and severity distribution.

---

## 4. Scan Queue & Background Worker (`/api/analysis/queue`)

### 4.1 List Active & Historical Jobs
- **Endpoint:** `GET /api/analysis/queue`
- **Access Level:** Authenticated
- **Responses:**
  - `200 OK`: Array of `ReviewJobDto` entries with live progress percentages, queue positions, email delivery statuses, and execution step descriptions.

---

### 4.2 Query Single Job Status
- **Endpoint:** `GET /api/analysis/queue/job/{jobId}`
- **Path Parameter:** `jobId` (can be numeric primary key or UUID string).
- **Responses:**
  - `200 OK`: `ReviewJobDto` object.

---

### 4.3 Cancel Job
- **Endpoint:** `POST /api/analysis/queue/cancel/{id}`
- **Description:** Safely interrupts queued or currently executing jobs, marks state as `FAILED ("Cancelled by user")`, and scrubs temporary unzipped source workspaces.

---

### 4.4 Retry Job
- **Endpoint:** `POST /api/analysis/queue/retry/{id}`
- **Description:** Re-enqueues a failed review job. If code analysis succeeded previously but SMTP notification timed out, performs smart retry of email delivery only.

---

### 4.5 Download Generated PDF Report
- **Endpoint:** `GET /api/analysis/queue/report/download/{id}`
- **Access Level:** Authenticated (Owner, PM, or Admin)
- **Responses:**
  - `200 OK`: Binary stream (`application/pdf`) with `Content-Disposition: attachment; filename="report_<id>.pdf"`.

---

## 5. CI/CD & Automation Integration (`/api/cicd`)

### 5.1 Git Webhook Ingestion
- **Endpoint:** `POST /api/cicd/webhook/{projectId}`
- **Access Level:** Public / Webhook Token (`X-CodePulse-Token`)
- **Description:** Invoked by GitHub, GitLab, or Bitbucket webhooks upon push events to trigger automated scans.

---

### 5.2 Direct Pipeline Scan Trigger
- **Endpoint:** `POST /api/cicd/scan-trigger`
- **Access Level:** Public / Pipeline Agent
- **Content-Type:** `multipart/form-data`
- **Form Parameters:**
  - `file`: Source `.zip` archive.
  - `projectName`: Pipeline or repository name.
  - `language`: Target language (default: `Java`).
  - `version`: Build ID or tag (e.g., `build-#452`).
  - `commitHash`: Git commit SHA.
  - `branch`: Git branch (default: `main`).
- **Responses:**
  - `200 OK`:
    ```json
    {
      "projectId": 12,
      "projectName": "payment-service",
      "qualityScore": 68,
      "securityScore": 70,
      "maintainabilityScore": 65,
      "qualityGateStatus": "FAILED",
      "qualityGatePassed": false,
      "qualityGateDetails": "Critical findings (2) exceed max allowed (0).",
      "exitCode": 1
    }
    ```
  - *Exit Code Convention:* Returns `exitCode: 0` on Quality Gate PASS, `exitCode: 1` on Quality Gate FAIL to allow build pipelines to fail fast.

---

### 5.3 Pipeline Templates
- **Endpoint:** `GET /api/cicd/templates/github-actions`
  - Returns ready-to-use `.github/workflows/codepulse.yml` pipeline script.
- **Endpoint:** `GET /api/cicd/templates/jenkinsfile`
  - Returns declarative `Jenkinsfile` pipeline script with curl step and failure gate enforcement.

---

## 6. Quality Gate Administration (`/api/quality-gates`)

### 6.1 List Quality Gates
- **Endpoint:** `GET /api/quality-gates`
- **Access Level:** Authenticated

---

### 6.2 Create or Update Quality Gate
- **Endpoint:** `POST /api/quality-gates`
- **Access Level:** Authenticated (`ADMIN`, `PROJECT_MANAGER`)
- **Request Body:**
  ```json
  {
    "id": 1,
    "name": "Strict Production Quality Gate",
    "description": "Zero tolerance for critical vulnerabilities and strict security score requirement.",
    "maxCriticalIssues": 0,
    "maxHighIssues": 1,
    "minOverallScore": 80,
    "minSecurityScore": 85,
    "minMaintainabilityScore": 80,
    "maxTechDebtHours": 4,
    "isDefault": true
  }
  ```

---

### 6.3 Set Default Gate Configuration
- **Endpoint:** `PUT /api/quality-gates/{id}/default`
- **Access Level:** Authenticated (`ADMIN`, `PROJECT_MANAGER`)

---

## 7. Notifications & Real-Time Alerts (`/api/notifications`)

### 7.1 List User Notifications
- **Endpoint:** `GET /api/notifications`
- **Access Level:** Authenticated

---

### 7.2 Get Unread Notification Count
- **Endpoint:** `GET /api/notifications/unread-count`
- **Access Level:** Authenticated
- **Returns:** Numeric counter (e.g. `3`) used by top navbar badge.

---

### 7.3 Mark Notification as Read
- **Endpoint:** `PUT /api/notifications/{id}/read`
- **Access Level:** Authenticated

---

### 7.4 Mark All Notifications as Read
- **Endpoint:** `PUT /api/notifications/read-all`
- **Access Level:** Authenticated

---

## 8. Administration & System Health (`/api/admin`)

*All routes under `/api/admin` require role `ADMIN` or `PROJECT_MANAGER` unless specifically restricted.*

### 8.1 System Worker Engine Status
- **Endpoint:** `GET /api/admin/workers`
- **Returns:** Real-time state of each worker thread in `ThreadPoolTaskExecutor` (`IDLE` vs `BUSY`, current job ID, project name, progress, step).

---

### 8.2 User Directory
- **Endpoint:** `GET /api/admin/users`
- **Returns:** List of all registered users with their roles and timestamps.

---

### 8.3 Delete User Account
- **Endpoint:** `DELETE /api/admin/users/{id}`
- **Access Level:** Strictly `ADMIN` (`@PreAuthorize("hasRole('ADMIN')")`).

---

### 8.4 Audit Activity Trail
- **Endpoint:** `GET /api/admin/audit-logs`
- **Returns:** Complete audit event history including timestamps, user IDs, actions, and client IP addresses.

---

### 8.5 JVM & System Health Telemetry
- **Endpoint:** `GET /api/admin/system-health`
- **Returns:** Real-time JVM memory consumption (used/free/max MB), CPU processors available, Java runtime version, operating system, and database online state.

