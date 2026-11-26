# CodePulse — Automated Code Review & Quality Assurance System (Advanced Edition)

> **Final-Year Computer Science & Engineering (CSE) Capstone Project & Technical Demonstration**  
> A production-style, multi-language automated static code analysis, DevSecOps vulnerability management, quality gate governance, and AI-assisted code review platform.  
> **Institution:** Department of Computer Science & Engineering, KL University

---

## 📚 Complete Project Documentation Deliverables

All formal academic and architectural project deliverables are generated and maintained in the [`docs/`](file:///e:/CodePulse/docs) directory:

1. **Complete Project Documentation (Word/DOCX):** [`docs/Automated_Code_Review_Complete_Documentation.docx`](file:///e:/CodePulse/docs/Automated_Code_Review_Complete_Documentation.docx)
2. **Complete Project Documentation (PDF):** [`docs/Automated_Code_Review_Complete_Documentation.pdf`](file:///e:/CodePulse/docs/Automated_Code_Review_Complete_Documentation.pdf)
3. **Complete Technical Specification (Markdown):** [`docs/Automated_Code_Review_Complete_Documentation.md`](file:///e:/CodePulse/docs/Automated_Code_Review_Complete_Documentation.md)
4. **REST API Reference Manual:** [`docs/API_Documentation.md`](file:///e:/CodePulse/docs/API_Documentation.md)
5. **Database Architecture & Schema Specification:** [`docs/Database_Documentation.md`](file:///e:/CodePulse/docs/Database_Documentation.md)
6. **Testing, Verification & Empirical Results:** [`docs/Testing_and_Results.md`](file:///e:/CodePulse/docs/Testing_and_Results.md)

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client["React 18 + Vite + Tailwind / MUI UI\n(Port 5173)"]
    API["Spring Boot 3.2.4 REST API & Security Gateway\n(Port 8085)"]
    Queue["Asynchronous Scan Queue Worker Engine\n(In-Memory & Persistent)"]
    
    subgraph "Core Analyzers & Engines"
        StaticEngine["Multi-Language AST & Static Analysis Engine\n(Java, JS/TS, Python, C++, Go, PHP)"]
        GateEngine["Quality Gate Governance & Scoring Engine\n(OWASP Top 10, CWE, Reliability, Tech Debt)"]
        PdfEngine["iText PDF Executive Report Generator"]
        EmailEngine["Spring Mail SMTP Attachment Dispatcher"]
        AiEngine["Gemini AI Code Assistant & Secret Redactor"]
    end

    subgraph "Persistence Tier"
        DB[("Relational Database\nDefault: H2 In-Memory\nProduction: MySQL 8.0")]
    end

    Client -->|JWT Bearer REST| API
    API -->|Enqueue Scan Job| Queue
    Queue --> StaticEngine
    StaticEngine --> GateEngine
    GateEngine --> PdfEngine
    PdfEngine --> EmailEngine
    GateEngine --> AiEngine
    StaticEngine --> DB
    GateEngine --> DB
```

---

## 🌟 Key Highlights & Capabilities

1. **13 Core Production Modules**:
   - **Login & Registration**: JWT authentication, BCrypt password hashing, Role-Based Access Control (`ADMIN`, `PROJECT_MANAGER`, `DEVELOPER`).
   - **Main Dashboard**: Real-time project statistics, quality health radar, severity breakdowns, vulnerability distribution.
   - **Projects Repository**: Comprehensive project management with Git branches, commit tracking, filtering, and re-scan triggers.
   - **Upload Code**: Safe ZIP archive extraction with **Zip Slip** (`../` path traversal) and **Zip Bomb** (200MB / 5,000 files limit) mitigations. Single and **Bulk Upload** support.
   - **Scan Queue**: Multi-state job lifecycle (`QUEUED`, `PROCESSING`, `AI_ANALYSIS`, `GENERATING_REPORT`, `COMPLETED`, `FAILED`) with cancellation and retry backoff.
   - **Code Review Results & Findings**: Interactive findings table with file/line markers, CWE identification, code snippet viewer, finding status tracking (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `ACCEPTED_RISK`), developer assignment, and finding comments.
   - **Security Analysis**: OWASP Top 10 breakdown, CWE vulnerability classifications, and risk categorization.
   - **Code Quality Analytics**: Maintainability metrics, Cyclomatic Complexity estimation, Technical Debt hours, and Quality Gate pass rate trends.
   - **PDF Reports**: Automated generation of comprehensive executive PDF reports with scoring breakdown, technical debt estimates, and remediation checklists.
   - **Team & Developer Management**: Team directory, role allocation, and member analytics.
   - **CI/CD Integrations**: Webhook triggers (`/api/cicd/webhook/{projectId}`), automated curl runners, and ready-to-use GitHub Actions and Jenkinsfile pipeline templates.
   - **Notifications**: Automated unread notification count badge in top navigation, instant alerts on scan completion, gate failures, and critical vulnerabilities.
   - **Settings & Audit Logs**: Dynamic Quality Gate threshold editor, real-time JVM & system health monitoring, and audit activity trail.

2. **Real Multi-Language Static Code Analyzer (Zero Fake Results)**:
   - **Security**: SQL Injection (CWE-89), Stored/Reflected XSS (CWE-79), Hardcoded Credentials & API Keys (CWE-798, AWS, GitHub), Insecure Deserialization (CWE-502), Weak Cryptographic Hashes like MD5/SHA-1 (CWE-327), Permissive CORS / disabled CSRF (CWE-942).
   - **Reliability**: Empty catch block suppression (CWE-390), resource leaks, null references.
   - **Quality**: God Class anti-pattern (>300 lines), Long Method anti-pattern (>40 lines), Deep Nesting anti-pattern (>4 levels), Magic Numbers (CWE-1093), High Expression Complexity (CWE-1075).
   - **Performance**: Excessive console logging in production, inefficient string concatenation in loops.

3. **Intelligent AI Code Assistant with Secret Redaction**:
   - Integrates with Google Gemini API for automated remediation explanations and suggested code fixes.
   - **Automatic Secret Redaction**: Proprietary redactor scrubs API keys, AWS credentials, and passwords prior to external LLM dispatch.
   - Works fully offline with built-in rule heuristics if no Gemini API key is provided.

---

## 👥 Default User Accounts

The database comes pre-seeded with 3 role-configured accounts for technical demonstration:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@codepulse.io` | `admin123` | System settings, user management, audit logs, system health, all projects |
| **Project Manager** | `pm@codepulse.io` | `pm123` | Quality gate rule configuration, team management, project oversight |
| **Developer** | `dev@codepulse.io` | `dev123` | Upload projects, trigger scans, view findings, assign tasks, download reports |

---

## 🚀 How to Run the Project (Command Prompt)

### Prerequisites
- **Java**: Java JDK 17 or higher (JDK 25 bundled/supported)
- **Node.js**: Node 18+ and npm

---

### Step 1: Start the Backend (Spring Boot)

Open a **Command Prompt (`cmd.exe`)** and run:

```cmd
cd /d e:\CodePulse\backend
.\mvn.cmd spring-boot:run
```

*Alternatively, double-click `e:\CodePulse\run-backend.cmd` directly from Windows Explorer.*

The backend will boot up and be accessible at:
- **API Base URL**: `http://localhost:8085`
- **H2 Database Console**: `http://localhost:8085/h2-console` (JDBC URL: `jdbc:h2:mem:codepulsedb`, User: `sa`, Password: *empty*)

---

### Step 2: Start the Frontend (Vite React)

Open a second **Command Prompt (`cmd.exe`)** and run:

```cmd
cd /d e:\CodePulse\frontend
npm.cmd run dev
```

*Alternatively, double-click `e:\CodePulse\run-frontend.cmd` directly from Windows Explorer.*

The web application will launch at:
- **Frontend URL**: `http://localhost:3000` (Vite dev server with `/api` proxy to `http://localhost:8085`)

---

## 🧪 Testing & Technical Demonstration Walkthrough

A pre-packaged vulnerable project archive is provided at:
`sample-projects/vulnerable-ecommerce.zip`

### Demonstration Workflow:
1. Open `http://localhost:3000` in your browser.
2. Sign in as `dev@codepulse.io` / `dev123` (or register a new user).
3. Navigate to **Upload Code (ZIP/Git)** (`/dashboard/upload`).
4. Select `sample-projects/vulnerable-ecommerce.zip`, enter project name `E-Commerce Core API`, language `Java`.
5. Click **Start Automated Code Review Queue**.
6. Follow the real-time progress through the **Scan Queue** (`/dashboard/queue`).
7. Once completed, explore the **Code Review Results** (`/dashboard/analysis/{id}`):
   - Notice the **Quality Gate: FAILED** banner.
   - Inspect the detected **SQL Injection (CWE-89)**, **Hardcoded AWS Key (CWE-798)**, **Insecure Deserialization (CWE-502)**, and **Weak MD5 Cryptography (CWE-327)**.
   - Change a finding status from `OPEN` to `IN_PROGRESS` or `RESOLVED`.
   - Assign the finding to a team developer.
   - Click **Ask AI Assistant** to get an instant architectural remediation checklist.
8. Click **Download PDF Report** to inspect the professional multi-page quality report.
9. Navigate to **Security Analysis** (`/dashboard/security`) to view the OWASP Top 10 breakdown.
10. Navigate to **CI/CD Pipelines** (`/dashboard/cicd`) to view webhook triggers and GitHub Actions integration.

---

## ⚙️ Running Automated Tests

Run backend unit and integration tests (including analyzer detection, Zip Slip protection, secret redaction, and API integration tests):

```cmd
cd backend
.\mvnw.cmd test
```

Build the production frontend bundle:

```cmd
cd frontend
npm run build
```

---

## 🗄️ Database & Environment Configuration

Copy `.env.example` to `.env` (never commit `.env` or secrets):
- **Default (Zero-Config)**: Runs with in-memory H2 database (`SPRING_PROFILES_ACTIVE=default`).
- **MySQL 8.0**: Run `backend/src/main/resources/schema_mysql.sql`, set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, and set `SPRING_PROFILES_ACTIVE=mysql`.
- **PostgreSQL**: Set `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`, and `SPRING_PROFILES_ACTIVE=postgres`.

## 🐳 Docker & Cloud Deployment (Render Blueprint)

- `backend/Dockerfile` builds a multi-stage Java 17 Spring Boot container that binds to `${PORT:-8085}`.
- `render.yaml` defines the full stack (PostgreSQL database, Dockerized Spring Boot Web Service with `/api/public/health`, and React/Vite Static Site with SPA rewrites and `VITE_API_BASE_URL`).

---

## 🔒 Security & Safe Execution
- **Untrusted Code Isolation**: Uploaded archives are strictly analyzed via AST and pattern matchers without executing user binaries.
- **Zip Slip Defense**: Path canonicalization verifies that all extracted files reside strictly within the intended temporary workspace.
- **Resource Limits**: Zip extraction enforces a 200 MB uncompressed limit and 5,000 maximum entries to prevent denial of service (DoS).
- **Temporary File Purging**: Extracted source workspaces are scrubbed from disk following analysis completion.
