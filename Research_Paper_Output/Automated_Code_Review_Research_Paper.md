# Automated Code Review and Quality Assurance System (CodePulse): Architecture, Static Heuristic Analysis, Asynchronous Execution, and Empirical Evaluation

**Document Type:** IEEE-Style Academic Research Paper  
**Project Name:** Automated Code Review and Quality Assurance System (*CodePulse*)  
**Department:** Computer Science and Engineering  
**Institution:** KL University  
**Author(s):** *[Prepared from Verified Source Repository; Individual Author Names Intentionally Omitted]*  
**Date:** 2026  

---

## Abstract

Manual peer code review remains an essential software engineering practice for defect discovery and architectural alignment, yet it suffers from high developer time overhead, inconsistent security depth, and review fatigue across rapidly evolving codebases. Conversely, heavyweight enterprise static application security testing (SAST) suites frequently introduce steep configuration complexity, opaque diagnostics, and elevated false-positive friction that discourage developer adoption. This paper presents an in-depth architectural analysis and empirical evaluation of **CodePulse**, an implemented full-stack **Automated Code Review and Quality Assurance System** built with Spring Boot 3.2.4 (Java 17), React 18.2, Material UI, relational persistence (H2 in-memory default / MySQL 8 schema), OpenPDF 1.3.30, JavaMail SMTP, and optional Google Gemini 1.5 Flash remediation assistance. Rather than functioning as an abstract design proposal, the analysis is grounded strictly in direct inspection and execution of the implemented repository (`e:\CodePulse`). The system ingests source-code ZIP archives up to 50 MB behind stateless HMAC-SHA256 JSON Web Token (JWT) authentication and role-based access control (`ADMIN`, `PROJECT_MANAGER`, `DEVELOPER`), enforces Zip Slip canonical path checks and Zip Bomb resource bounds (5,000 entries and 200 MB uncompressed ceiling), dispatches scans onto an asynchronous `ThreadPoolTaskExecutor` queue (`ReviewJob`), and applies 18 deterministic line-level regular-expression and structural rules mapped to Common Weakness Enumeration (CWE) identifiers. Detected findings drive seven bounded quantitative quality metrics, technical debt estimation in minutes, configurable quality gate evaluation, secret-redacted AI guidance with rule-based fallback, and downloadable A4 PDF audit reports with dashboard notifications and SMTP delivery tracking. Verification via Maven (`mvn.cmd test`) confirms all four existing JUnit 5 unit tests pass (8.801 s), Vite production compilation succeeds across 3,209 modules (12.36 s), and direct execution of `CodeAnalyzerService.analyzeSingleFile()` against the bundled `sample-projects/vulnerable-ecommerce` benchmark yields 11 findings (4 CRITICAL, 2 HIGH, 3 MEDIUM, 2 LOW), driving an overall score of 30/100, a security score of 25/100, 1,365 minutes of technical debt, and a deterministic quality gate failure. Honest inspection also identifies critical architectural boundaries, including unused `javaparser-core` dependency in favor of regex matching, metadata-only Git fields, partial enforcement of quality gate fields, and boundary discrepancies that inform targeted future hardening.

## Keywords

Automated Code Review, Static Application Security Testing (SAST), Software Quality Assurance, Quality Gates, Common Weakness Enumeration (CWE), Technical Debt Estimation, Spring Boot, React, Asynchronous Worker Queue, Large Language Model Remediation.

---

## I. Introduction

Modern software delivery cycles require teams to validate functional correctness, maintainability, and application security simultaneously at high release velocity. Human code inspection, originally formalized by Fagan in 1976 [1] and adapted into lightweight tool-assisted peer review at scale [5], transfers architectural context effectively across team members but struggles under tight sprint deadlines and polyglot security threats. When security vulnerabilities—such as Structured Query Language (SQL) injection (CWE-89), hardcoded secrets (CWE-798), insecure deserialization (CWE-502), or deprecated cryptographic primitives (CWE-327)—slip into production repositories, remediation costs multiply dramatically post-deployment [2], [9].

Automated static analysis addresses part of this gap by inspecting source artifacts without executing the target program. However, empirical studies demonstrate that developers routinely abandon standalone static analyzers due to slow feedback loops, unprioritized alert noise, and missing remediation context [6], [8]. Furthermore, integrating build-time quality gates, asynchronous scan queues, audit trail persistence, and executive reporting into a single self-hosted platform typically requires chaining disparate tools.

**CodePulse** is an end-to-end web application designed to consolidate multi-language static scanning, quality metric computation, configurable quality gate enforcement, interactive finding triage, PDF reporting, email delivery, and CI/CD webhook integration into a unified full-stack platform. This research paper examines the actual implementation of CodePulse from first principles: its layered Spring Boot backend, React Single Page Application (SPA) frontend, 12-table relational schema, bounded quantitative scoring model, asynchronous worker execution engine, and empirical behavior on real test inputs. Throughout this study, strict engineering fidelity is maintained: implemented behaviors are distinguished explicitly from partial implementations, unutilized dependencies, and configuration-dependent integrations.

---

## II. Background and Motivation

The evolution of software quality assurance follows three converging trajectories: structured human inspection, deterministic program analysis, and developer-centric workflow automation. Early formal inspections established measurable defect-removal efficiency but imposed substantial synchronous meeting costs [1]. Subsequent empirical research at Microsoft by Bacchelli and Bird [5] revealed that while modern code review improves shared code ownership and design clarity, reviewers allocate disproportionate effort to style debates while overlooking subtle security flaws and deeper semantic defects.

Simultaneously, static analysis tools matured from academic taint-tracking prototypes such as Livshits and Lam's Java vulnerability analyzer [3] and Jovanovic et al.'s Pixy PHP analyzer [4] into enterprise continuous-inspection platforms. Despite technical sophistication, Johnson et al. [6] demonstrated that poorly integrated warnings and lack of quick-fix rationale cause developers to ignore tool output, while Marcilio et al. [8] found that teams resolve only a modest fraction of SonarQube violations in practice unless warnings align cleanly with developer workflows.

In parallel, secret leakage in version control [9] and widespread adoption of continuous integration pipelines created demand for automated gatekeeping—systems that compute clear pass/fail verdicts prior to merge or release. Meanwhile, recent advances in large language models (LLMs) for code review automation [10] suggest that pairing deterministic rule detection with contextual natural-language remediation can bridge the usability gap, provided proprietary secrets are scrubbed before crossing external API boundaries. CodePulse emerges at this intersection: combining self-contained static scanning, persistent review state management, PDF compliance documentation, and secret-redacted generative remediation inside one cohesive academic and practical software architecture.

---

## III. Problem Statement

Software engineering teams—particularly small-to-mid-sized product groups and academic capstone environments—face four compounding obstacles when instituting automated code review and quality assurance:

1. **Fragmented Tooling and High Operational Friction:** Deploying separate SAST scanners, CI/CD plugins, issue trackers, reporting generators, and notification relays demands DevSecOps expertise and infrastructure overhead beyond typical project budgets.
2. **Opaque Defect Prioritization:** Raw warning lists without severity-weighted scoring models or estimated remediation time (technical debt) make it difficult for engineering leads to decide objectively whether a build is release-ready.
3. **Unsafe External AI Usage:** Developers pasting proprietary source snippets into cloud-hosted LLMs risk transmitting hardcoded API keys, AWS access IDs, passwords, and authentication tokens outside organizational trust boundaries.
4. **Lack of End-to-End Traceability:** Ad-hoc CLI linters rarely persist asynchronous execution states, user comments, finding assignments, quality gate audit logs, and versioned PDF compliance artifacts linked directly to source uploads.

Therefore, the core problem addressed by this project is to design, implement, and validate a unified, role-aware web platform that automates multi-language source archive ingestion, executes deterministic vulnerability and code-smell rules asynchronously, enforces quantitative quality gates, safely augments findings with redacted AI guidance, and delivers auditable PDF and email artifacts through a single RESTful and browser interface.

---

## IV. Objectives of the Project

Based on the verified implementation within the repository, the project pursues the following concrete technical objectives:

1. **Secure Archive Ingestion:** Accept `.zip` codebase archives (single and bulk uploads) under JWT-authenticated endpoints while mitigating path-traversal (`Zip Slip`) and archive-expansion (`Zip Bomb`) denial-of-service vectors.
2. **Asynchronous Worker Execution:** Decouple HTTP request latency from scan execution using a bounded Spring `ThreadPoolTaskExecutor` job queue (`ReviewJob`) supporting live polling, cancellation, and smart retry semantics.
3. **Deterministic Multi-Language Rule Inspection:** Scan files across 19 recognized source/configuration extensions while pruning build/vendor directories, detecting 18 categories of security, reliability, performance, standards compliance, and maintainability issues mapped to CWE identifiers.
4. **Quantitative Scoring & Quality Gate Enforcement:** Aggregate severity counts into seven bounded sub-scores (`overallScore`, `security`, `maintainability`, `readability`, `performance`, `complexity`, `reliability`), estimate technical debt in minutes, and compute binary `PASSED`/`FAILED` gate verdicts against database-stored thresholds.
5. **Privacy-Preserving AI Remediation:** Redact sensitive credentials and tokens prior to invoking Google Gemini 1.5 Flash, while supplying deterministic offline rule-based guidance whenever an API key is absent or external inference fails.
6. **Auditable Reporting & Delivery:** Generate formatted A4 PDF quality reports via OpenPDF, track SMTP email delivery status independently in the database, surface role-tailored React dashboards, and expose CI/CD webhook/template endpoints for GitHub Actions and Jenkins.

---

## V. Literature Review

Automated code quality assurance spans five decades of empirical software engineering and security research. This section synthesizes ten peer-reviewed works that frame the design decisions and trade-offs observed in CodePulse.

Fagan [1] introduced formal software inspections in 1976, establishing structured roles, preparation checklists, and exit criteria as high-leverage defect-removal mechanisms prior to testing. While Fagan inspections achieved notable error reduction, their synchronous meeting structure does not scale cleanly to continuous integration workflows. Examining modern asynchronous tool-based peer review, Bacchelli and Bird [5] studied Microsoft development teams in 2013 and observed a discrepancy between review expectations (finding bugs) and actual outcomes (knowledge transfer, team awareness, and surface-level maintainability improvements), concluding that automated tooling must shoulder repetitive defect checks so human reviewers can concentrate on architecture.

To automate security inspection, Chess and McGraw [2] articulated core principles of static analysis for security, emphasizing lexical versus semantic precision, taint propagation, and the engineering imperative to minimize false positives. Advancing beyond lexical matching, Livshits and Lam [3] applied context-sensitive pointer alias analysis to Java bytecode to uncover SQL injection and cross-site scripting (XSS) paths across framework call boundaries, while Jovanovic et al. [4] constructed Pixy using interprocedural flow-sensitive taint analysis for PHP web applications. Compared with heavyweight alias/taint engines [3], [4], CodePulse trades interprocedural precision for sub-second zero-build-dependency scanning across heterogeneous languages using line-level regular expressions—a deliberate trade-off whose false-positive and false-negative consequences are quantified empirically in Section XVII.

Tool usability strongly governs real-world impact. Johnson et al. [6] interviewed developers in 2013 and identified poorly explained warnings, high false-positive rates, and disconnection from existing workflows as primary barriers to static analyzer adoption. Responding to those barriers at Google scale, Sadowski et al. [7] built Tricorder, a unified program analysis ecosystem delivering fast, actionable diagnostics, clear severity tiers, and "not useful" feedback channels embedded cleanly into code review. Similarly, Marcilio et al. [8] analyzed SonarQube usage across open-source projects in 2019 and discovered that teams fixed only a modest fraction of flagged violations, highlighting the gap between passive warning accumulation and enforceable quality gates. CodePulse directly operationalizes Tricorder's workflow integration lessons [7] and SonarQube's quality-gate model [8] via `QualityGateConfig`, issue status lifecycles (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `IGNORED`), developer assignments, and threaded discussions.

Two focused sub-problems directly shape CodePulse's security and AI modules. Meli et al. [9] conducted a large-scale longitudinal measurement of secret leakage on GitHub in 2019, proving that hundreds of thousands of API keys and private tokens leak through source commits and motivating automated secret patterns (`hardcodedPassPattern`) plus outbound secret scrubbing (`redactSecrets()`). Finally, Li et al. [10] demonstrated in CodeReviewer (2022) that pre-trained code language models can automate review comment generation and code refinement. Rather than training custom transformers or sending raw proprietary files directly to cloud models, CodePulse adopts a hybrid strategy: deterministic regex scanning locates CWE-mapped defects locally, regex redaction masks secrets before optional Gemini 1.5 Flash API prompts, and deterministic offline remediation preserves utility in air-gapped deployments.

| Ref | Author(s) & Year | Focus Area | Methodology / Key Contribution | Comparison with CodePulse |
| :--- | :--- | :--- | :--- | :--- |
| [1] | Fagan (1976) | Formal Code Inspection | Structured human walkthroughs with formal entry/exit gates | CodePulse automates checklist rules and formalizes exit criteria as numeric quality gates |
| [2] | Chess & McGraw (2004) | Security Static Analysis | Taxonomy of static scanners and false-positive management | Frames CodePulse's CWE security rules and highlights lexical vs. AST trade-offs |
| [3] | Livshits & Lam (2005) | Java Taint Analysis | Context-sensitive pointer analysis for Java web vulnerabilities | Higher precision than CodePulse's single-line regexes; requires compiled bytecode |
| [4] | Jovanovic et al. (2006) | Web Vulnerability SAST | Flow-sensitive taint analysis (Pixy) for XSS and SQLi | Tracks source-to-sink data flow across functions; CodePulse inspects single lines without AST |
| [5] | Bacchelli & Bird (2013) | Modern Code Review | Empirical study of Microsoft peer code review practices | Motivates automating mechanical checks alongside human issue comments/assignments |
| [6] | Johnson et al. (2013) | Developer Tool Adoption | Qualitative interviews on why developers abandon static tools | Motivates CodePulse's inline code snippets, suggested fixes, and actionable UI triage |
| [7] | Sadowski et al. (2015) | Analysis Ecosystem | Google Tricorder multi-analyzer architecture and developer UX | Parallels CodePulse's unified queue, project-level aggregation, and CI webhook design |
| [8] | Marcilio et al. (2019) | SonarQube Empirical Study | Empirical audit of issue fix rates in industrial/OSS repos | Demonstrates necessity of strict release quality gates rather than passive warning lists |
| [9] | Meli et al. (2019) | GitHub Secret Leakage | Large-scale regex/entropy measurement of leaked credentials | Validates CodePulse's CWE-798 secret detector and `AiSuggestionService` redaction regexes |
| [10] | Li et al. (2022) | Pre-Trained Code Review | Transformer pre-training (CodeReviewer) for review generation | CodePulse pairs deterministic scanning with optional Gemini 1.5 Flash + offline fallback |

*Table I: Comparative Synthesis of Relevant Research Literature and Relationship to CodePulse.*

---

## VI. Existing System

In standard academic and small-team engineering environments lacking an integrated quality assurance platform, automated code review typically relies on one of three existing approaches:

1. **Pure Manual Peer Review (Pull Request Inspections):** Senior developers manually inspect diff hunks inside Git hosting interfaces or archived submissions, recording ad-hoc checklist comments without standardized metrics, technical debt quantification, or cross-project dashboards.
2. **Disconnected Single-Language CLI Linters:** Teams invoke language-specific linters locally—such as Checkstyle or PMD for Java, ESLint for JavaScript/TypeScript, or Pylint/Bandit for Python—producing heterogeneous console or JSON outputs that are neither persisted into a centralized defect lifecycle database nor consolidated into executive PDF audit artifacts.
3. **Heavyweight External Enterprise Platforms (e.g., SonarQube Enterprise):** Organizations deploy dedicated external scanner servers, Elasticsearch indices, build-wrapper agents, and separate SMTP/ticketing bridges, requiring substantial RAM, external database provisioning, and build-pipeline instrumentation before yielding a first scan result.

---

## VII. Limitations of the Existing System

Evaluating existing manual and fragmented solutions reveals persistent structural deficiencies that directly motivate CodePulse's integrated design:

- **Inconsistent Coverage Across Languages:** Local single-ecosystem linters require separate rule files and runtime toolchains for `.java`, `.js`/`.tsx`, `.py`, and `.cs` files within polyglot repositories.
- **No Built-in Governance Gate for Uploaded Archives:** Manual submission workflows (common in university project evaluations and contractor audits where full CI runners are unavailable) lack automated ZIP validation, multi-dimensional scoring, and repeatable PASS/FAIL thresholds.
- **Absence of Centralized Asynchronous Queue Visibility:** When multiple archives are submitted concurrently, basic CLI wrappers execute synchronously, blocking requests without worker-pool visibility, cancellation controls, or smart email-only retry recovery.
- **Manual Audit Documentation Overhead:** Existing tools seldom generate board-ready A4 PDF reports containing gate banners, six-column quality tables, CWE-indexed findings, and AI remediation checklists coupled with persisted email delivery tracking.
- **Privacy Risks During Ad-Hoc AI Queries:** Copying vulnerable code snippets manually into public LLM chat interfaces exposes passwords, bearer tokens, AWS credentials, and GitHub tokens without automated redaction.

---

## VIII. Proposed System

To address these gaps cleanly within a lightweight deployable footprint, **CodePulse** integrates a Spring Boot 3.2.4 REST API backend and a React 18.2 SPA frontend connected via stateless JWT authentication. The proposed system introduces seven unified capabilities verified directly in the repository:

1. **Role-Segmented Access Architecture:** Supports three explicit roles (`DEVELOPER`, `PROJECT_MANAGER`, `ADMIN`) persisted with BCrypt-hashed passwords and authenticated via HMAC-SHA256 JWT tokens (`24h` default TTL).
2. **Hardened ZIP Ingestion & Multi-Project Batching:** Accepts single (`POST /api/projects/upload`) and batch (`POST /api/projects/bulk-upload`) `.zip` archives up to 50 MB, defending extraction against path-traversal (`Zip Slip`) and archive-expansion (`Zip Bomb`, >5,000 entries or >200 MB uncompressed) attacks while filtering 9 build/dependency directories and scanning 19 source extensions.
3. **Managed Asynchronous Worker Queue:** `AnalysisQueueManager` schedules every scan through a configurable `ThreadPoolTaskExecutor` (`corePoolSize = 2`, `maxPoolSize = 6`, `queueCapacity = 200`), maintaining live queue position, percentage progress (`0%` to `100%`), cancellation hooks, and smart retry logic (retrying failed email delivery alone if scan results already succeeded).
4. **18-Rule CWE-Mapped Static Scanner & Scoring Engine:** `CodeAnalyzerService` applies 18 deterministic regex and structural checks across five issue categories (`Security`, `Reliability`, `Performance`, `Standards Compliance`, `Code Quality`), computes seven bounded scores (0–100 scale), calculates technical debt in minutes, and evaluates configurable database `QualityGateConfig` criteria.
5. **Secret-Redacted Gemini AI & Rule-Based Fallback:** `AiSuggestionService` strips five classes of secrets prior to calling Google's `gemini-1.5-flash` endpoint and falls back automatically to deterministic contextual guidance when offline or unconfigured.
6. **Executive PDF & Tracked Email Reporting:** `PdfReportService` renders structured A4 PDF audit reports via OpenPDF 1.3.30 saved under `reports/`, while `EmailService` dispatches HTML summaries with PDF attachments and records `SENT`/`FAILED` state in `email_deliveries`.
7. **Interactive Triage, Team Collaboration, & CI/CD Bridges:** Developers filter findings, transition issue statuses (`OPEN` -> `IN_PROGRESS` -> `RESOLVED`/`IGNORED`), assign issues to team members, post threaded comments, track JVM system health (`ADMIN`/`PROJECT_MANAGER`), and copy or trigger GitHub Actions and Jenkinsfile pipeline webhooks via `/api/cicd/*`.

---

## IX. System Architecture

CodePulse implements a modular four-tier web architecture comprising a Presentation Tier (React SPA), an API & Security Gateway Tier (Spring MVC + Spring Security JWT Filter Chain), an Application Service & Asynchronous Worker Tier, and a Persistence & External Integration Tier. Figure 1 illustrates the verified runtime architecture and exact inter-module communication paths observed in the codebase.

![Figure 1: CodePulse Multi-Tier System Architecture](../docs/tools/diagrams/fig1_system_architecture.png)

*Figure 1: CodePulse Multi-Tier System Architecture showing verified Spring Boot 3.2.4 controllers, asynchronous `AnalysisQueueManager` worker pool, 18-rule `CodeAnalyzerService`, React 18.2 client views, 12 relational tables, and external Gemini/SMTP/CI integrations.*

At the client boundary, the React SPA communicates exclusively over JSON and multipart `FormData` HTTP calls via an Axios client (`frontend/src/services/api.js`) configured with a request interceptor that injects `Authorization: Bearer <token>` and a response interceptor that clears local session state upon HTTP `401 Unauthorized` responses. On the server side, incoming requests pass through `JwtAuthenticationFilter` (`OncePerRequestFilter`) before reaching `SecurityFilterChain`, which enforces stateless session management (`SessionCreationPolicy.STATELESS`), permits public authentication, CI/CD webhooks, H2 console, and report download endpoints as configured, restricts `/api/admin/**` to `ADMIN` and `PROJECT_MANAGER` roles, and requires authentication across all remaining endpoints.

Within the service tier, `ProjectController` persists metadata and raw ZIP bytes to the local `uploads/` directory (`app.upload.dir`), enqueues a `ReviewJob` entity in `QUEUED` state, and hands execution asynchronously to `AnalysisQueueManager`. Worker threads named `AnalysisWorker-1`, `AnalysisWorker-2`, etc. invoke `CodeAnalyzerService.performFullAnalysis()`, which orchestrates ZIP extraction in temporary OS storage, file-by-file scanning, score computation, AI remediation generation, OpenPDF generation into `reports/`, in-app notification creation, SMTP email dispatch, and finally `FileUtils.deleteQuietly()` cleanup of extracted temporary directories.

---

## X. Technologies and Tools Used

All frameworks, libraries, and runtime versions documented in this section are verified directly from `backend/pom.xml`, `backend/src/main/resources/application.yml`, `frontend/package.json`, and repository batch scripts.

### A. Backend Technology Stack

| Component / Artifact | Exact Version (Verified) | Role in CodePulse | Verification Notes |
| :--- | :--- | :--- | :--- |
| **Java / JDK** | Java 17 (`java.version: 17`) | Core backend runtime and compilation target | Tested with `mvn.cmd` and `jshell` |
| **Spring Boot Starter Parent** | `3.2.4` | Auto-configuration, embedded Tomcat, DI container | `backend/pom.xml` line 8 |
| **Spring Web & Validation** | Managed (`3.2.4`) | REST controllers, `@Valid` DTO validation, `RestTemplate` | `spring-boot-starter-web`, `validation` |
| **Spring Security + JJWT** | Managed + `jjwt 0.11.5` | BCrypt hashing, `OncePerRequestFilter`, HS256 JWT tokens | `JwtTokenProvider.java` uses `HS256` |
| **Spring Data JPA / Hibernate** | Managed (`3.2.4`) | ORM entities, derived repository queries, DDL `update` | 12 domain entities mapped to SQL |
| **H2 Database** | Managed (Runtime) | Default in-memory store (`jdbc:h2:mem:codepulsedb`) | Active in `default` Spring profile |
| **MySQL Connector/J** | Managed (Runtime) | Production MySQL JDBC driver (`mysql` Spring profile) | Paired with `schema_mysql.sql` |
| **OpenPDF** | `com.github.librepdf:openpdf:1.3.30` | Programmatic A4 PDF audit report generation | Replaces iText with LGPL/MPL fork |
| **JavaMail (`spring-boot-starter-mail`)** | Managed (`3.2.4`) | Multipart MIME email delivery with PDF attachments | Graceful log fallback if unconfigured |
| **Apache Commons IO** | `2.15.1` | File line reading (`FileUtils.readLines`) & temp cleanup | Used in `CodeAnalyzerService.java` |
| **JavaParser (`javaparser-core`)** | `3.25.8` | Declared in `pom.xml` for Java AST parsing | **Finding:** Imported/present in POM, not invoked by `analyzeSingleFile` |

*Table II: Verified Backend Dependencies and Runtime Architecture (`backend/pom.xml`).*

### B. Frontend Technology Stack

| Package / Tool | Exact Version (`package.json`) | Purpose in Frontend SPA |
| :--- | :--- | :--- |
| **React & React DOM** | `^18.2.0` | Component UI rendering and hook-based state management |
| **React Router DOM** | `^6.22.3` | Role-guarded client routing across 15 application pages |
| **Material UI (`@mui/material`)** | `^5.15.14` | Enterprise UI components, tables, cards, chips, modals (`^11.11.x` Emotion) |
| **Axios** | `^1.6.8` | HTTP client with JWT request header and 401 logout interceptors |
| **Recharts** | `^2.12.2` | Trend charts, severity distribution charts, and quality radar/bar analytics |
| **Lucide React** | `^0.358.0` | Vector iconography across sidebars, queue badges, and report cards |
| **Vite** | `^5.1.6` (Built with `v5.4.21`) | Development server (`:5173`) and Rollup production bundler |

*Table III: Verified Frontend Dependencies (`frontend/package.json`).*

### C. Runtime Configuration, Profiles, and Deployment Launch Matrix

CodePulse externalizes operational parameters via `backend/src/main/resources/application.yml`, `application-mysql.yml`, and root `.env.example`, enabling identical binaries to operate in ephemeral developer mode (`default` H2 profile) or persistent server mode (`mysql` profile). Table IV summarizes the verified configuration contract.

| Configuration Property / Env Key | Default (`application.yml` / `.env.example`) | Operational Role & Verification Notes |
| :--- | :--- | :--- |
| `SERVER_PORT` / `server.port` | `8085` | Embedded Tomcat API listener port |
| `SPRING_PROFILES_ACTIVE` | `default` (`h2:mem:codepulsedb`) | Selects H2 in-memory DDL `update` or `mysql` (`jdbc:mysql://localhost:3306/codepulse_db`) |
| `JWT_SECRET` / `app.jwt.expiration-ms` | `86400000` (24 hours) | HMAC-SHA256 signing key and token expiry duration |
| `app.worker.count` | `2` (`max = count + 4 = 6`) | Core worker threads (`AnalysisWorker-`) managed by `AnalysisQueueManager` |
| `spring.servlet.multipart.max-file-size` | `50MB` (`max-request-size: 50MB`) | HTTP upload bound enforced prior to `ProjectController` |
| `app.upload.dir` | `uploads` | Local directory storing submitted `.zip` source archives |
| `GEMINI_API_KEY` / `app.gemini.api-key` | Optional (`demo-key` fallback) | Triggers Gemini 1.5 Flash inference; absent/invalid falls back to offline rules |
| `MAIL_HOST` / `MAIL_PORT` / `MAIL_*` | Optional SMTP (`smtp.gmail.com:587`) | Enables HTML email dispatch with OpenPDF attachments; logs when omitted |
| `VITE_API_BASE_URL` | `http://localhost:8085/api` | Axios base URL consumed by `frontend/src/services/api.js` |

*Table IV: Verified Environment & Profile Configuration Matrix (`application.yml`, `application-mysql.yml`, `.env.example`).*

Standard local execution uses two Windows batch wrappers at repository root: `run-backend.cmd` invokes `mvn.cmd spring-boot:run` inside `backend/`, and `run-frontend.cmd` invokes `npm.cmd run dev` inside `frontend/` (serving the SPA on `http://localhost:5173`).

---

## XI. Methodology

The development and evaluation methodology applied to CodePulse follows an engineering-driven static analysis pipeline structured across five operational stages:

1. **Workspace Inspection and Artifact Verification:** Rather than assuming architectural compliance from documentation, every controller, service, entity, security filter, and React view was mapped directly against source code. Discrepancies between documentation (`README.md`) and runtime code (`DataSeeder.java`, `ReportController.java`, `CodeAnalyzerService.java`) were flagged explicitly.
2. **Stage-Wise Ingestion & Static Inspection Model:** Archives traverse strict validation -> sandboxed extraction -> extension & directory pruning -> single-pass line scanning -> severity weighting -> gate comparison -> post-processing. Instead of requiring target projects to compile cleanly with external Maven/Gradle/npm toolchains inside the analyzer container, CodePulse inspects raw source text directly. This design guarantees universal execution speed across incomplete capstone archives or polyglot repositories.
3. **Bounded Penalty Scoring & Gate Evaluation:** Raw finding counts by severity (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) are converted via deterministic linear deduction formulas bounded by hard floor constants (`25` to `45`) onto a standardized `[0, 100]` scale, enabling immediate comparison across projects of varying size while enforcing minimum pass criteria (`maxCriticalIssues`, `maxHighIssues`, `minOverallScore`, `minSecurityScore`).
4. **Sanitized Generative Augmentation:** Before any finding snippet leaves the JVM toward Gemini 1.5 Flash, five regular-expression redaction passes neutralize hardcoded credentials, AWS access keys, GitHub PATs, and Bearer headers, preserving confidentiality while providing human-readable fix code when connectivity and API quota permit.
5. **Empirical Validation:** System behavior is evaluated through three orthogonal checks: (a) automated JUnit 5 unit tests via `mvn.cmd test`, (b) production Vite bundling via `npm.cmd run build`, and (c) direct execution of `CodeAnalyzerService.analyzeSingleFile()` against the bundled `sample-projects/vulnerable-ecommerce` Java codebase to inspect true positives, false positives, and false negatives at the line level.

---

## XII. Detailed System Design

Detailed design governs how actors interact with system boundaries, how data transforms across storage domains, and how HTTP routes enforce authorization.

### A. Role-Based Use-Case Design

CodePulse partitions functionality across three human roles and one external system actor, as modeled in Figure 2. **Developers** (`UC1`–`UC6`) register or sign in, upload single or bulk ZIP projects, monitor asynchronous worker queue progress (including cancel and retry), inspect CWE-mapped findings with comments and status transitions, invoke secret-redacted AI remediation (`POST /api/analysis/ai/ask/{issueId}`), and download PDF audit reports. **Project Managers** inspect findings and PDF reports alongside configuring enterprise Quality Gate thresholds (`UC7`, `/api/quality-gates`) and accessing administrative health oversight (`UC8`, `/api/admin/**`). **Administrators** additionally manage system user accounts (`GET/DELETE /api/admin/users`) and inspect audit logs (`GET /api/admin/audit-logs`). External **GitHub Actions / Jenkins CI** runners interact via unauthenticated CI/CD trigger endpoints (`UC9`, `/api/cicd/**`) mapped by `projectId` or project name.

![Figure 2: CodePulse Role-Based Use-Case Diagram](../docs/tools/diagrams/fig2_use_case.png)

*Figure 2: CodePulse Role-Based Use-Case Diagram depicting verified interactions across Developer, Project Manager, Administrator, and External CI/CD actors.*

### B. Level-1 Data Flow Design

Figure 3 traces end-to-end data movement across six core processes (`1.0`–`6.0`), three persistent stores (`D1`–`D3`), and two external sinks (`Google Gemini API` and `SMTP Mail Server`). Source ZIP uploads and CI webhooks enter `1.0 Ingest & Validate`, persisting raw archives to `uploads/` and queue state to `review_jobs` (`D1`). Process `2.0 Extract & Filter` validates canonical paths and uncompressed byte budgets before streaming eligible source files to `3.0 Static Rule Scan`. Issues and computed sub-scores persist into `issues` and `analysis` (`D2`). Process `5.0 Redact & AI Guide` strips credentials before transmitting prompts to Gemini 1.5 Flash, feeding guidance into `6.0 Report & Dispatch`, which stores OpenPDF files under `reports/`, creates user notifications (`D3`), and attaches PDFs to SMTP messages.

![Figure 3: CodePulse Level-1 Data Flow Diagram](../docs/tools/diagrams/fig3_data_flow.png)

*Figure 3: CodePulse Level-1 Data Flow Diagram illustrating transformations from ZIP ingestion through static CWE scanning, secret redaction, PDF synthesis, and SMTP delivery.*

### C. Verified REST API Endpoint Catalog

CodePulse exposes **44 verified REST endpoints** grouped across 8 Spring `@RestController` classes:

| Controller Class & Base Path | Verified HTTP Endpoints | Access Control (`SecurityConfig`) |
| :--- | :--- | :--- |
| **`AuthController`** (`/api/auth`) | `POST /register`, `POST /login`, `GET /profile` | `/register`, `/login` permitted; `/profile` authenticated |
| **`ProjectController`** (`/api/projects`) | `POST /upload`, `POST /bulk-upload`, `GET /`, `GET /{id}`, `DELETE /{id}` | Authenticated (`@AuthenticationPrincipal User`) |
| **`AnalysisController`** (`/api/analysis`) | `POST /analyze/{projectId}`, `GET /{id}`, `GET /project/{projectId}`, `GET /issues/{analysisId}`, `PUT /issues/{id}/status`, `PUT /issues/{id}/assign`, `GET/POST /issues/{id}/comments`, `POST /ai/ask/{issueId}`, `GET /security`, `GET /analytics`, `GET /dashboard`, `GET /queue`, `GET /queue/job/{jobId}`, `POST /queue/cancel/{id}`, `POST /queue/retry/{id}`, `GET /queue/report/download/{id}`, `GET /queue/reports` | Authenticated (`JWT Bearer` required) |
| **`AdminController`** (`/api/admin`) | `GET /workers`, `GET /users`, `DELETE /users/{id}`, `GET /statistics`, `GET /audit-logs`, `GET /system-health` | Restricted: `hasAnyRole("ADMIN", "PROJECT_MANAGER")` |
| **`QualityGateController`** (`/api/quality-gates`) | `GET /`, `POST /`, `PUT /{id}/default` | Authenticated (`GET`, `POST`, `PUT`) |
| **`CiCdController`** (`/api/cicd`) | `POST /webhook/{projectId}`, `POST /scan-trigger`, `GET /templates/github-actions`, `GET /templates/jenkinsfile` | Publicly permitted (`/api/cicd/**`) for CI runners |
| **`NotificationController`** (`/api/notifications`) | `GET /`, `GET /unread-count`, `PUT /{id}/read`, `PUT /read-all` | Authenticated (user-scoped queries) |
| **`ReportController`** (`/api/reports`) | `GET /download/{projectId}` | **Note:** Permitted in `SecurityConfig`, yet calls `user.getRole()` internally |

*Table V: Complete Verified Backend REST Endpoint Inventory across Eight Controllers.*

---

## XIII. Module Description

CodePulse is organized cleanly into domain-coherent backend packages (`com.codepulse.*`) and modular React frontend views (`frontend/src/pages/*`).

### A. Backend Modules

1. **Security & Identity Module (config/, AuthService, UserService, AuditService):** `SecurityConfig` configures BCrypt password encoding (`BCryptPasswordEncoder`), permissive wildcard CORS (`setAllowedOriginPatterns(List.of("*"))`), H2 console frame options, and stateless JWT validation via `JwtAuthenticationFilter`. `JwtTokenProvider` signs tokens using `SignatureAlgorithm.HS256` encoding `email` as subject alongside custom `role` and `userId` claims. `AuditService` appends structured operational entries (`USER_LOGIN`, `USER_REGISTER`, `PROJECT_UPLOAD`, `BULK_UPLOAD`, `ANALYSIS_COMPLETED`, etc.) to `audit_logs`.
2. **Project Ingestion & Seeding Module (ProjectController, DataSeeder):** Handles multipart `.zip` file verification, saves archives to disk under `app.upload.dir`, captures metadata (`projectName`, `language`, optional `gitUrl`/`branch`/`commitHash`), and supports multi-file bulk uploads via `POST /api/projects/bulk-upload`. On startup, `DataSeeder` (`CommandLineRunner`) populates default threshold rule `"Standard Enterprise Gate"`, three demo accounts (`admin@codepulse.io`, `pm@codepulse.io`, `dev@codepulse.io`), and two pre-scored demonstration projects (`Spring Boot Microservice Core` passing at score 92; `React Analytics Dashboard` failing at score 68).
3. **Asynchronous Queue Module (AnalysisQueueManager):** Wraps a dedicated Spring `ThreadPoolTaskExecutor` (`AnalysisWorker-` prefix, `corePoolSize = app.worker.count` defaulting to `2`, `maxPoolSize = workerCount + 4`, `queueCapacity = 200`), tracks running jobs in a thread-safe `ConcurrentHashMap<Long, CompletableFuture<Void>>`, computes sequential queue positions, supports mid-scan job cancellation, and provides intelligent `retryJob(jobId)` recovery: when an underlying scan already produced an `Analysis` record and only `EmailDelivery` failed, retry re-runs email dispatch without redundantly re-scanning source code.
4. **Static Analysis & Scoring Engine (CodeAnalyzerService):** Forms the analytical kernel (845 lines). Extracts ZIP entries safely, excludes irrelevant folders (`node_modules`, `.git`, `target`, `build`, `dist`, `.idea`, `.vscode`, `bin`, `obj`), filters 19 supported extensions (`.java`, `.js`, `.jsx`, `.ts`, `.tsx`, `.py`, `.cpp`, `.c`, `.h`, `.cs`, `.go`, `.rb`, `.php`, `.sql`, `.html`, `.css`, `.xml`, `.json`, `.yml`), executes 18 static rules inside `analyzeSingleFile()`, computes 7 metrics + technical debt, evaluates quality gates, and orchestrates AI, PDF, notifications, and email.
5. **AI Remediation Engine (AiSuggestionService):** Sanitizes code snippets via five regular expressions and queries Google Gemini 1.5 Flash (`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`) via `RestTemplate` both for report-wide recommendations (`generateSuggestions()`) and interactive single-issue Q&A (`askAiAboutFinding()`). Whenever `app.gemini.api-key` is blank, invalid, or `"demo-key"`, rule-based guidance responds instantaneously.
6. **Reporting & Notification Modules (PdfReportService, EmailService, NotificationController, ReportController):** `PdfReportService` constructs multi-section OpenPDF A4 documents featuring an indigo header bar, a green/red Quality Gate verdict banner, an 8-field project metadata grid, a 6-column score table, CWE-tagged findings tables with solution guidance, AI suggestions, and a 5-point remediation checklist. `EmailService` sends styled HTML emails with attached PDFs via `JavaMailSender`, includes an explicit testing hook throwing simulated delivery failure when a recipient email contains `"fail"` or `"retry"`, and degrades to console logging when SMTP credentials are omitted.
7. **CI/CD Automation Bridge (CiCdController):** Accepts GitHub/GitLab/Jenkins JSON webhook payloads (`POST /api/cicd/webhook/{projectId}`) and direct project-name scan triggers (`POST /api/cicd/scan-trigger`), returning HTTP `200 OK` or `406 Not Acceptable` status semantics based on quality gate outcome, alongside downloadable ready-to-paste `github-actions` YAML and `Jenkinsfile` Groovy pipeline templates.

### B. Frontend Modules (`frontend/src/`)

Built around React Router v6 and Material UI dark/light styling (`App.jsx` & `AuthContext.jsx`), the client organizes workflows across 15 route-mapped views:
- **Public & Authentication Views:** `LandingPage`, `Login` (featuring pre-filled demo credential buttons matching `DataSeeder`'s `.io` domain), and `Register`.
- **Developer Workspace Views:** `DeveloperDashboard` (overview KPIs, issue charts, recent projects), `ProjectUpload` (drag-and-drop single & bulk archive uploader), `Projects` (searchable repository catalog), `ReviewQueue` (live polling job monitor with cancel/retry controls), `AnalysisReport` (granular code-snippet inspector, status/assignee triage, threaded comments, interactive "Ask AI" drawer, PDF download), `SecurityAnalysis` (CWE-filtered vulnerability view), `QualityAnalytics` (Recharts multi-metric comparison), `MyReports` (PDF history and email retry controls), `NotificationsPage` (alert feed with mark-all-read), `CicdIntegration` (copyable workflow generator), and `SettingsAndAudit` (quality gate threshold editor & account settings).
- **Oversight & Governance Views:** `AdminDashboard` (auto-polling every 3s for JVM memory telemetry, active `AnalysisWorker-*` thread state, global job queue, and user management) and `TeamManagement` (role roster table).

---

## XIV. Implementation Details

This section examines critical implementation mechanisms directly observed in the Java backend and React frontend source files.

### A. Archive Hardening: Zip Slip and Zip Bomb Prevention

Before static analysis begins, `CodeAnalyzerService.extractSourceFiles()` enforces dual containment checks during `ZipInputStream` iteration (`CodeAnalyzerService.java:763–800`):
1. **Entry Count Cap (`MAX_ZIP_ENTRIES = 5000`):** Halts extraction immediately if cumulative ZIP headers exceed 5,000 entries, thwarting inode-exhaustion payloads.
2. **Uncompressed Byte Cap (MAX_UNCOMPRESSED_SIZE_BYTES = 200 MB):** Streams entry bytes through a 1,024-byte buffer while summing decoded volume (`209,715,200` bytes ceiling) and throwing an `IOException` once cumulative extraction surpasses 200 MB.
3. **Canonical Path Traversal Guard (newFile):** Computes `destinationDir.getCanonicalPath()` and `destFile.getCanonicalPath()`, verifying `destFilePath.startsWith(destDirPath + File.separator)` to defeat `../../` Zip Slip escapes prior to touching disk:

```java
// Verified Zip Slip defense from CodeAnalyzerService.java
String destDirPath = destinationDir.getCanonicalPath();
String destFilePath = destFile.getCanonicalPath();
if (!destFilePath.startsWith(destDirPath + File.separator)) {
    throw new IOException("Entry is outside of the target dir: " + zipEntry.getName());
}
```

### B. Complete 18-Rule Static Analysis Matrix

Inside `analyzeSingleFile()`, CodePulse inspects each source file both globally (file length and peak brace depth) and sequentially line by line. Although `javaparser-core:3.25.8` is declared in `backend/pom.xml`, inspection confirms `analyzeSingleFile()` relies strictly on `java.util.regex.Pattern`, brace counting, and string heuristics so that all 19 file extensions pass through a single unified loop without compiler parse failures.

| # | Issue Type (`Issue.issueType`) | Severity | Category | CWE ID | Detection Mechanism (`CodeAnalyzerService.java:497–758`) |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | God Class Anti-Pattern | `CRITICAL` | Code Quality | `CWE-1060` | File exceeds 300 total lines (`totalFileLines > 300`) |
| 2 | Hardcoded Secret / Password | `CRITICAL` | Security | `CWE-798` | Regex for `password\|passwd\|secret\|api_?key\|aws_?key\|token\|private_key\|client_secret\|access_key` assignments or `AKIA[0-9A-Z]{16}` |
| 3 | SQL Injection Vulnerability | `CRITICAL` | Security | `CWE-89` | Regex matching SQL verbs (`SELECT\|INSERT\|UPDATE\|DELETE\|FROM\|WHERE`) combined with `+`, `concat(`, `.format(`, or `f'` |
| 4 | Cross-Site Scripting (XSS) Risk | `HIGH` | Security | `CWE-79` | Regex matching JS/DOM sinks: `dangerouslySetInnerHTML`, `innerHTML=`, `document.write(`, `$(...).html(` |
| 5 | Weak Cryptographic Algorithm | `HIGH` | Security | `CWE-327` | Regex matching `MessageDigest.getInstance("MD5"\|"SHA-1"\|"SHA1")` or `Cipher.getInstance("DES"\|"AES/ECB")` |
| 6 | Insecure Deserialization | `CRITICAL` | Security | `CWE-502` | Regex matching `.readObject(`, `XMLDecoder`, `yaml.load(`, or `pickle.loads(` |
| 7 | Permissive Security / CORS Config | `MEDIUM` | Security | `CWE-942` | Regex matching `Access-Control-Allow-Origin.*\*`, `setAllowedOrigins(*`, or `csrf().disable()` |
| 8 | Empty Catch Block | `HIGH` | Reliability | `CWE-390` | Line `trimmed.startsWith("catch")` paired with `{}` or next trimmed line equal to `}` |
| 9 | Potential Null Pointer Dereference | `MEDIUM` | Reliability | `CWE-476` | Matches `<var>.equals("...")` absent `Objects.equals` |
| 10 | Resource Leak Danger | `CRITICAL` | Reliability | `CWE-772` | Direct instantiation of `FileInputStream`, `FileOutputStream`, `FileReader`, or `FileWriter` outside `try (` |
| 11 | Console Logging in Production | `LOW` | Performance | `CWE-532` | `System.out.println(`, `console.log(`, or Python `print(` in `.py` files |
| 12 | String Concatenation in Loop | `MEDIUM` | Performance | `CWE-400` | `currentNesting > 0` combined with `+=` involving string literals or `str` |
| 13 | Wildcard Import Detected | `LOW` | Standards Compliance | `CWE-1078` | Line starts with `import ` and ends with `.*;` |
| 14 | Poor Naming Convention | `LOW` | Standards Compliance | `CWE-1093` | Primitive/JS variable named `foo`, `bar`, `temp`, `dummy`, or single character excluding `i`, `j` |
| 15 | Dead Code / Unused Variable | `LOW` | Code Quality | `CWE-1164` | Declared variable name appears only once across `lines` (`occurrences == 1`) |
| 16 | High Expression Complexity | `MEDIUM` | Code Quality | `CWE-1075` | Count of `&` and `\|` characters on trimmed line strictly exceeds 4 |
| 17 | Long Method Anti-Pattern | `HIGH` | Code Quality | `CWE-1060` | Brace-delimited method exceeds 40 lines (`methodLineCount > 40`) |
| 18 | Magic Number / Deep Nesting (split check) | `MEDIUM` / `HIGH` | Standards / Code Quality | `CWE-1093` / `CWE-1075` | Numeric literal `>= 200` (`([2-9]\d{2,}\|[1-9]\d{3,})`) outside comments/`serialVersionUID`; `maxNestingLevel > 4` across file |

*Table VI: Complete Inventory of Implemented Static Analysis Detection Rules, Severities, and CWE Mappings.* *(Note: Magic Number Detection [#18a] and Deep Nesting Anti-Pattern [#18b] constitute two distinct rules in the 18-rule loop alongside line-length God Class [#1] and the 15 remaining line/block rules.)*

### C. Privacy-Preserving AI Secret Redaction

Prior to constructing prompts for Gemini 1.5 Flash, `AiSuggestionService.redactSecrets(String code)` neutralizes sensitive literals using five sequential regex replacements:
1. OpenAI-style keys: `sk-[a-zA-Z0-9]{20,}` -> `sk-***REDACTED***`
2. Generic key-value credentials: `(?i)(password|passwd|secret|api_?key|token|private_key)\s*[:=]\s*["'][^"']+["']` -> `$1="***REDACTED***"`
3. HTTP Bearer headers: `(?i)Bearer\s+[a-zA-Z0-9._-]+` -> `Bearer ***REDACTED***`
4. Amazon Web Services Access Key IDs: `AKIA[0-9A-Z]{16}` -> `AKIA***REDACTED***`
5. GitHub Personal Access Tokens: `(ghp_|github_pat_)[a-zA-Z0-9_]+` -> `$1***REDACTED***`

This sanitization boundary directly addresses organizational confidentiality risks identified in secret-leakage literature [9] when integrating external cloud inference APIs [10].

### D. Stateless JWT & Worker Execution Pool

`JwtTokenProvider` constructs HMAC-SHA256 tokens (`SignatureAlgorithm.HS256`) using a configurable 24-hour expiration (`app.jwt.expiration-ms: 86400000`) and stores `role` and `userId` claims alongside the subject email. Simultaneously, `AnalysisQueueManager` instantiates a `ThreadPoolTaskExecutor` configured with `AnalysisWorker-` thread names, `corePoolSize = app.worker.count` (default `2`), `maxPoolSize = workerCount + 4` (`6`), and `queueCapacity = 200`. Every queued `ReviewJob` transitions cleanly across persistent `JobStatus` states (`QUEUED` -> `SCANNING` -> `AI_ANALYSIS_IN_PROGRESS` -> `GENERATING_REPORT` -> `COMPLETED` / `FAILED`) so the React frontend can poll status updates reliably across concurrent uploads.

### E. Smart Retry Recovery, Report Synthesis, and SPA Request Interception

Three additional implementation mechanisms link backend resilience directly to client UX:

1. **Idempotent Email-Only Retry Recovery (`AnalysisQueueManager.retryJob`):** Rather than unconditionally re-scanning source archives upon failure, `retryJob()` inspects persisted `Analysis` and `EmailDelivery` states. If static analysis already finished and only SMTP dispatch failed (`EmailDelivery.EmailStatus.FAILED`), the worker retries solely `CodeAnalyzerService.triggerEmailDelivery()` and transitions the job to `COMPLETED`.
2. **Programmatic A4 PDF Construction (`PdfReportService`):** Using OpenPDF 1.3.30 (`PageSize.A4`), the service stamps an indigo title banner, renders an emerald or crimson Quality Gate verdict card, lays out an 8-cell project metadata table, summarizes all scores in a 6-column numeric grid, iterates every `Issue` with severity chip, CWE reference, code snippet, and remediation advice, appends AI guidance items, and closes with a 5-point hardening checklist.
3. **Stateless Frontend Token Attachment (`frontend/src/services/api.js`):** An Axios instance configured against `VITE_API_BASE_URL` automatically injects `Authorization: Bearer <token>` on outgoing requests and clears `localStorage` session tokens upon HTTP `401 Unauthorized` responses so stale browser sessions terminate cleanly.

---

## XV. Database Design

CodePulse utilizes Spring Data JPA paired cleanly with a verified MySQL 8 DDL script (`backend/src/main/resources/schema_mysql.sql`) alongside H2 in-memory DDL auto-generation (`ddl-auto: update`) during default execution. Figure 5 illustrates the full relational schema spanning all **12 verified tables**.

![Figure 5: CodePulse Relational Database Schema Diagram](../docs/tools/diagrams/fig5_er_diagram.png)

*Figure 5: Entity-Relationship Diagram of CodePulse's 12 verified SQL tables illustrating cardinality constraints (`1:1`, `1:N`) and `ON DELETE CASCADE` / `ON DELETE SET NULL` referential rules.*

Table VII details the complete relational structure, foreign keys, cascade policies, and explicit performance indexes defined in `schema_mysql.sql`.

| Table Name | Primary Key | Key Columns & Unique Constraints | Foreign Keys & Referential Integrity | Named Indexes (`schema_mysql.sql`) |
| :--- | :--- | :--- | :--- | :--- |
| `users` | `id` (`BIGINT`) | `name`, `email` (`UNIQUE`), `password` (BCrypt), `role`, `created_at` | Root entity | `idx_users_email` |
| `quality_gate_configs` | `id` (`BIGINT`) | `name` (`UNIQUE`), `max_critical_issues`, `max_high_issues`, `min_overall_score`, `min_security_score`, `min_maintainability_score`, `max_tech_debt_hours`, `is_default` | Standalone configuration catalog | — |
| `projects` | `id` (`BIGINT`) | `project_name`, `language`, `status`, `quality_gate_status`, `file_path`, `file_size`, `version`, `git_url`, `branch`, `commit_hash` | `user_id -> users(id)` (`ON DELETE CASCADE`) | `idx_projects_user` |
| `review_jobs` | `id` (`BIGINT`) | `job_id` (`UUID`), `status`, `queue_position`, `progress_percentage`, `started_at`, `completed_at`, `error_message` | `project_id -> projects(id)` (`CASCADE`), `developer_id -> users(id)` (`CASCADE`) | `idx_review_jobs_status`, `idx_review_jobs_dev` |
| `analysis` | `id` (`BIGINT`) | `overall_score`, `security`, `maintainability`, `readability`, `performance`, `complexity`, `reliability`, `technical_debt_minutes`, `quality_gate_passed`, `lines_of_code` | `project_id -> projects(id)` (`UNIQUE`, `ON DELETE CASCADE`) | — |
| `issues` | `id` (`BIGINT`) | `issue_type`, `severity`, `status`, `file_name`, `line_number`, `cwe_id`, `rule_category`, `code_snippet`, `solution` | `analysis_id -> analysis(id)` (`CASCADE`), `assigned_to_id -> users(id)` (`SET NULL`) | `idx_issues_analysis`, `idx_issues_severity` |
| `issue_comments` | `id` (`BIGINT`) | `comment` (`TEXT`), `created_at` | `issue_id -> issues(id)` (`CASCADE`), `user_id -> users(id)` (`CASCADE`) | — |
| `code_review_reports` | `id` (`BIGINT`) | `overall_quality_score`, `security_score`, `maintainability_score`, `performance_score`, `total/critical/high/medium/low_issues`, `pdf_path` | `review_job_id -> review_jobs(id)` (`UNIQUE`, `ON DELETE CASCADE`) | — |
| `email_deliveries` | `id` (`BIGINT`) | `developer_email`, `email_status`, `sent_at`, `failure_reason`, `retry_count` | `review_job_id -> review_jobs(id)` (`UNIQUE`, `ON DELETE CASCADE`) | — |
| `reports` | `id` (`BIGINT`) | `report_path`, `generated_date` (legacy binary/file reference entity) | `project_id -> projects(id)` (`UNIQUE`, `ON DELETE CASCADE`) | — |
| `notifications` | `id` (`BIGINT`) | `message`, `type`, `project_id`, `quality_score`, `is_read`, `critical_count`, `high_count` | `user_id -> users(id)` (`ON DELETE CASCADE`) | — |
| `audit_logs` | `id` (`BIGINT`) | `action`, `details` (`TEXT`), `ip_address`, `timestamp` | `user_id -> users(id)` (`ON DELETE SET NULL`) | `idx_audit_logs_timestamp` |

*Table VII: Verified Relational Schema Inventory Across All 12 Database Tables (`schema_mysql.sql`).*

---

## XVI. Algorithm and Workflow Explanation

Figure 4 maps the sequential execution workflow performed by each `AnalysisWorker-*` thread when processing a queued `ReviewJob`. Cancellation checks execute between extraction, file scanning, AI inference, and email delivery to ensure aborted jobs release temporary directories cleanly via `cleanupTempFiles()`.

![Figure 4: CodePulse End-to-End Execution Workflow](../docs/tools/diagrams/fig4_workflow.png)

*Figure 4: End-to-End Asynchronous Analysis Workflow showing `ReviewJob` progress milestones (0% to 100%), cancellation checkpoints, quality scoring, AI fallback branching, OpenPDF creation, and SMTP tracking.*

### A. Quantitative Scoring & Technical Debt Mathematical Formulation

Let `C`, `H`, `M`, and `L` denote the total counts of detected `CRITICAL`, `HIGH`, `MEDIUM`, and `LOW` issues respectively across all scanned files of a project. From `CodeAnalyzerService.java:238–245`, CodePulse computes seven bounded sub-scores on `[0, 100]` and total remediation effort (`TD`, in minutes) strictly via equations (1)–(8):

```text
(1)  OverallScore          = max(30, 100 - (15*C + 8*H + 3*M + 1*L))
(2)  SecurityScore         = max(25, 100 - (20*C + 10*H))
(3)  MaintainabilityScore  = max(35, 100 - (10*H + 5*M))
(4)  ReadabilityScore      = max(40, 100 - (4*M + 2*L))
(5)  PerformanceScore      = max(45, 100 - (10*C + 5*H + 2*M))
(6)  ComplexityScore       = max(30, 100 - (8*H + 4*M))
(7)  ReliabilityScore      = max(30, 100 - (15*C + 8*H + 4*M))
(8)  TechnicalDebtMinutes  = 240*C + 120*H + 45*M + 15*L
```

Notice three structural properties of this deterministic scoring system:
- **Floor Saturation:** Floor constants (`30`, `25`, `35`, `40`, `45`, `30`, `30`) prevent negative or degenerate zero scores on severely flawed legacy codebases, preserving visual bar legibility in dashboard analytics.
- **Category-Agnostic Severity Weighting:** Each formula aggregates raw severity counts (`C`, `H`, `M`, `L`) rather than isolating findings solely by `ruleCategory`. Consequently, a `CRITICAL` God Class defect (`CWE-1060`) penalizes `SecurityScore` (`-20`) identically to a `CRITICAL` SQL Injection (`CWE-89`).
- **Debt Weighting Gradient:** Remediation weights assume `4 hours` per Critical finding, `2 hours` per High finding, `45 minutes` per Medium finding, and `15 minutes` per Low finding.

### B. Quality Gate Decision Algorithm & Code Inspection Finding

Algorithm 1 summarizes `evaluateQualityGate()` (`CodeAnalyzerService.java:470–492`) against the seeded default `"Standard Enterprise Gate"` (`maxCriticalIssues = 0`, `maxHighIssues = 2`, `minOverallScore = 75`, `minSecurityScore = 80`, `minMaintainabilityScore = 75`, `maxTechDebtHours = 8`):

```java
// Exact gate enforcement logic from CodeAnalyzerService.java:470-492
boolean gatePassed = true;
if (criticalCount > gate.getMaxCriticalIssues()) gatePassed = false;
if (highCount     > gate.getMaxHighIssues())     gatePassed = false;
if (overallScore  < gate.getMinOverallScore())   gatePassed = false;
if (securityScore < gate.getMinSecurityScore())  gatePassed = false;
```

Direct source audit reveals an important implementation discrepancy: while `QualityGateConfig` stores six threshold fields (`minMaintainabilityScore` and `maxTechDebtHours` are persisted in SQL and configurable via UI/DTOs), `evaluateQualityGate()` actively enforces only four of them (`criticalCount`, `highCount`, `overallScore`, and `securityScore`). Documenting this exact boundary avoids misleading claims about enforced maintainability or debt caps.

### C. CI/CD Webhook Execution & Pipeline Template Generation

`CiCdController` exposes synchronous automated gatekeeping interfaces for external continuous integration runners without requiring a JWT header (`/api/cicd/**` permitted in `SecurityConfig`). Both `POST /api/cicd/webhook/{projectId}` and `POST /api/cicd/scan-trigger` create a `ReviewJob`, invoke `codeAnalyzerService.performFullAnalysis()` synchronously on the request thread, extract any caller-supplied `commitHash` / `branch` metadata, and map `Analysis.isQualityGatePassed()` directly to HTTP response status semantics: **`200 OK`** allows downstream deployment steps to proceed when the gate passes, whereas **`406 Not Acceptable`** returns structured score/issue telemetry to fail the CI build step deterministically when the gate fails. To minimize pipeline onboarding time, `GET /api/cicd/templates/github-actions` and `GET /api/cicd/templates/jenkinsfile` return ready-to-use declarative pipeline configurations wired to `/api/cicd/scan-trigger`.

---

## XVII. Results and Discussion

To measure CodePulse's real analytical behavior rather than relying on seeded demonstration scores, `CodeAnalyzerService.analyzeSingleFile()` was executed directly via Java 17 `jshell` against the repository's bundled Java benchmark under `sample-projects/vulnerable-ecommerce/src/main/java/com/demo/` (`OrderController.java` [52 lines] and `PaymentService.java` [21 lines], 73 total lines of code). Figure 6 plots all seven resulting dimension scores alongside severity-wise technical debt contribution.

![Figure 6: Empirical Audit Metrics on sample-projects/vulnerable-ecommerce](../docs/tools/diagrams/fig6_empirical_results.png)

*Figure 6: Empirical quality scores and technical debt breakdown obtained by executing `CodeAnalyzerService.analyzeSingleFile()` against `sample-projects/vulnerable-ecommerce` (11 findings, 1,365 minutes debt, Quality Gate FAILED).*

### A. Complete Line-Level Empirical Detection Log

Executing the analyzer produced **11 verified findings** (`4 CRITICAL`, `2 HIGH`, `3 MEDIUM`, `2 LOW`), listed verbatim with precision classification in Table VIII:

| # | Severity | Issue Type | File : Line | CWE | Verification Classification |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `CRITICAL` | Hardcoded Secret / Password | `OrderController.java:11` | `CWE-798` | **True Positive** (`DB_PASS = "SuperSecretProd123!"`) |
| 2 | `CRITICAL` | Hardcoded Secret / Password | `OrderController.java:12` | `CWE-798` | **True Positive** (`STRIPE_API_KEY = "sk_live_..."`) |
| 3 | `MEDIUM` | Magic Number Detected | `OrderController.java:17` | `CWE-1093` | **False Positive** (`"jdbc:mysql://localhost:3306/..."` port inside URL string) |
| 4 | `CRITICAL` | SQL Injection Vulnerability | `OrderController.java:21` | `CWE-89` | **True Positive** (`"SELECT * FROM orders WHERE customer_id = '" + customerId + "'"`) |
| 5 | `LOW` | Console Logging in Production Code | `OrderController.java:25` | `CWE-532` | **True Positive** (`System.out.println(...)`) |
| 6 | `MEDIUM` | Magic Number Detected | `OrderController.java:35` | `CWE-1093` | **True Positive / Context-Bound** (`> 1000` numeric threshold literal) |
| 7 | `LOW` | Dead Code / Unused Variable | `OrderController.java:45` | `CWE-1164` | **True Positive** (unused local variable declaration) |
| 8 | `MEDIUM` | Magic Number Detected | `OrderController.java:45` | `CWE-1093` | **True Positive** (unused numeric literal on same line) |
| 9 | `HIGH` | Deep Nesting Anti-Pattern | `OrderController.java:1` | `CWE-1075` | **True Positive** (method nesting > 4 brace levels) |
| 10 | `HIGH` | Weak Cryptographic Algorithm | `PaymentService.java:11` | `CWE-327` | **True Positive** (`MessageDigest.getInstance("MD5")`) |
| 11 | `CRITICAL` | Insecure Deserialization | `PaymentService.java:19` | `CWE-502` | **True Positive** (`ois.readObject()`) |

*Table VIII: Complete Empirical Findings Produced by `CodeAnalyzerService.analyzeSingleFile()` on `vulnerable-ecommerce`.*

### B. Precision, False Positives, False Negatives, and Baseline Comparison

Applying equations (1)–(8) with `(C=4, H=2, M=3, L=2)` computes exact scores matching `CodeAnalyzerService.java`: `overallScore = 30` (floored), `securityScore = 25` (floored), `maintainabilityScore = 65`, `readabilityScore = 84`, `performanceScore = 45` (floored), `complexityScore = 72`, `reliabilityScore = 30` (floored), and `technicalDebtMinutes = 1,365` (`22h 45m`). Because `C = 4 > 0`, `overallScore = 30 < 75`, and `securityScore = 25 < 80`, the Standard Enterprise Quality Gate deterministically returns **`FAILED`**.

Crucially, line-by-line inspection against the source of `OrderController.java` exposes concrete lexical scanner behaviors predicted by SAST theory [2], [3]:
1. **Observed False Positive (Rule #18a):** Line 17's MySQL JDBC connection string contains `"3306"`, which matches `magicNumberPattern` (`([2-9]\d{2,}|[1-9]\d{3,})`) because the scanner does not strip quoted string literals before matching numbers.
2. **Observed False Negative #1 (Rule #8 — Empty Catch Block):** Line 27 of `OrderController.java` contains `} catch (Exception e) {` with an inline comment inside the block. Because `analyzeSingleFile()` checks `trimmed.startsWith("catch")`, a leading closing brace `}` bypasses the condition, and a comment-only body is not treated as empty.
3. **Observed False Negative #2 (Rule #4 — Reflected Java HTML XSS):** Line 35 returns an unescaped concatenated Java HTML string rather than using a JavaScript DOM sink (`innerHTML`, `dangerouslySetInnerHTML`); consequently `xssPattern` does not trigger on server-side Java string concatenation.

Compared against the pre-seeded demonstration benchmarks created by `DataSeeder.java` (`Spring Boot Microservice Core` with `overall = 92, PASSED`; `React Analytics Dashboard` with `overall = 68, FAILED`), the empirical benchmark confirms CodePulse sharply discriminates vulnerable codebases (`overall = 30, security = 25, FAILED`) while also demonstrating why AST-backed parsing improves boundary precision.

---

## XVIII. Testing and Validation

Verification of CodePulse combined automated backend test execution, frontend production bundle compilation, and repository consistency auditing.

| Verification Check | Command Executed | Scope & Exact Observed Output | Outcome |
| :--- | :--- | :--- | :--- |
| **Backend Unit Test Suite** | `mvn.cmd test` (`e:\CodePulse\backend`) | **4 tests run**, 0 failures, 0 errors, 0 skipped; BUILD SUCCESS in **8.801 s** (`CodeAnalyzerServiceTest`: 3 tests, 0.142 s; `AiSuggestionServiceTest`: 1 test, 0.166 s) | **PASSED** (Narrow Scope) |
| **Frontend Production Build** | `npm.cmd run build` (`e:\CodePulse\frontend`) | Vite **v5.4.21** transformed **3,209 modules** in **12.36 s** (`dist/index.html` 0.89 kB, CSS 1.43 kB, JS 1,106.56 kB); exit code 0 | **PASSED** |
| **Live Analyzer Execution** | Java 17 `jshell` invoking `analyzeSingleFile()` | Scanned `OrderController.java` + `PaymentService.java` (73 LOC); detected **11 findings** (4C, 2H, 3M, 2L), Debt = 1,365m, Gate = FAILED | **VERIFIED** |

*Table IX: Verified Build, Unit Test, and Empirical Execution Summary.*

Inspecting the test suite directly confirms unit coverage is intentionally focused: `CodeAnalyzerServiceTest` verifies (1) Clean Java file scoring (`overall >= 90, PASSED`), (2) Hardcoded Secret & SQL Injection detection (`CRITICAL`, `FAILED`), and (3) Security Gate threshold evaluation; `AiSuggestionServiceTest` verifies API key / AWS / password redaction inside `AiSuggestionService.redactSecrets()`. Conversely, Spring `@WebMvcTest` controller integration tests, database persistence tests, and automated React Vitest/Jest UI tests are not present in the repository.

Furthermore, full-stack cross-validation identified three subtle runtime discrepancies:
- **Seeded Login Domain Mismatch:** `README.md` documents demo credentials using `@codepulse.com` (and `alex@codepulse.com`), whereas `DataSeeder.java` and `Login.jsx` seed and display `admin@codepulse.io`, `pm@codepulse.io`, and `dev@codepulse.io` (`admin123`, `pm123`, `dev123`).
- **UI vs. Backend Upload Extension Filter:** `ProjectUpload.jsx` client validation advertises `.java`, `.js`, `.jsx`, `.ts`, `.tsx`, `.py`, and `.cs` files alongside `.zip`, whereas `ProjectController.java:77` rejects all non-`.zip` uploads at the REST boundary.
- **Unauthenticated Report Download Risk:** `SecurityConfig.java:49` permits `/api/reports/download/**` publicly without requiring authentication, yet `ReportController.java:37–46` dereferences `@AuthenticationPrincipal User user` (`user.getRole()`), risking a `NullPointerException` when accessed unauthenticated.

---

## XIX. Advantages of the Proposed System

Grounded strictly in verified behavior, CodePulse provides five practical engineering advantages:

1. **Zero-Build Polyglot Inspection:** Because `CodeAnalyzerService` operates directly on source text across 19 extensions without invoking project compilers or package managers, incomplete student repositories, mixed Java/React monorepos, and standalone microservices scan reliably in sub-second runtimes.
2. **Defense-in-Depth Archive Handling & Outbound Secret Redaction:** Built-in Zip Slip canonical checks, Zip Bomb resource ceilings, and 5-pattern secret redaction before Gemini inference harden two common vulnerabilities rarely addressed in academic review tools.
3. **Resilient Degradation Without External Cloud Keys:** Both Google Gemini AI remediation and JavaMail SMTP notifications fail gracefully into deterministic local rule-based guidance and structured logger simulation, keeping the full application functional offline.
4. **Full Asynchronous Job Lifecycle & Targeted Recovery:** Separation of upload persistence (`ReviewJob`), worker execution (`ThreadPoolTaskExecutor`), and email tracking (`EmailDelivery`) enables real-time progress polling, cancellation, and mail-only retries.
5. **Dual Database Portability:** Developers launch seamlessly via in-memory H2 during local evaluation (`default` profile) while retaining normalized 12-table MySQL DDL (`mysql` profile + `schema_mysql.sql`) with cascade integrity and indexed lookup keys for persistent server deployment.

---

## XX. Limitations

Rigorous technical appraisal requires stating the verified limitations of the current codebase candidly:

1. **Line-Level Regex Scanning Instead of AST / Taint Analysis:** Even though `javaparser-core:3.25.8` is declared in `pom.xml`, `CodeAnalyzerService` relies exclusively on line-by-line regexes and character brace counting, causing string-literal false positives (e.g., port `"3306"` flagged as a magic number) and multiline syntax false negatives (e.g., `} catch (...)`).
2. **Metadata-Only Git Integration:** While `Project` persists `gitUrl`, `branch`, and `commitHash` fields, no server-side `git clone` execution exists; actual analysis requires a `.zip` archive upload.
3. **Partial Quality Gate Field Enforcement:** `evaluateQualityGate()` validates critical count, high count, overall score, and security score, omitting `minMaintainabilityScore` and `maxTechDebtHours` despite persisting both columns in `quality_gate_configs`.
4. **H2 Volatility & Security Hardening Gaps:** Under the default Spring profile, H2 resets all user-uploaded data on backend restart; additionally, `SecurityConfig` sets wildcard CORS origins (`*`) and permits `/api/reports/download/**` without guarding against null `@AuthenticationPrincipal` references in `ReportController`.
5. **Narrow Automated Test Coverage:** Only 4 backend unit tests and zero automated frontend component or end-to-end integration tests exist in the repository.

---

## XXI. Future Enhancements

Each recommended enhancement addresses a verified architectural gap in the current repository:

1. **Activate True JavaParser AST & Tree-Sitter Inspection:** Wire the existing `javaparser-core:3.25.8` dependency into `CodeAnalyzerService` (and integrate Tree-sitter grammars for JS/TS/Python) to eliminate string/comment false positives and enable intra-procedural taint tracking [3], [4].
2. **Server-Side Git Repository Cloning:** Extend `ProjectService` / `CiCdController` using `ProcessBuilder` or JGit to clone public/token-authenticated Git URLs automatically when `.zip` files are omitted in webhook payloads.
3. **Complete Quality Gate & Auth Boundary Fixes:** Enforce `minMaintainabilityScore` and `maxTechDebtHours` inside `evaluateQualityGate()`, enforce authenticated user context (or signed download tokens) on `/api/reports/download/**`, align `ProjectUpload.jsx` accepted file types (or wrap single files into temporary ZIPs server-side), and update `README.md` credentials to `.io`.
4. **Expanded Controller Integration & Frontend Test Suites:** Add `@SpringBootTest` / `MockMvc` test slices covering authentication, queue cancellation, and H2 persistence alongside React Testing Library specs for critical dashboard workflows.
5. **Production Security Hardening:** Replace wildcard CORS with environment-configured frontend origins (`CORS_ALLOWED_ORIGINS`), migrate H2 default local workflows to file-backed or PostgreSQL/MySQL Docker Compose orchestration, and implement `X-Hub-Signature-256` HMAC verification on CI/CD webhook routes.

---

## XXII. Conclusion

This research paper presented a complete, code-verified architectural analysis and empirical evaluation of **CodePulse**, an Automated Code Review and Quality Assurance System engineered using Spring Boot 3.2.4, React 18.2, Material UI, relational SQL persistence, OpenPDF, JavaMail, and optional Google Gemini 1.5 Flash integration. Direct inspection of controllers, entities, security filters, queue workers, and UI views demonstrates that CodePulse successfully integrates ZIP archive hardening, asynchronous `ThreadPoolTaskExecutor` job orchestration, 18 deterministic CWE-mapped scanning heuristics, seven bounded quality metrics, secret-redacted AI remediation with offline fallback, and A4 PDF reporting inside a single responsive platform. Empirical execution against the bundled `vulnerable-ecommerce` benchmark validated reliable discrimination of severe security flaws (driving overall score 30/100, security 25/100, and deterministic quality gate failure across 11 findings), while simultaneously pinpointing exact lexical false positives, false negatives, and partial gate enforcement boundaries. By pairing honest architectural critique with actionable remediation paths toward AST parsing and full integration testing, CodePulse provides both a working quality assurance workbench and a transparent engineering baseline for future static analysis research.

---

## References

[1] M. E. Fagan, "Design and code inspections to reduce errors in program development," *IBM Systems Journal*, vol. 15, no. 3, pp. 182–211, 1976.

[2] B. Chess and G. McGraw, "Static analysis for security," *IEEE Security & Privacy*, vol. 2, no. 6, pp. 76–79, Nov.–Dec. 2004, doi: 10.1109/MSP.2004.111.

[3] V. B. Livshits and M. S. Lam, "Finding security vulnerabilities in Java applications with static analysis," in *Proc. 14th USENIX Security Symp.*, Baltimore, MD, USA, Jul. 2005, pp. 271–286.

[4] N. Jovanovic, C. Kruegel, and E. Kirda, "Pixy: A static analysis tool for detecting web application vulnerabilities," in *Proc. IEEE Symp. Security and Privacy (S&P)*, May 2006, pp. 258–263.

[5] A. Bacchelli and C. Bird, "Expectations, outcomes, and challenges of modern code review," in *Proc. 35th Int. Conf. Softw. Eng. (ICSE)*, 2013, pp. 712–721.

[6] B. Johnson, Y. Song, E. Murphy-Hill, and R. Bowdidge, "Why don't software developers use static analysis tools to find bugs?," in *Proc. 35th Int. Conf. Softw. Eng. (ICSE)*, 2013, pp. 672–681.

[7] C. Sadowski, J. van Gogh, C. Jaspan, E. Söderberg, and C. Winter, "Tricorder: Building a program analysis ecosystem," in *Proc. 37th IEEE/ACM Int. Conf. Softw. Eng. (ICSE)*, vol. 1, 2015, pp. 598–608, doi: 10.1109/ICSE.2015.76.

[8] D. Marcilio, R. Bonifácio, E. Monteiro, E. Canedo, W. Luz, and G. Pinto, "Are static analysis violations really fixed? A closer look at realistic usage of SonarQube," in *Proc. 27th IEEE/ACM Int. Conf. Program Comprehension (ICPC)*, 2019, pp. 209–219.

[9] M. Meli, M. R. McNiece, and B. Reaves, "How bad can it git? Characterizing secret leakage in public GitHub repositories," in *Proc. Network and Distributed System Security Symp. (NDSS)*, 2019.

[10] Z. Li, S. Lu, D. Guo, N. Duan, S. Jannu, G. Jenks, D. Majumder, J. Green, A. Svyatkovskiy, S. Fu, and N. Sundaresan, "Automating code review activities by large-scale pre-training," in *Proc. 30th ACM Joint Eur. Softw. Eng. Conf. and Symp. Found. Softw. Eng. (ESEC/FSE)*, 2022, pp. 1035–1047.
