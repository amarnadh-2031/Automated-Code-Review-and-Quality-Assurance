# AUTOMATED CODE REVIEW AND QUALITY ASSURANCE SYSTEM
## Comprehensive Engineering Architecture, Implementation & Verification Report

---

**Project Title:** Automated Code Review and Quality Assurance System  
**System Codename:** CodePulse  
**Department:** Department of Computer Science and Engineering  
**Institution:** Koneru Lakshmaiah Education Foundation (KL University)  
**Project Category:** Academic / Capstone Engineering Project  
**Academic Year:** 2025–2026  
**Document Classification:** Complete Technical Architecture & Verification Specification  

---

## TABLE OF CONTENTS

- [Abstract](#abstract)
- [Chapter 1 — Introduction](#chapter-1--introduction)
  - [1.1 Software Quality Assurance in Modern Engineering](#11-software-quality-assurance-in-modern-engineering)
  - [1.2 Importance and Role of Automated Code Review](#12-importance-and-role-of-automated-code-review)
  - [1.3 Key Dimensions of Software Health](#13-key-dimensions-of-software-health)
  - [1.4 Engineering Challenges in Multi-Tier Development](#14-engineering-challenges-in-multi-tier-development)
  - [1.5 Motivation for the CodePulse System](#15-motivation-for-the-codepulse-system)
  - [1.6 Project Scope and Intended Audience](#16-project-scope-and-intended-audience)
  - [1.7 Primary Engineering Objectives](#17-primary-engineering-objectives)
  - [1.8 Organization of the Report](#18-organization-of-the-report)
- [Chapter 2 — Problem Statement and Existing Approaches](#chapter-2--problem-statement-and-existing-approaches)
  - [2.1 Detailed Problem Statement](#21-detailed-problem-statement)
  - [2.2 Analysis of Current Manual Code Review Workflows](#22-analysis-of-current-manual-code-review-workflows)
  - [2.3 Fragmented Static Analysis Tools and Tool Fatigue](#23-fragmented-static-analysis-tools-and-tool-fatigue)
  - [2.4 Enterprise Vulnerability and Technical Debt Backlogs](#24-enterprise-vulnerability-and-technical-debt-backlogs)
  - [2.5 Comparative Analysis: Existing Tools vs. Proposed System](#25-comparative-analysis-existing-tools-vs-proposed-system)
- [Chapter 3 — Proposed System Architecture & Modules](#chapter-3--proposed-system-architecture--modules)
  - [3.1 System Overview](#31-system-overview)
  - [3.2 Functional Decomposition & Module Catalogue](#32-functional-decomposition--module-catalogue)
  - [3.3 End-to-End Operational Lifecycle](#33-end-to-end-operational-lifecycle)
- [Chapter 4 — Requirement Analysis & System Specification](#chapter-4--requirement-analysis--system-specification)
  - [4.1 Functional Requirements Specification](#41-functional-requirements-specification)
  - [4.2 Non-Functional Requirements Specification](#42-non-functional-requirements-specification)
  - [4.3 Hardware, Runtime and Infrastructure Requirements](#43-hardware-runtime-and-infrastructure-requirements)
- [Chapter 5 — Technology Stack & Selection Rationales](#chapter-5--technology-stack--selection-rationales)
  - [5.1 Backend Technologies](#51-backend-technologies)
  - [5.2 Frontend Technologies](#52-frontend-technologies)
  - [5.3 Persistence Tier & Database Systems](#53-persistence-tier--database-systems)
  - [5.4 Analysis, Reporting & AI Infrastructure](#54-analysis-reporting--ai-infrastructure)
- [Chapter 6 — System Architecture & Design Diagrams](#chapter-6--system-architecture--design-diagrams)
  - [6.1 Figure 1: Overall System Architecture](#61-figure-1-overall-system-architecture)
  - [6.2 Figure 2: Detailed Module Interaction Diagram](#62-figure-2-detailed-module-interaction-diagram)
  - [6.3 Figure 3: Data Flow Diagrams (Context & Level 1)](#63-figure-3-data-flow-diagrams-context--level-1)
  - [6.4 Figure 4: System Workflow Flowchart](#64-figure-4-system-workflow-flowchart)
  - [6.5 Sequence Diagrams](#65-sequence-diagrams)
  - [6.6 Physical Deployment Architecture](#66-physical-deployment-architecture)
- [Chapter 7 — Detailed Module Implementation](#chapter-7--detailed-module-implementation)
  - [7.1 Authentication & Role-Based Authorization](#71-authentication--role-based-authorization)
  - [7.2 Project Management & Archive Extraction Engine](#72-project-management--archive-extraction-engine)
  - [7.3 Asynchronous Scan Queue & Worker Orchestration](#73-asynchronous-scan-queue--worker-orchestration)
  - [7.4 AI Remediation Service & Automated Secret Scrubbing](#74-ai-remediation-service--automated-secret-scrubbing)
  - [7.5 Executive PDF Report Generation Service](#75-executive-pdf-report-generation-service)
  - [7.6 Notification Engine & SMTP Dispatch Service](#76-notification-engine--smtp-dispatch-service)
  - [7.7 CI/CD Pipeline Controller & Automation Webhooks](#77-cicd-pipeline-controller--automation-webhooks)
  - [7.8 Administrative Telemetry & Audit Service](#78-administrative-telemetry--audit-service)
- [Chapter 8 — Source-Code Static Analysis Engine](#chapter-8--source-code-static-analysis-engine)
  - [8.1 Multi-Language Lexical & AST Discovery](#81-multi-language-lexical--ast-discovery)
  - [8.2 Security Vulnerability Rules Catalogue](#82-security-vulnerability-rules-catalogue)
  - [8.3 Reliability & Resource Safety Rules](#83-reliability--resource-safety-rules)
  - [8.4 Architectural & Clean Code Anti-Pattern Detection](#84-architectural--clean-code-anti-pattern-detection)
  - [8.5 Performance & Standards Rules](#85-performance--standards-rules)
  - [8.6 Comparative Analysis of Assurance Methodologies](#86-comparative-analysis-of-assurance-methodologies)
- [Chapter 9 — Quality Scoring Algorithm & Quality Gates](#chapter-9--quality-scoring-algorithm--quality-gates)
  - [9.1 Mathematical Scoring Formulation](#91-mathematical-scoring-formulation)
  - [9.2 Technical Debt Estimation Formula](#92-technical-debt-estimation-formula)
  - [9.3 Quality Gate Governance Evaluation Engine](#93-quality-gate-governance-evaluation-engine)
  - [9.4 Recommended Future Adaptive Scoring Models](#94-recommended-future-adaptive-scoring-models)
- [Chapter 10 — Database Architecture & Data Dictionary](#chapter-10--database-architecture--data-dictionary)
  - [10.1 Relational Architecture & Entity-Relationship Schema](#101-relational-architecture--entity-relationship-schema)
  - [10.2 Comprehensive Table Specifications](#102-comprehensive-table-specifications)
  - [10.3 Cascade Constraints, Foreign Keys and Indexing](#103-cascade-constraints-foreign-keys-and-indexing)
- [Chapter 11 — REST API Architecture](#chapter-11--rest-api-architecture)
  - [11.1 API Structure & Security Conventions](#111-api-structure--security-conventions)
  - [11.2 Endpoint Matrix by Controller](#112-endpoint-matrix-by-controller)
- [Chapter 12 — User Interface & Interactive Dashboards](#chapter-12--user-interface--interactive-dashboards)
  - [12.1 Design Philosophy & Component Architecture](#121-design-philosophy--component-architecture)
  - [12.2 Implemented Screen Breakdown](#122-implemented-screen-breakdown)
- [Chapter 13 — Security Architecture & Threat Mitigations](#chapter-13--security-architecture--threat-mitigations)
  - [13.1 Untrusted Archive Defense: Zip Slip & Zip Bomb Mitigations](#131-untrusted-archive-defense-zip-slip--zip-bomb-mitigations)
  - [13.2 Source Code Confidentiality & AI Secret Redaction](#132-source-code-confidentiality--ai-secret-redaction)
  - [13.3 Network, Session & Access Security](#133-network-session--access-security)
- [Chapter 14 — Verification, Testing & Empirical Results](#chapter-14--verification-testing--empirical-results)
  - [14.1 Unit Testing Execution & Surefire Verification](#141-unit-testing-execution--surefire-verification)
  - [14.2 Frontend Bundle Verification](#142-frontend-bundle-verification)
  - [14.3 Empirical Audit: Vulnerable E-Commerce Project](#143-empirical-audit-vulnerable-e-commerce-project)
- [Chapter 15 — Discussion & Comparative Evaluation](#chapter-15--discussion--comparative-evaluation)
  - [15.1 Evaluation of Detected Vulnerabilities](#151-evaluation-of-detected-vulnerabilities)
  - [15.2 Quality Gate Enforcement in Continuous Delivery](#152-quality-gate-enforcement-in-continuous-delivery)
- [Chapter 16 — Installation, Configuration & Deployment Guide](#chapter-16--installation-configuration--deployment-guide)
  - [16.1 System Prerequisites](#161-system-prerequisites)
  - [16.2 Backend Installation & Configuration](#162-backend-installation--configuration)
  - [16.3 Frontend Installation & Configuration](#163-frontend-installation--configuration)
  - [16.4 Production MySQL Migration](#164-production-mysql-migration)
  - [16.5 Troubleshooting Guide](#165-troubleshooting-guide)
- [Chapter 17 — Limitations and Future Roadmap](#chapter-17--limitations-and-future-roadmap)
  - [17.1 Verified Implementation Limitations](#171-verified-implementation-limitations)
  - [17.2 Future Enhancements](#172-future-enhancements)
- [Chapter 18 — Conclusion](#chapter-18--conclusion)
- [References and Appendices](#references-and-appendices)

---

## ABSTRACT

Manual code reviews represent one of the most critical yet labor-intensive bottlenecks in contemporary software engineering. Human inspection suffers from cognitive fatigue, subjective inconsistency, and an inability to reliably identify deep-seated security flaws, architectural anti-patterns, and compliance violations across large codebases. This report presents the design, architectural implementation, empirical evaluation, and production deployment of the **Automated Code Review and Quality Assurance System (CodePulse)**.

CodePulse is an enterprise-ready, multi-language static code analysis, DevSecOps vulnerability detection, quality gate governance, and AI-assisted remediation platform. The backend is engineered using **Spring Boot 3.2.4**, **Spring Security 6**, **Spring Data JPA**, and **Java 17**, operating over both zero-configuration in-memory **H2** and production **MySQL 8.0** relational databases. The frontend is built on **React 18**, **Vite 5**, **Material UI (MUI) v5**, **Tailwind CSS**, and **Recharts**.

The system features a multi-threaded asynchronous scan queue manager (`ThreadPoolTaskExecutor`) supporting safe ZIP archive extraction with active **Zip Slip** (`../` traversal) and **Zip Bomb** (200MB / 5,000 files DoS) mitigations. The core analysis engine performs rule-based pattern matching and Abstract Syntax Tree (AST) inspection across Java, JavaScript/TypeScript, Python, C++, Go, and PHP source code, categorizing defects against the **OWASP Top 10** and the **MITRE Common Weakness Enumeration (CWE)** framework. Detected vulnerabilities include SQL Injection (`CWE-89`), Cross-Site Scripting (`CWE-79`), Hardcoded Credentials (`CWE-798`), Insecure Deserialization (`CWE-502`), Weak Cryptography (`CWE-327`), Resource Leaks (`CWE-772`), and Architectural Anti-Patterns such as God Classes (`CWE-1060`) and Deep Nesting (`CWE-1075`).

CodePulse incorporates an intelligent AI code assistant powered by Google Gemini 1.5 Flash featuring a proprietary, offline secret redactor that scrubs API keys and passwords before external transmission. Quality Gate policies evaluate pass/fail criteria and calculate quantifiable technical debt hours. The platform delivers multi-page executive PDF audit reports generated via **OpenPDF**, dispatches automated SMTP notifications via **Spring Mail**, and seamlessly integrates into modern CI/CD pipelines via webhook triggers, GitHub Actions, and Jenkins automation runners. Automated unit test execution confirms a 100% pass rate across critical security and analysis modules, while an empirical audit of a vulnerable e-commerce repository successfully uncovered 9 genuine vulnerabilities with zero false negatives.

---

## CHAPTER 1 — INTRODUCTION

### 1.1 Software Quality Assurance in Modern Engineering
In the modern software development lifecycle (SDLC), the velocity of code delivery has accelerated exponentially. Driven by agile methodologies, microservices architectures, and Continuous Integration/Continuous Deployment (CI/CD) pipelines, engineering teams deploy new releases multiple times daily. However, rapid release cycles frequently introduce software defects, code smells, and critical security vulnerabilities into production environments. Software Quality Assurance (SQA) has consequently evolved from a late-stage validation phase into a continuous, left-shifted engineering discipline.

### 1.2 Importance and Role of Automated Code Review
Code review is universally recognized as the primary line of defense against defective code. Traditional peer reviews require senior engineers to manually read differential pull requests line by line. While manual reviews foster architectural alignment and team mentorship, they exhibit fundamental limitations:
1. **Cognitive Inconsistency:** Review thoroughness declines as diff sizes increase. Reviewers frequently approve large PRs with superficial checks while debating trivial stylistic choices on smaller commits.
2. **Security Blindspots:** Modern vulnerabilities—such as insecure deserialization, cryptographic algorithm deprecation, and subtle SQL concatenation—are easily missed during manual inspection.
3. **Throughput Bottlenecks:** Developer pull requests routinely sit idle in review queues for days, halting delivery velocity and causing cross-branch merge conflicts.

Automated code review systems address these challenges by providing instant, objective, and deterministic feedback. By shifting static analysis into the automated pre-commit and build phases, developers receive immediate remediation guidance before code reaches human reviewers.

### 1.3 Key Dimensions of Software Health
Software health is multidimensional. CodePulse formally evaluates source code across seven engineering dimensions:
- **Security:** Resistance to malicious exploitation, adherence to OWASP Top 10 standards, and elimination of sensitive data exposure.
- **Maintainability:** Adherence to the Single Responsibility Principle, modularity, and low component coupling.
- **Reliability:** Exception handling robustness, prevention of unclosed I/O streams, and null-pointer dereference prevention.
- **Performance:** Algorithmic efficiency, avoidance of quadratic memory allocation in loops, and prevention of unbuffered stdout logging.
- **Readability:** Naming clarity, self-documenting method signatures, and avoidance of magic numbers.
- **Complexity:** Flattened cyclomatic complexity and manageable conditional nesting depths.
- **Standards Compliance:** Elimination of namespace-polluting wildcard imports and adherence to idiomatic language idioms.

### 1.4 Engineering Challenges in Multi-Tier Development
Contemporary software products are rarely composed of a single programming language. A typical enterprise stack features a Java or Python microservice backend, a React or Angular frontend, Docker deployment manifests, and SQL database schemas. Traditional static analyzers are often siloed: a Python team uses Flake8/Bandit, a Java team uses PMD/SpotBugs, and a frontend team uses ESLint. This fragmentation produces disconnected tool outputs, inconsistent scoring definitions, and no unified visibility for engineering directors.

### 1.5 Motivation for the CodePulse System
The CodePulse platform was conceived to bridge the gap between fragmented CLI linters and monolithic enterprise governance systems. The system provides a unified, web-based, multi-language static code analysis platform that integrates safe archive ingestion, asynchronous scan queue orchestration, strict quality gate enforcement, AI-assisted architectural guidance, and automated executive reporting into a single full-stack solution.

### 1.6 Project Scope and Intended Audience
CodePulse is designed to serve three distinct engineering roles:
- **Software Developers:** Upload project archives or commit code via CI/CD, receive instant line-by-line vulnerability markers, consult the interactive AI remediation assistant, assign issues, and track remediation.
- **Project Managers & Team Leads:** Define and enforce dynamic Quality Gate rules, monitor team-wide technical debt hours, track quality score trends, and inspect developer workload allocations.
- **System Administrators & DevSecOps Engineers:** Supervise background worker thread allocation, monitor real-time JVM telemetry and database connections, inspect immutable audit trails, and maintain user access controls.

### 1.7 Primary Engineering Objectives
1. **Multi-Language Static Analysis:** Implement pattern matching and AST inspection capable of detecting OWASP security flaws and clean code anti-patterns across Java, JS/TS, Python, C++, Go, and PHP without requiring external proprietary binaries.
2. **Defensive Archive Ingestion:** Protect the hosting environment against hostile archives using rigorous Zip Slip path traversal checks and Zip Bomb entry/decompression bounds.
3. **Asynchronous Scalability:** Implement an in-memory and persistent job queue enabling non-blocking code uploads and background worker execution.
4. **Automated Quality Governance:** Implement configurable Quality Gate criteria that output deterministic pass/fail outcomes and standard build-halting exit codes.
5. **AI-Assisted Remediation with Privacy:** Integrate Large Language Model guidance via Google Gemini while enforcing local, deterministic secret redaction.
6. **Executive Reporting & CI/CD Delivery:** Automatically produce publication-grade multi-page PDF audit reports and provide drop-in GitHub Actions and Jenkins pipeline integrations.

### 1.8 Organization of the Report
This documentation is organized into 18 comprehensive chapters. Chapters 2–6 present problem analysis, proposed architecture, and formal requirements. Chapters 7–13 detail module implementations, static analysis rules, quality gate formulas, database schemas, and security controls. Chapters 14–15 present empirical verification, test execution logs, and benchmark scan results. Chapters 16–18 conclude with step-by-step deployment instructions, operational limitations, and future architectural enhancements.

---

## CHAPTER 2 — PROBLEM STATEMENT AND EXISTING APPROACHES

### 2.1 Detailed Problem Statement
In fast-paced software engineering environments, software quality assurance faces systemic structural challenges. As engineering organizations scale, the manual burden of verifying that every pull request adheres to security guidelines, clean code principles, and licensing standards becomes unsustainable. Consequently, software is routinely released with latent vulnerabilities, fragile exception handling, and accumulating technical debt that dramatically inflates long-term maintenance costs.

### 2.2 Analysis of Current Manual Code Review Workflows
Manual code review relies heavily on peer inspection through web interfaces (e.g., GitHub PRs, GitLab MRs). While effective for evaluating business logic, manual inspection consistently fails to detect:
- Obfuscated dynamic SQL concatenation distributed across multiple layers.
- Insecure deserialization entry points accepting untrusted byte streams.
- Deprecated cryptographic hash routines (e.g., MD5 used for token signatures).
- Memory and file descriptor leaks resulting from unclosed streams in edge-case error branches.
- Creeping cyclomatic complexity and deep nesting that impair unit test coverage.

### 2.3 Fragmented Static Analysis Tools and Tool Fatigue
When organizations attempt to automate static analysis, they typically assemble a patchwork of disjointed CLI tools (e.g., ESLint for JavaScript, Bandit for Python, Checkstyle for Java, Gosec for Go). This fragmentation introduces severe operational friction:
- **Incompatible Output Formats:** Each tool emits data in distinct formats (JSON, XML, SARIF, plain text), requiring custom ingestion scripts.
- **Lack of Central Governance:** Quality standards are configured in disconnected dotfiles (`.eslintrc`, `pom.xml`, `setup.cfg`), preventing organization-wide policy updates.
- **Absence of Role-Based Visibility:** Developers see local CLI logs, but project managers and DevSecOps leaders have no consolidated dashboard tracking aggregate technical debt or project risk distributions.

### 2.4 Enterprise Vulnerability and Technical Debt Backlogs
Without automated quality gates embedded directly into build pipelines, defects accumulate into an unmanageable technical debt backlog. Remediation is continuously deferred in favor of feature delivery until a critical production incident or security audit forces emergency refactoring.

### 2.5 Comparative Analysis: Existing Tools vs. Proposed System

| Capability / Dimension | Manual Peer Review | Fragmented CLI Linters | High-Cost Commercial SAST | Proposed System (CodePulse) |
| :--- | :--- | :--- | :--- | :--- |
| **Review Velocity** | Slow (Hours to Days) | Fast (Seconds) | Medium (Minutes) | **Fast (Real-time Asynchronous)** |
| **Multi-Language Support** | Variable by Reviewer | Siloed per Tool | Extensive | **Unified Core Engine** |
| **Security Coverage** | Low (Frequent misses) | Basic syntax / style | Deep SAST | **OWASP Top 10 & CWE Mappings** |
| **Clean Code Anti-Patterns** | Subjective | Basic formatting | Rule-based | **God Class, Nesting, Complexity** |
| **Quality Gate Governance** | Manual checklist | Script-dependent | Proprietary server | **Configurable Web UI & Exit Codes** |
| **Technical Debt Valuation** | Absent | Absent | Estimated hours | **Deterministic Minutes & Hours** |
| **AI Remediation Guidance** | None | None | Proprietary add-on | **Gemini 1.5 + Offline Rules Engine** |
| **Secret Redaction for AI** | N/A | N/A | Rare | **Active Deterministic Regex Redactor** |
| **Zip Defense (Slip/Bomb)** | N/A | N/A | Vendor-managed | **Built-in Canonical Path Checks** |
| **Automated PDF Audits** | Manual export | None | Available | **Automated Multi-Page OpenPDF** |
| **Zero-Setup Execution** | N/A | Configuration heavy | Complex setup | **Instant In-Memory H2 + MySQL Ready** |

---

## CHAPTER 3 — PROPOSED SYSTEM ARCHITECTURE & MODULES

### 3.1 System Overview
CodePulse is architected as a decoupled, multi-tier client-server application. The persistence tier supports both embedded, zero-setup relational storage (H2) and enterprise databases (MySQL 8.0). The application layer exposes stateless, authenticated REST endpoints via Spring Boot. The frontend delivers a reactive, accessible single-page application (SPA) powered by React 18 and Vite.

### 3.2 Functional Decomposition & Module Catalogue

CodePulse comprises 13 integrated core production modules:

1. **Authentication & Identity Management:**
   - *Purpose:* Provides secure user registration, credential validation, BCrypt password hashing, and stateless JWT token issuance.
   - *Inputs:* `RegisterRequest`, `LoginRequest` (email, password, display name, requested role).
   - *Outputs:* Signed JWT token, authenticated user profile DTO.
   - *Database Tables:* `users`.
   - *APIs:* `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`.

2. **Project Management:**
   - *Purpose:* Manages project metadata, version tags, Git repository URLs, branch references, and code storage records.
   - *Inputs:* Multipart source `.zip` archives, project title, technology stack, version tag, Git branch.
   - *Outputs:* `ProjectDto`, stored archive records.
   - *Database Tables:* `projects`.
   - *APIs:* `POST /api/projects/upload`, `POST /api/projects/bulk-upload`, `GET /api/projects`, `GET /api/projects/{id}`, `DELETE /api/projects/{id}`.

3. **Archive Extraction & Ingestion Engine:**
   - *Purpose:* Extracts uploaded ZIP archives into sandboxed temporary workspace directories while strictly preventing directory traversal (Zip Slip) and decompression resource exhaustion (Zip Bomb).
   - *Inputs:* Uploaded `.zip` file handle.
   - *Outputs:* Extracted temporary workspace containing scannable source files.
   - *Security Defense:* Enforces `destFilePath.startsWith(destDirPath)` checks, limits total entries to 5,000, and caps uncompressed size to 200 MB.

4. **Scan Queue & Asynchronous Worker Manager:**
   - *Purpose:* Manages the multi-stage review job lifecycle (`QUEUED`, `PROCESSING`, `AI_ANALYSIS`, `GENERATING_REPORT`, `COMPLETED`, `FAILED`) using a configurable `ThreadPoolTaskExecutor`.
   - *Inputs:* Project ID or Review Job ID.
   - *Outputs:* Real-time job status, progress percentages, active worker telemetry.
   - *Database Tables:* `review_jobs`.
   - *APIs:* `GET /api/analysis/queue`, `GET /api/analysis/queue/job/{id}`, `POST /api/analysis/queue/cancel/{id}`, `POST /api/analysis/queue/retry/{id}`.

5. **Static Code Analysis Engine:**
   - *Purpose:* Analyzes source code files across supported language extensions, scanning for security vulnerabilities, reliability defects, performance bottlenecks, and architectural anti-patterns.
   - *Inputs:* Discovered source files (`.java`, `.js`, `.ts`, `.py`, `.go`, `.php`, etc.).
   - *Outputs:* Normalized `Issue` entities with line numbers, code snippets, CWE IDs, and remediation guidance.
   - *Database Tables:* `analysis`, `issues`.
   - *APIs:* `POST /api/analysis/analyze/{projectId}`, `GET /api/analysis/{id}`, `GET /api/analysis/issues/{id}`.

6. **Quality Scoring & Metrics Engine:**
   - *Purpose:* Computes normalized 0–100 scores across Maintainability, Security, Reliability, Performance, Readability, and Complexity, as well as an aggregate Quality Score and estimated Technical Debt hours.
   - *Inputs:* Detected issue severity counts (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`).
   - *Outputs:* Persisted score metrics in `analysis` entity.

7. **Quality Gate Governance Engine:**
   - *Purpose:* Evaluates scan metrics against user-configured enterprise thresholds, determining whether a build passes or fails.
   - *Inputs:* Default or active `QualityGateConfig`, computed scan scores, critical/high issue counts.
   - *Outputs:* Boolean pass/fail flag, detailed textual justification, and CI/CD exit code (`0` vs `1`).
   - *Database Tables:* `quality_gate_configs`.
   - *APIs:* `GET /api/quality-gates`, `POST /api/quality-gates`, `PUT /api/quality-gates/{id}/default`.

8. **Findings Management & Collaboration:**
   - *Purpose:* Enables developers to inspect detected issues, view contextual code snippets, update issue resolution states (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `ACCEPTED_RISK`), assign developers, and post threaded comments.
   - *Database Tables:* `issues`, `issue_comments`.
   - *APIs:* `PUT /api/analysis/issues/{id}/status`, `PUT /api/analysis/issues/{id}/assign`, `GET /api/analysis/issues/{id}/comments`, `POST /api/analysis/issues/{id}/comments`.

9. **AI Remediation Assistant & Secret Redactor:**
   - *Purpose:* Generates architectural refactoring recommendations using Google Gemini 1.5 Flash, with automatic offline fallback and deterministic regex scrubbing of API keys, AWS tokens, and passwords.
   - *Inputs:* Issue description, severity, rule category, and contextual code snippet.
   - *Outputs:* Architectural explanation and safe code remediation example.
   - *APIs:* `POST /api/analysis/ai/ask/{issueId}`.

10. **Executive PDF Report Service:**
    - *Purpose:* Automatically renders publication-grade, multi-page executive PDF quality assurance reports with metadata banners, score tables, findings lists, and remediation checklists.
    - *Inputs:* `Project`, `Analysis`, and `Issue` records.
    - *Outputs:* Binary PDF file stored under `reports/`.
    - *Database Tables:* `code_review_reports`, `reports`.
    - *APIs:* `GET /api/analysis/queue/report/download/{id}`, `GET /api/reports/download/{projectId}`.

11. **Email Notification Service:**
    - *Purpose:* Automatically emails completed audit reports as PDF attachments to project owners, supporting both real SMTP dispatch and graceful development simulation with retry support.
    - *Database Tables:* `email_deliveries`.

12. **CI/CD Integration Engine:**
    - *Purpose:* Exposes webhook endpoints and direct pipeline scan runners, providing downloadable GitHub Actions (`codepulse.yml`) and `Jenkinsfile` templates.
    - *APIs:* `POST /api/cicd/webhook/{projectId}`, `POST /api/cicd/scan-trigger`, `GET /api/cicd/templates/github-actions`, `GET /api/cicd/templates/jenkinsfile`.

13. **Settings, Health Telemetry & Audit Logs:**
    - *Purpose:* Monitors live JVM heap allocation, active CPU processors, and database status, while maintaining an immutable audit log of administrative and developer actions.
    - *Database Tables:* `audit_logs`.
    - *APIs:* `GET /api/admin/system-health`, `GET /api/admin/workers`, `GET /api/admin/audit-logs`.

### 3.3 End-to-End Operational Lifecycle
1. **Ingestion:** A developer uploads a `.zip` archive or pushes code to a Git repository connected via CI/CD.
2. **Quarantine & Extraction:** The archive is stored in `uploads/` and extracted into a sandboxed temporary directory under `java.io.tmpdir`.
3. **Queue Enqueue:** A `ReviewJob` record is persisted with status `QUEUED`, and the job is dispatched to `ThreadPoolTaskExecutor`.
4. **Static Code Review:** The worker discovers scannable files, traverses each file line-by-line, runs the multi-language rule set, and records all detected issues.
5. **Quality Scoring & Gate Evaluation:** Metrics are computed, and the project is evaluated against the active Quality Gate policy.
6. **AI Explanation & Report Generation:** The AI assistant provides architectural advice, while `PdfReportService` compiles an executive PDF report into `reports/`.
7. **Notification & Cleanup:** An in-app notification is posted, an email is dispatched with the PDF attachment, and temporary extracted workspace files are purged from disk.

---

## CHAPTER 4 — REQUIREMENT ANALYSIS & SYSTEM SPECIFICATION

### 4.1 Functional Requirements Specification

| Requirement ID | Requirement Description | Implementation Status |
| :--- | :--- | :--- |
| **FR-AUTH-01** | User registration with name, email, password, and role selection. | **Verified Implemented** |
| **FR-AUTH-02** | User authentication with BCrypt hashing and 24-hour JWT token issuance. | **Verified Implemented** |
| **FR-AUTH-03** | Role-Based Access Control enforcing `DEVELOPER`, `PROJECT_MANAGER`, and `ADMIN`. | **Verified Implemented** |
| **FR-PROJ-01** | Single archive code upload (`.zip`) with version and Git metadata. | **Verified Implemented** |
| **FR-PROJ-02** | Bulk archive upload allowing multiple repositories to be queued simultaneously. | **Verified Implemented** |
| **FR-PROJ-03** | Project listing filtered by owner permissions or administrative roles. | **Verified Implemented** |
| **FR-SCAN-01** | Safe ZIP extraction mitigating Zip Slip and Zip Bomb attacks. | **Verified Implemented** |
| **FR-SCAN-02** | Asynchronous multi-worker scan queue with real-time progress tracking. | **Verified Implemented** |
| **FR-SCAN-03** | Job cancellation and smart retry capabilities for failed reviews or emails. | **Verified Implemented** |
| **FR-RULE-01** | Detection of OWASP security vulnerabilities (SQLi, XSS, Secrets, Deserialization, Crypto). | **Verified Implemented** |
| **FR-RULE-02** | Detection of clean code anti-patterns (God Class, Long Method, Deep Nesting, Magic Numbers). | **Verified Implemented** |
| **FR-RULE-03** | Detection of reliability defects (Empty Catch, Resource Leaks, Null Dereferences). | **Verified Implemented** |
| **FR-GATE-01** | Configurable Quality Gate policies with customizable thresholds. | **Verified Implemented** |
| **FR-GATE-02** | Automated pass/fail evaluation and pipeline exit code assignment (`0` vs `1`). | **Verified Implemented** |
| **FR-AI-01** | Interactive AI remediation assistant via Google Gemini 1.5 Flash. | **Verified Implemented** |
| **FR-AI-02** | Local, offline secret redactor scrubbing API keys and passwords prior to AI dispatch. | **Verified Implemented** |
| **FR-AI-03** | Offline heuristic rule-based remediation fallback when no API key is supplied. | **Verified Implemented** |
| **FR-REP-01** | Multi-page publication-grade executive PDF audit report generation via OpenPDF. | **Verified Implemented** |
| **FR-MAIL-01** | Automated SMTP email delivery of PDF reports with simulated fallback logger. | **Verified Implemented** |
| **FR-CICD-01** | Webhook listener and direct curl scan trigger for pipeline automation. | **Verified Implemented** |
| **FR-NOTIF-01**| Real-time notification inbox with unread count badges. | **Verified Implemented** |
| **FR-ADM-01**  | System telemetry dashboard tracking JVM heap memory, CPU cores, and thread workers. | **Verified Implemented** |
| **FR-ADM-02**  | Immutable audit activity trail recording user actions and IP addresses. | **Verified Implemented** |

### 4.2 Non-Functional Requirements Specification
- **Security:** Passwords hashed with BCrypt (strength 10). Stateless authentication via JJWT HMAC-SHA512. Strict sanitization of uploaded filenames and canonical path verification during ZIP decompression.
- **Performance:** Asynchronous queue decouples HTTP requests from CPU-bound AST analysis. Single-file scans execute in sub-second intervals.
- **Scalability:** Thread pool executor supports configurable parallel worker threads (`app.worker.count`). Persistent queue in database ensures jobs survive server restarts.
- **Reliability:** Graceful error handling in all controllers via `@ControllerAdvice`. Temporary files are purged in `finally` blocks to prevent disk space exhaustion.
- **Maintainability:** Modular separation of concerns into Controller, Service, DTO, Entity, and Repository layers.

### 4.3 Hardware, Runtime and Infrastructure Requirements

#### Development & Demonstration Environment:
- **Processor:** Intel Core i5 / AMD Ryzen 5 or higher (Minimum 4 cores recommended).
- **RAM:** Minimum 8 GB (16 GB recommended for running backend, frontend, and database concurrently).
- **Disk Storage:** Minimum 2 GB free SSD storage.
- **Operating System:** Windows 10/11, macOS, or Ubuntu Linux 20.04+.

#### Software Dependencies & Runtimes:
- **Java Runtime Environment:** JDK 17 LTS or higher (Verified compatible with JDK 25).
- **Node.js:** Node.js v18.0.0 or higher (Verified on v24.12.0) with npm.
- **Build Tool:** Apache Maven 3.9.x (Bundled via `mvn.cmd` wrapper).
- **Database:** H2 In-Memory Database (Embedded, zero configuration) or MySQL Server 8.0+.
- **Web Browser:** Google Chrome, Mozilla Firefox, Microsoft Edge, or Safari with modern ES6 support.

---

## CHAPTER 5 — TECHNOLOGY STACK & SELECTION RATIONALES

### 5.1 Backend Technologies

| Technology | Version | Architectural Role | Selection Rationale |
| :--- | :--- | :--- | :--- |
| **Java** | 17 (LTS) | Core Backend Language | Strong type safety, enterprise concurrency primitives, and rich AST parsing libraries. |
| **Spring Boot** | 3.2.4 | Application Framework | Rapid REST service creation, embedded Tomcat, unified configuration, and production readiness. |
| **Spring Security** | 6.x | Security Framework | Robust filter chains, method-level security, and seamless JWT integration. |
| **JJWT (io.jsonwebtoken)**| 0.11.5 | Token Management | Lightweight, secure HMAC-SHA512 token creation, parsing, and cryptographic verification. |
| **Spring Data JPA** | 3.2.4 | Data Access Layer | Automated repository generation, transaction management, and dialect portability. |
| **Hibernate Core** | 6.4.x | Object-Relational Mapping | Mature ORM engine providing schema synchronization and query generation. |
| **JavaParser Core** | 3.25.8 | Java AST Parsing | High-performance Java source code abstract syntax tree construction. |
| **OpenPDF (LibrePDF)** | 1.3.30 | PDF Report Compilation | Open-source, LGPL-licensed fork of iText capable of programmatic vector styling. |
| **Spring Mail** | 3.2.4 | SMTP Dispatcher | Standardized JavaMailSender abstraction for multi-part email attachments. |
| **Apache Commons IO** | 2.15.1 | File Utilities | High-performance directory cleaning, file copying, and line reading utilities. |

### 5.2 Frontend Technologies

| Technology | Version | Architectural Role | Selection Rationale |
| :--- | :--- | :--- | :--- |
| **React** | 18.2.0 | UI View Library | Component-driven declarative architecture with virtual DOM performance. |
| **Vite** | 5.4.21 | Build Tool & Dev Server | Lightning-fast Hot Module Replacement (HMR) and optimized Rollup bundling. |
| **Material UI (MUI)** | 5.15.14 | Component Design System | Comprehensive library of accessible, production-grade UI components. |
| **Emotion React/Styled** | 11.11.x| CSS-in-JS Engine | Dynamic styling engine powering Material UI components. |
| **Tailwind CSS** | 3.x | Utility CSS Framework | Rapid prototyping and custom responsive layout engineering. |
| **Recharts** | 2.12.3 | Data Visualization | Declarative, SVG-based charting library for quality score radars and bar charts. |
| **Lucide React** | 0.359.0 | Iconography | Lightweight, consistent SVG icon set for dashboard navigation. |
| **Axios** | 1.6.8 | HTTP Client | Promise-based HTTP client with global request/response interceptors. |
| **React Router DOM** | 6.22.3 | Client-Side Routing | Declarative nested routing with protected route authorization guards. |

### 5.3 Persistence Tier & Database Systems
- **H2 Database (v2.2.x):** Default embedded in-memory database (`jdbc:h2:mem:codepulsedb`). Enables zero-configuration setup for demonstrations and testing.
- **MySQL 8.0:** Enterprise production database (`application-mysql.yml`) with full transaction isolation, persistent indexing, and foreign key cascades.

### 5.4 Analysis, Reporting & AI Infrastructure
- **Google Gemini API (gemini-1.5-flash):** External Large Language Model utilized for interactive finding explanations and refactoring checklists.
- **CodePulse Offline Rules Engine:** Local fallback engine providing deterministic clean-code guidance when external AI connectivity is absent.

---

## CHAPTER 6 — SYSTEM ARCHITECTURE & DESIGN DIAGRAMS

### 6.1 Figure 1: Overall System Architecture

```mermaid
graph TD
    subgraph "Presentation Tier (Port 5173)"
        Browser["Modern Web Browser / Client"]
        ReactApp["React 18 + Vite SPA\n(MUI v5, Tailwind, Recharts)"]
        Browser <-->|HTTP / DOM Events| ReactApp
    end

    subgraph "API Gateway & Security Tier (Port 8085)"
        SecurityFilter["Spring Security Filter Chain\n(JwtAuthenticationFilter)"]
        RestControllers["REST Controllers\n(Auth, Projects, Analysis, Queue, CI/CD, Admin)"]
        ReactApp <-->|REST API + JWT Bearer| SecurityFilter
        SecurityFilter <--> RestControllers
    end

    subgraph "Core Business Logic & Orchestration"
        QueueMgr["AnalysisQueueManager\n(ThreadPoolTaskExecutor)"]
        AnalyzerSvc["CodeAnalyzerService\n(Multi-Language Static Engine)"]
        GateSvc["Quality Gate Governance\n(Threshold Evaluator)"]
        AiSvc["AiSuggestionService\n(Gemini 1.5 + Offline Fallback)"]
        PdfSvc["PdfReportService\n(OpenPDF Generator)"]
        MailSvc["EmailService\n(Spring Mail SMTP)"]
        AuditSvc["AuditService\n(Activity Logger)"]

        RestControllers -->|Enqueue Job| QueueMgr
        QueueMgr -->|Dispatch Worker| AnalyzerSvc
        AnalyzerSvc -->|Evaluate Criteria| GateSvc
        AnalyzerSvc -->|Generate Guidance| AiSvc
        AnalyzerSvc -->|Compile Report| PdfSvc
        AnalyzerSvc -->|Dispatch Notification| MailSvc
        RestControllers -->|Audit Operations| AuditSvc
    end

    subgraph "Persistence Tier"
        SpringData["Spring Data JPA / Hibernate ORM"]
        H2DB[("H2 In-Memory DB\n(Default Dev/Demo)")]
        MySQLDB[("MySQL 8.0 Server\n(Production Profile)")]

        RestControllers <--> SpringData
        AnalyzerSvc <--> SpringData
        AuditSvc <--> SpringData
        SpringData <-->|JDBC| H2DB
        SpringData -.->|JDBC Profile| MySQLDB
    end

    subgraph "External Integrations"
        GeminiAPI["Google Gemini AI API\n(generativelanguage.googleapis.com)"]
        SmtpServer["Enterprise SMTP Server\n(Port 25 / 587)"]
        CicdRunner["GitHub Actions / Jenkins\n(Webhook & Scan Trigger)"]

        AiSvc -.->|Redacted REST Call| GeminiAPI
        MailSvc -.->|MimeMessage| SmtpServer
        CicdRunner -->|Trigger Scan / Webhook| RestControllers
    end
```

### 6.2 Figure 2: Detailed Module Interaction Diagram

```mermaid
flowchart LR
    Upload["Project Upload\n(ZIP Archive)"] --> Extraction["Safe Extraction Engine\n(Zip Slip & Bomb Defense)"]
    Extraction --> Discovery["Source Code Discovery\n(Exclude target, node_modules)"]
    Discovery --> RulesEngine["Static Code Rules Engine"]
    
    subgraph "Rule Evaluation Categories"
        RulesEngine --> SecRules["Security Rules\n(SQLi, XSS, Secrets, Deserialization)"]
        RulesEngine --> CleanRules["Clean Code Rules\n(God Class, Long Method, Deep Nesting)"]
        RulesEngine --> RelRules["Reliability Rules\n(Empty Catch, Stream Leak, Null Pointer)"]
        RulesEngine --> PerfRules["Performance Rules\n(Console Logs, String Loops)"]
    end

    SecRules --> IssueCollector["Issue & Metric Normalization"]
    CleanRules --> IssueCollector
    RelRules --> IssueCollector
    PerfRules --> IssueCollector

    IssueCollector --> ScoreEngine["Quality Scoring & Debt Calculation"]
    ScoreEngine --> GateEngine["Quality Gate Evaluator\n(Compare against QualityGateConfig)"]
    GateEngine --> Database["Persist Analysis & Issues\n(AnalysisRepository, IssueRepository)"]

    Database --> AiModule["AI Assistant & Secret Redactor"]
    AiModule --> PdfModule["OpenPDF Document Generator"]
    PdfModule --> Dispatch["Dispatch Engine\n(In-App Notification & SMTP Email)"]
```

### 6.3 Figure 3: Data Flow Diagrams (Context & Level 1)

#### Context Diagram (Level 0 DFD):
```mermaid
flowchart TD
    User((Developer / PM / Admin))
    CICD((CI/CD Pipeline Agent))
    System[[CodePulse Quality Assurance System]]
    EmailSystem((SMTP Mail Server))
    GeminiService((Google Gemini Cloud))

    User -->|1. Credentials & Source ZIP| System
    CICD -->|2. Webhook & Scan Trigger| System
    System -->|3. Dashboard Analytics & PDF Reports| User
    System -->|4. Quality Gate Exit Code (0/1)| CICD
    System -->|5. Audit Report Email with PDF| EmailSystem
    System -->|6. Redacted Code Prompts| GeminiService
    GeminiService -->|7. Remediation Suggestions| System
```

#### Level 1 Data Flow Diagram:
```mermaid
flowchart TD
    User((User)) -->|Upload ZIP| P1[1.0 Ingest & Validate Archive]
    P1 -->|Save File| D1[(uploads/ Storage)]
    P1 -->|Create Record| D2[(projects Table)]
    P1 -->|Create Job| D3[(review_jobs Table)]

    D3 -->|Dequeue Job| P2[2.0 Extract & Inspect Source Code]
    P2 -->|Inspect Lines| P3[3.0 Run Static Analysis Rules]
    P3 -->|Store Findings| D4[(issues Table)]

    P3 -->|Calculate Metrics| P4[4.0 Compute Scores & Evaluate Gate]
    P4 -->|Store Results| D5[(analysis Table)]
    D5 -->|Update Status| D2

    D4 -->|Extract Snippets| P5[5.0 Redact Secrets & Fetch AI Guidance]
    P5 -->|AI Recommendations| P6[6.0 Generate PDF Audit Report]
    P6 -->|Save Document| D6[(reports/ Storage)]
    P6 -->|Trigger Email| P7[7.0 Dispatch Notifications]
    P7 -->|Record Delivery| D7[(email_deliveries Table)]
    P7 -->|Insert Alert| D8[(notifications Table)]
```

### 6.4 Figure 4: System Workflow Flowchart

```mermaid
flowchart TD
    Start([User Initiates Review]) --> AuthCheck{Authenticated?}
    AuthCheck -- No --> Login[Redirect to /login]
    AuthCheck -- Yes --> SelectProject[Select or Upload Project ZIP]

    SelectProject --> UploadZip[POST /api/projects/upload]
    UploadZip --> ValidateZip{Valid .ZIP Archive?}
    ValidateZip -- No --> RejectUpload[Return HTTP 400 Bad Request]
    ValidateZip -- Yes --> StoreArchive[Store in uploads/ & Create ReviewJob]

    StoreArchive --> QueueJob[Submit to AnalysisQueueManager]
    QueueJob --> WorkerPick[Worker Thread Picks Job]
    
    WorkerPick --> ExtractStep[Extract Archive with Zip Slip & Bomb Defense]
    ExtractStep --> FilterFiles[Filter Source Code Files]
    FilterFiles --> AnalyzeLoop[Analyze Code Line by Line via Rules Engine]

    AnalyzeLoop --> ScoreCalc[Compute 7 Dimension Scores & Tech Debt]
    ScoreCalc --> GateCheck{Meets Quality Gate Rules?}
    GateCheck -- Yes --> GatePass[Mark Quality Gate: PASSED]
    GateCheck -- No --> GateFail[Mark Quality Gate: FAILED]

    GatePass --> RedactSecrets[Scrub Code Snippets via Regex]
    GateFail --> RedactSecrets

    RedactSecrets --> AiStep[Fetch AI Architectural Recommendations]
    AiStep --> PdfGen[Generate Publication PDF Report via OpenPDF]
    PdfGen --> EmailSend[Dispatch SMTP Email with PDF Attachment]
    EmailSend --> NotifCreate[Create In-App Dashboard Notification]
    NotifCreate --> CleanWorkspace[Scrub Extracted Temporary Files]
    CleanWorkspace --> Complete([Review Complete - Status: COMPLETED])
```

### 6.5 Sequence Diagrams

#### Sequence 1: Code Scan Execution Lifecycle
```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer
    participant Client as React Dashboard
    participant API as ProjectController
    participant Queue as AnalysisQueueManager
    participant Engine as CodeAnalyzerService
    participant AI as AiSuggestionService
    participant PDF as PdfReportService
    participant DB as Relational Database

    Dev->>Client: Selects project.zip & clicks Upload
    Client->>API: POST /api/projects/upload (multipart)
    API->>DB: Save Project & ReviewJob (QUEUED)
    API->>Queue: submitProjectJob(jobId)
    API-->>Client: Return ProjectDto (Status: QUEUED)
    
    Queue->>Engine: analyzeJob(jobId) in background thread
    Engine->>DB: Update ReviewJob (PROCESSING, 10%)
    Engine->>Engine: Extract ZIP (Zip Slip & Bomb checked)
    Engine->>DB: Update ReviewJob (PROCESSING, 55%)
    Engine->>Engine: Run Multi-Language Static Rules
    Engine->>Engine: Compute Scores & Evaluate Quality Gate
    Engine->>DB: Save Analysis & Issues entities
    
    Engine->>AI: generateSuggestions(analysis)
    AI->>AI: redactSecrets(codeSnippets)
    AI-->>Engine: Return Remediation Guidance
    
    Engine->>PDF: generatePdfReport(project, analysis, suggestions)
    PDF-->>Engine: ByteArrayInputStream (PDF stream)
    Engine->>DB: Save CodeReviewReport & Notification
    Engine->>DB: Update ReviewJob (COMPLETED, 100%)
    Client->>API: Polling /api/analysis/queue
    API-->>Client: Returns COMPLETED (Score: 92/100, Gate: PASSED)
```

#### Sequence 2: Interactive AI Finding Remediation
```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer
    participant UI as Finding Details Drawer
    participant API as AnalysisController
    participant AI as AiSuggestionService
    participant Ext as Google Gemini API

    Dev->>UI: Clicks "Ask AI" on SQL Injection finding
    UI->>API: POST /api/analysis/ai/ask/{issueId} (Question payload)
    API->>AI: askAiAboutFinding(issueId, question)
    AI->>AI: Extract code snippet & execute redactSecrets()
    alt GEMINI_API_KEY Configured
        AI->>Ext: POST generativelanguage.googleapis.com (Redacted prompt)
        Ext-->>AI: HTTP 200 OK (LLM Markdown Explanation)
        AI-->>API: Map with Gemini explanation
    else Key Absent or API Error
        AI-->>API: Map with Built-in Heuristic Architectural Guide
    end
    API-->>UI: Return JSON response
    UI-->>Dev: Renders interactive remediation checklist & corrected code
```

### 6.6 Physical Deployment Architecture
In a standard production deployment, CodePulse is packaged into two modular containers or host processes:
1. **Frontend Host:** Nginx web server or Node.js runtime hosting the pre-compiled static assets (`dist/`), reverse-proxying `/api` requests to the application server.
2. **Backend Application Host:** OpenJDK 17 runtime executing `codepulse-backend-1.0.0.jar`, connected via JDBC to a dedicated MySQL 8.0 server over TLS. Storage volumes are allocated for persistent uploads (`uploads/`) and generated PDF reports (`reports/`).

---

## CHAPTER 7 — DETAILED MODULE IMPLEMENTATION

### 7.1 Authentication & Role-Based Authorization
Security in CodePulse is implemented in `SecurityConfig.java`, `JwtTokenProvider.java`, and `JwtAuthenticationFilter.java`.

#### Password Hashing & Security Filter Chain:
The system configures a stateless security filter chain using `BCryptPasswordEncoder` (strength 10):
```java
// backend/src/main/java/com/codepulse/config/SecurityConfig.java
@Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        .csrf(AbstractHttpConfigurer::disable)
        .cors(cors -> cors.configurationSource(corsConfigurationSource()))
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/auth/**", "/api/reports/download/**", "/h2-console/**", "/error", "/api/public/**", "/api/cicd/**").permitAll()
            .requestMatchers("/api/admin/**").hasAnyRole("ADMIN", "PROJECT_MANAGER")
            .anyRequest().authenticated()
        )
        .headers(headers -> headers.frameOptions(frame -> frame.disable()));

    http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
    return http.build();
}
```

#### JWT Token Provider:
Tokens are signed with a 256-bit secret key using HMAC-SHA512. The token stores the subject email, user display name, and granted authority:
```java
// backend/src/main/java/com/codepulse/config/JwtTokenProvider.java
public String generateToken(Authentication authentication) {
    User userPrincipal = (User) authentication.getPrincipal();
    Date now = new Date();
    Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

    return Jwts.builder()
            .setSubject(userPrincipal.getEmail())
            .claim("role", userPrincipal.getRole().name())
            .claim("name", userPrincipal.getName())
            .setIssuedAt(now)
            .setExpiration(expiryDate)
            .signWith(getSigningKey(), SignatureAlgorithm.HS512)
            .compact();
}
```

### 7.2 Project Management & Archive Extraction Engine
Implemented in `ProjectController.java` and `CodeAnalyzerService.java`. When an archive is uploaded, the controller validates the file extension and sanitizes the base filename:
```java
// backend/src/main/java/com/codepulse/controller/ProjectController.java
String safeBaseName = originalFilename.replaceAll("[^a-zA-Z0-9_\\-\\.]", "_");
String fileName = System.currentTimeMillis() + "_" + safeBaseName;
Path targetPath = Paths.get(uploadDir, fileName);
Files.copy(file.getInputStream(), targetPath);
```

#### Safe Extraction with Zip Slip & Zip Bomb Prevention:
```java
// backend/src/main/java/com/codepulse/service/CodeAnalyzerService.java
File newFile(File destinationDir, ZipEntry zipEntry) throws IOException {
    File destFile = new File(destinationDir, zipEntry.getName());
    String destDirPath = destinationDir.getCanonicalPath();
    String destFilePath = destFile.getCanonicalPath();

    if (!destFilePath.startsWith(destDirPath + File.separator)) {
        throw new IOException("Security Error: Archive entry is outside of target dir (Zip Slip attempt): " + zipEntry.getName());
    }
    return destFile;
}
```
The extraction loop actively limits entry counts to `MAX_ZIP_ENTRIES = 5000` and enforces a cumulative uncompressed ceiling of `MAX_UNCOMPRESSED_SIZE_BYTES = 200 * 1024 * 1024` (200 MB).

### 7.3 Asynchronous Scan Queue & Worker Orchestration
Managed by `AnalysisQueueManager.java`. The service initializes a dedicated Spring `ThreadPoolTaskExecutor`:
```java
// backend/src/main/java/com/codepulse/service/AnalysisQueueManager.java
@PostConstruct
public void init() {
    executor = new ThreadPoolTaskExecutor();
    executor.setCorePoolSize(workerCount);
    executor.setMaxPoolSize(workerCount + 4);
    executor.setQueueCapacity(200);
    executor.setThreadNamePrefix("AnalysisWorker-");
    executor.initialize();
}
```
Jobs maintain real-time task messages (`"Extracting and validating archive..."`, `"Running static rules engine..."`, `"AI analysis in progress..."`). Safe cancellation allows long-running scans to be halted gracefully without leaving stranded file handles or zombie threads.

### 7.4 AI Remediation Service & Automated Secret Scrubbing
Implemented in `AiSuggestionService.java`. Before any code snippet is passed to an external LLM, it is scrubbed through a proprietary regular-expression redactor:
```java
// backend/src/main/java/com/codepulse/service/AiSuggestionService.java
public String redactSecrets(String code) {
    if (code == null) return "";
    String redacted = code.replaceAll("(?i)(sk-[a-zA-Z0-9_-]+)", "[REDACTED_API_KEY]");
    redacted = redacted.replaceAll("(?i)([a-zA-Z0-9_]*(password|passwd|pass|secret|apikey|token|private_key|client_secret)[a-zA-Z0-9_]*)\\s*[:=]\\s*[\"'][^\"']+[\"']", "$1=\"[REDACTED_SECRET]\"");
    redacted = redacted.replaceAll("(?i)(Bearer\\s+)[a-zA-Z0-9_\\-\\.]+", "$1[REDACTED_TOKEN]");
    redacted = redacted.replaceAll("AKIA[0-9A-Z]{16}", "AKIA[REDACTED_AWS_KEY]");
    redacted = redacted.replaceAll("(ghp_[a-zA-Z0-9]{36}|github_pat_[a-zA-Z0-9_]{82})", "[REDACTED_GITHUB_TOKEN]");
    return redacted;
}
```

### 7.5 Executive PDF Report Generation Service
Implemented in `PdfReportService.java` using the `com.lowagie.text` OpenPDF engine. The service dynamically generates an A4 document containing:
- Document title, version, branch, and developer metadata.
- Styled Quality Gate Outcome Banner (Green for `PASSED`, Red for `FAILED`).
- Six-dimension engineering score matrix table.
- Comprehensive findings inventory table with color-coded severity badges.
- AI architectural recommendations.
- Standard five-step developer remediation checklist.

### 7.6 Notification Engine & SMTP Dispatch Service
Implemented in `NotificationController.java` and `EmailService.java`. When an analysis completes, an in-app alert is generated with a color-coded type (`SUCCESS`, `WARNING`, `ERROR`). `EmailService` formats an HTML summary and attaches the generated PDF report via `MimeMessageHelper`.

### 7.7 CI/CD Pipeline Controller & Automation Webhooks
Implemented in `CiCdController.java`. The `/api/cicd/scan-trigger` endpoint accepts multipart code archives from automated CI runners and executes synchronous analysis, returning an explicit `exitCode` (`0` for PASS, `1` for FAIL) to halt breaking builds.

### 7.8 Administrative Telemetry & Audit Service
Implemented in `AdminController.java` and `AuditService.java`. The telemetry endpoint computes live JVM memory stats:
```java
// backend/src/main/java/com/codepulse/controller/AdminController.java
long maxMemory = runtime.maxMemory() / (1024 * 1024);
long totalMemory = runtime.totalMemory() / (1024 * 1024);
long freeMemory = runtime.freeMemory() / (1024 * 1024);
long usedMemory = totalMemory - freeMemory;
```
All major events (`PROJECT_UPLOADED`, `PROJECT_DELETED`, `QUALITY_GATE_UPDATED`) are persisted to `audit_logs` with timestamps and client IP addresses.

---

## CHAPTER 8 — SOURCE-CODE STATIC ANALYSIS ENGINE

### 8.1 Multi-Language Lexical & AST Discovery
The analysis engine in `CodeAnalyzerService.java` scans uploaded codebases without executing untrusted binaries. Supported extensions include:
`java`, `js`, `jsx`, `ts`, `tsx`, `py`, `cs`, `cpp`, `c`, `go`, `php`, `rb`, `html`, `css`, `json`, `yml`, `yaml`, `xml`, `properties`.

The engine automatically ignores non-application directories:
`node_modules`, `.git`, `target`, `build`, `dist`, `.idea`, `.vscode`, `vendor`, and `__pycache__`.

### 8.2 Security Vulnerability Rules Catalogue

1. **SQL Injection Vulnerability (`CWE-89`):**
   - *Severity:* `CRITICAL`
   - *Detection Logic:* Inspects dynamic SQL execution statements (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) joined via string concatenation (`+`), `concat()`, `.format()`, or Python f-strings.
   - *Remediation:* Parameterize queries using `PreparedStatement`, JPA Criteria, or typed ORM builders.

2. **Hardcoded Secrets & API Credentials (`CWE-798`):**
   - *Severity:* `CRITICAL`
   - *Detection Logic:* Matches variables named `password`, `secret`, `api_key`, `token`, `private_key`, or AWS key formats (`AKIA...`).
   - *Remediation:* Externalize sensitive keys to system environment variables or cloud secret managers.

3. **Insecure Deserialization (`CWE-502`):**
   - *Severity:* `CRITICAL`
   - *Detection Logic:* Identifies unvalidated object stream deserialization calls (`.readObject()`, `XMLDecoder`, `yaml.load()`, `pickle.loads()`).
   - *Remediation:* Use safe, structured data formats such as JSON with strict schema validation.

4. **Cross-Site Scripting (XSS) (`CWE-79`):**
   - *Severity:* `HIGH`
   - *Detection Logic:* Flags dangerous DOM injection methods (`dangerouslySetInnerHTML`, `innerHTML =`, `document.write(`, `$(...).html(`).
   - *Remediation:* Sanitize dynamic content via `DOMPurify` or use safe framework-native text bindings.

5. **Weak Cryptography & Deprecated Hashes (`CWE-327`):**
   - *Severity:* `HIGH`
   - *Detection Logic:* Flags deprecated hashing algorithms (`MD5`, `SHA-1`) and insecure cipher modes (`DES`, `AES/ECB`).
   - *Remediation:* Upgrade to `SHA-256`, `SHA-512`, or `AES-GCM` with authenticated encryption.

6. **Permissive CORS & Disabled CSRF (`CWE-942`):**
   - *Severity:* `MEDIUM`
   - *Detection Logic:* Matches wildcard origins (`Access-Control-Allow-Origin: *`) or disabled CSRF protections (`csrf().disable()`).
   - *Remediation:* Explicitly whitelist trusted origins and enforce CSRF tokens on state-changing endpoints.

### 8.3 Reliability & Resource Safety Rules

1. **Unclosed Resource Leak Danger (`CWE-772`):**
   - *Severity:* `CRITICAL`
   - *Detection Logic:* Flags instantiations of `FileInputStream`, `FileOutputStream`, `FileReader`, or `FileWriter` outside try-with-resources statements.
   - *Remediation:* Enclose stream allocations in `try (InputStream is = ...) { ... }`.

2. **Empty Catch Block Exception Suppression (`CWE-390`):**
   - *Severity:* `HIGH`
   - *Detection Logic:* Matches `catch (...) {}` blocks that swallow exceptions silently.
   - *Remediation:* Log full exception stack traces or rethrow wrapped runtime exceptions.

3. **Potential Null Pointer Dereference (`CWE-476`):**
   - *Severity:* `MEDIUM`
   - *Detection Logic:* Flags `.equals("constant")` calls invoked directly on variables rather than constants.
   - *Remediation:* Invert comparison to `"constant".equals(variable)` or use `Objects.equals(a, b)`.

### 8.4 Architectural & Clean Code Anti-Pattern Detection

1. **God Class Anti-Pattern (`CWE-1060`):**
   - *Severity:* `CRITICAL`
   - *Detection Logic:* Flags any source class exceeding 300 total lines of code.
   - *Remediation:* Decompose the class into smaller, modular components following the Single Responsibility Principle.

2. **Long Method Anti-Pattern (`CWE-1060`):**
   - *Severity:* `HIGH`
   - *Detection Logic:* Flags individual methods exceeding 40 lines.
   - *Remediation:* Extract logical method subsections into private helper functions.

3. **Deep Nesting Anti-Pattern (`CWE-1075`):**
   - *Severity:* `HIGH`
   - *Detection Logic:* Tracks block indentation depth `{` and flags depths exceeding 4 nested levels.
   - *Remediation:* Apply guard clauses and early return statements to flatten control flow.

4. **High Expression Complexity (`CWE-1075`):**
   - *Severity:* `MEDIUM`
   - *Detection Logic:* Flags boolean expressions containing more than 4 logical operators (`&&`, `||`).
   - *Remediation:* Break compound boolean expressions into well-named boolean variables.

### 8.5 Performance & Standards Rules

1. **Inefficient String Concatenation in Loops (`CWE-400`):**
   - *Severity:* `MEDIUM`
   - *Detection Logic:* Detects `+=` string concatenation executed inside iterative loop blocks.
   - *Remediation:* Use `StringBuilder` or `StringBuffer` to prevent quadratic memory reallocations.

2. **Console Logging in Production (`CWE-532`):**
   - *Severity:* `LOW`
   - *Detection Logic:* Matches `System.out.println()`, `console.log()`, or Python `print()`.
   - *Remediation:* Replace direct standard out writes with structured SLF4J / Logger instances.

3. **Wildcard Imports (`CWE-1078`):**
   - *Severity:* `LOW`
   - *Detection Logic:* Matches wildcard package imports (`import java.util.*;`).
   - *Remediation:* Replace with explicit class imports to avoid namespace collisions.

4. **Magic Numbers (`CWE-1093`):**
   - *Severity:* `MEDIUM`
   - *Detection Logic:* Detects undocumented numeric literals (> 100) embedded directly in business logic.
   - *Remediation:* Extract numbers into named static constants.

5. **Poor Naming Conventions (`CWE-1093`):**
   - *Severity:* `LOW`
   - *Detection Logic:* Flags single-character variable names or generic placeholders (`foo`, `bar`, `temp`, `dummy`).
   - *Remediation:* Rename variables to descriptive domain-specific nouns.

6. **Dead Code / Unused Variables (`CWE-1164`):**
   - *Severity:* `LOW`
   - *Detection Logic:* Flags declared variables that appear only once in the entire file.
   - *Remediation:* Remove unused variable declarations to improve codebase clarity.

### 8.6 Comparative Analysis of Assurance Methodologies
Static analysis represents a distinct trade-off in the verification spectrum:
- **Static Analysis (CodePulse):** Fast, non-destructive, full-codebase coverage without execution. May report false positives when dynamic sanitization occurs out of scope.
- **Dynamic Testing (DAST):** Tests running applications via black-box fuzzing. High accuracy for exploitable vulnerabilities, but cannot identify maintainability debt or exact source lines.
- **AI-Generated Reviews:** Synthesizes high-level architectural feedback, but exhibits non-deterministic outputs and hallucinations if ungrounded.
- **Human Code Review:** Essential for validating business intent, but unsuited for repetitive syntactic and cryptographic audits.

---

## CHAPTER 9 — QUALITY SCORING ALGORITHM & QUALITY GATES

### 9.1 Mathematical Scoring Formulation
CodePulse calculates scores using deterministic mathematical formulas grounded in detected finding counts. Let $C$, $H$, $M$, and $L$ represent the counts of detected `CRITICAL`, `HIGH`, `MEDIUM`, and `LOW` findings respectively.

#### Overall Composite Quality Score ($S_{\text{overall}}$):
$$S_{\text{overall}} = \max\Big(30, \; 100 - (15C + 8H + 3M + 1L)\Big)$$

#### Security Score ($S_{\text{security}}$):
$$S_{\text{security}} = \max\Big(25, \; 100 - (20C + 10H)\Big)$$

#### Maintainability Score ($S_{\text{maintainability}}$):
$$S_{\text{maintainability}} = \max\Big(35, \; 100 - (10H + 5M)\Big)$$

#### Reliability Score ($S_{\text{reliability}}$):
$$S_{\text{reliability}} = \max\Big(30, \; 100 - (15C + 8H + 4M)\Big)$$

#### Performance Score ($S_{\text{performance}}$):
$$S_{\text{performance}} = \max\Big(45, \; 100 - (10C + 5H + 2M)\Big)$$

#### Readability Score ($S_{\text{readability}}$):
$$S_{\text{readability}} = \max\Big(40, \; 100 - (4M + 2L)\Big)$$

#### Complexity Score ($S_{\text{complexity}}$):
$$S_{\text{complexity}} = \max\Big(30, \; 100 - (8H + 4M)\Big)$$

### 9.2 Technical Debt Estimation Formula
Technical debt represents the estimated human engineering time required to remediate all detected findings:
$$\text{Debt}_{\text{minutes}} = (240 \times C) + (120 \times H) + (45 \times M) + (15 \times L)$$
$$\text{Debt}_{\text{hours}} = \frac{\text{Debt}_{\text{minutes}}}{60}$$

- Each `CRITICAL` finding contributes **4.0 engineering hours** (240 minutes).
- Each `HIGH` finding contributes **2.0 engineering hours** (120 minutes).
- Each `MEDIUM` finding contributes **45 engineering minutes**.
- Each `LOW` finding contributes **15 engineering minutes**.

### 9.3 Quality Gate Governance Evaluation Engine
Quality Gates are evaluated by `CodeAnalyzerService.evaluateQualityGate()`. A project achieves a `PASSED` status if and only if **all** configured gate predicates evaluate to true:

$$\text{GatePassed} \iff \begin{cases} 
C \le \text{Threshold}_{\text{maxCritical}} \\ 
H \le \text{Threshold}_{\text{maxHigh}} \\ 
S_{\text{overall}} \ge \text{Threshold}_{\text{minOverall}} \\ 
S_{\text{security}} \ge \text{Threshold}_{\text{minSecurity}} 
\end{cases}$$

#### Default Enterprise Policy:
- Maximum Critical Issues: **0**
- Maximum High Issues: **2**
- Minimum Overall Score: **75 / 100**
- Minimum Security Score: **80 / 100**
- Maximum Technical Debt: **8 Hours**

If any condition is violated, the project is marked `FAILED`, the specific failure reasons are recorded in `analysis.quality_gate_details`, an alert is posted, and CI/CD pipelines receive an exit code of `1`.

### 9.4 Recommended Future Adaptive Scoring Models
While the current linear deduction model provides deterministic predictability, a future release can incorporate non-linear density scaling:
$$D_{\text{defect}} = \frac{1000 \times (15C + 8H + 3M + L)}{\text{Lines of Code}}$$
$$S_{\text{adaptive}} = 100 \times e^{-k \cdot D_{\text{defect}}}$$
This formulation prevents small utility scripts from being penalized at the same rate as massive enterprise repositories.

---

## CHAPTER 10 — DATABASE ARCHITECTURE & DATA DICTIONARY

### 10.1 Relational Architecture & Entity-Relationship Schema
CodePulse utilizes a clean 12-table relational schema. The schema is defined in `backend/src/main/resources/schema_mysql.sql` and mapped via JPA entity annotations.

Refer to [Database_Documentation.md](file:///e:/CodePulse/docs/Database_Documentation.md) for the complete Mermaid ER diagram and table schemas.

### 10.2 Comprehensive Table Specifications
1. **`users`:** Stores accounts, BCrypt passwords, display names, and roles (`DEVELOPER`, `PROJECT_MANAGER`, `ADMIN`).
2. **`quality_gate_configs`:** Stores configurable policy thresholds and the `is_default` flag.
3. **`projects`:** Stores registered repositories, technology stacks, storage file paths, versions, and quality gate outcomes.
4. **`review_jobs`:** Manages the scan queue, tracking progress percentages, queue positions, and lifecycle states.
5. **`analysis`:** Stores 7-dimension quality scores, technical debt minutes, gate pass/fail flags, LOC, and scanned file counts.
6. **`issues`:** Stores individual findings with CWE tags, file names, line numbers, code snippets, status, and assigned developers.
7. **`issue_comments`:** Stores threaded discussion comments on findings.
8. **`code_review_reports`:** Caches executive review metrics and paths to generated PDF reports.
9. **`email_deliveries`:** Manages SMTP delivery status (`PENDING`, `SENDING`, `SENT`, `FAILED`) and retry counters.
10. **`reports`:** Legacy mapping table maintaining project-to-PDF file associations.
11. **`notifications`:** User alert inbox storing scan outcomes and unread badges.
12. **`audit_logs`:** Immutable audit trail capturing operations, timestamps, user IDs, and client IP addresses.

### 10.3 Cascade Constraints, Foreign Keys and Indexing
- **`ON DELETE CASCADE`:** Applied to `projects`, `review_jobs`, `analysis`, `issues`, `issue_comments`, `code_review_reports`, `email_deliveries`, `reports`, and `notifications`. Deleting a project safely purges all associated scan artifacts.
- **`ON DELETE SET NULL`:** Applied to `issues.assigned_to_id` and `audit_logs.user_id` to preserve historical integrity if a user account is deleted.
- **Indexes:** Configured on `users.email`, `projects.user_id`, `projects.status`, `review_jobs.status`, `issues.severity`, `issues.status`, and `audit_logs.timestamp`.

---

## CHAPTER 11 — REST API ARCHITECTURE

### 11.1 API Structure & Security Conventions
CodePulse exposes a stateless RESTful architecture under `/api`. All endpoints except registration, login, and CI/CD webhooks require a valid `Authorization: Bearer <JWT>` header. Standard HTTP status codes are strictly enforced:
- `200 OK`: Successful operation with JSON response body.
- `400 Bad Request`: Validation failure or unsupported archive.
- `401 Unauthorized`: Missing, expired, or invalid JWT token.
- `403 Forbidden`: Insufficient role permissions.
- `404 Not Found`: Target resource does not exist.
- `500 Internal Server Error`: Unhandled server exception.

### 11.2 Endpoint Matrix by Controller
The verified backend implementation provides **28 distinct REST endpoints** across 8 controllers:

| Controller | HTTP Method | Route | Description | Auth Requirement |
| :--- | :--- | :--- | :--- | :--- |
| `AuthController` | `POST` | `/api/auth/register` | Register new user account | Public |
| `AuthController` | `POST` | `/api/auth/login` | Authenticate & issue JWT | Public |
| `AuthController` | `GET` | `/api/auth/profile` | Get current user profile | Authenticated |
| `ProjectController` | `POST` | `/api/projects/upload` | Upload single project ZIP | Authenticated |
| `ProjectController` | `POST` | `/api/projects/bulk-upload` | Bulk upload multiple ZIPs | Authenticated |
| `ProjectController` | `GET` | `/api/projects` | List projects for user/role | Authenticated |
| `ProjectController` | `GET` | `/api/projects/{id}` | Get project details | Authenticated |
| `ProjectController` | `DELETE` | `/api/projects/{id}` | Delete project & cascade | Authenticated |
| `AnalysisController`| `POST` | `/api/analysis/analyze/{projectId}` | Synchronous project scan | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/{id}` | Get analysis metrics | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/project/{projectId}` | Get analysis by project ID | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/issues/{analysisId}` | List findings for analysis | Authenticated |
| `AnalysisController`| `PUT` | `/api/analysis/issues/{id}/status` | Update finding status | Authenticated |
| `AnalysisController`| `PUT` | `/api/analysis/issues/{id}/assign` | Assign issue to developer | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/issues/{id}/comments` | List issue comments | Authenticated |
| `AnalysisController`| `POST` | `/api/analysis/issues/{id}/comments` | Add comment to issue | Authenticated |
| `AnalysisController`| `POST` | `/api/analysis/ai/ask/{issueId}` | Interactive AI assistant | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/security` | OWASP security analytics | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/analytics` | Overall quality analytics | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/dashboard` | Main dashboard counters | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/queue` | List scan queue jobs | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/queue/job/{jobId}` | Get review job status | Authenticated |
| `AnalysisController`| `POST` | `/api/analysis/queue/cancel/{id}` | Cancel review job | Authenticated |
| `AnalysisController`| `POST` | `/api/analysis/queue/retry/{id}` | Retry review job | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/queue/report/download/{id}`| Download generated PDF | Authenticated |
| `AnalysisController`| `GET` | `/api/analysis/queue/reports` | List completed reports | Authenticated |
| `CiCdController` | `POST` | `/api/cicd/webhook/{projectId}` | Git push webhook trigger | Public / Token |
| `CiCdController` | `POST` | `/api/cicd/scan-trigger` | Pipeline scan runner | Public |
| `CiCdController` | `GET` | `/api/cicd/templates/github-actions` | Download GitHub YAML | Public |
| `CiCdController` | `GET` | `/api/cicd/templates/jenkinsfile` | Download Jenkinsfile | Public |
| `QualityGateController`| `GET` | `/api/quality-gates` | List all quality gates | Authenticated |
| `QualityGateController`| `POST` | `/api/quality-gates` | Create/update quality gate | Admin / PM |
| `QualityGateController`| `PUT` | `/api/quality-gates/{id}/default` | Set default quality gate | Admin / PM |
| `NotificationController`| `GET`| `/api/notifications` | List user notifications | Authenticated |
| `NotificationController`| `GET`| `/api/notifications/unread-count` | Get unread badge count | Authenticated |
| `NotificationController`| `PUT`| `/api/notifications/{id}/read` | Mark alert as read | Authenticated |
| `NotificationController`| `PUT`| `/api/notifications/read-all` | Mark all alerts as read | Authenticated |
| `AdminController` | `GET` | `/api/admin/workers` | Get thread worker status | Admin / PM |
| `AdminController` | `GET` | `/api/admin/users` | List all users | Admin / PM |
| `AdminController` | `DELETE`| `/api/admin/users/{id}` | Delete user account | Admin Only |
| `AdminController` | `GET` | `/api/admin/system-health` | JVM heap & CPU telemetry | Admin / PM |
| `AdminController` | `GET` | `/api/admin/audit-logs` | Query audit trail | Admin / PM |
| `ReportController` | `GET` | `/api/reports/download/{projectId}` | Legacy report download | Authenticated |

Refer to [API_Documentation.md](file:///e:/CodePulse/docs/API_Documentation.md) for full request/response schemas and JSON payloads.

---

## CHAPTER 12 — USER INTERFACE & INTERACTIVE DASHBOARDS

### 12.1 Design Philosophy & Component Architecture
The CodePulse frontend is designed around clean information hierarchy, rapid responsiveness, and accessible typography. Built using React 18 and Material UI v5, it provides dark/light theme switching, responsive grid layouts, and interactive Recharts data visualizations.

### 12.2 Implemented Screen Breakdown

1. **Public Landing Page (`/`):** Hero banner, value proposition highlights, feature summaries, dynamic platform architecture overview, and calls to action.
2. **Public Informational Pages (`/about`, `/features`, `/pricing`, `/contact`):** Institutional information, capability breakdown, tier comparisons, and contact forms.
3. **Authentication Portal (`/login`, `/register`):** Clean card layout with real-time field validation, demo account credentials helper, and role assignment.
4. **Developer Main Dashboard (`/dashboard`):** Top metric cards (Total Projects, Reviews Completed, In Queue, Failed Scans), quality health radar chart, severity breakdown bar chart, and recent uploads table.
5. **Project Repository (`/dashboard/projects`):** Searchable and filterable data grid listing all uploaded projects, Git branches, commit hashes, quality gate badges, and direct re-scan triggers.
6. **Code Upload Studio (`/dashboard/upload`):** Drag-and-drop file upload zone supporting single and bulk ZIP ingestion with metadata inputs (Project Name, Language, Version, Git URL, Branch).
7. **Scan Queue Monitor (`/dashboard/queue`):** Real-time monitoring table with animated progress bars, live processing step status, cancel/retry action buttons, and direct PDF download links.
8. **Code Review Results & Findings (`/dashboard/analysis/:id`):** 
   - Top Quality Gate Banner (PASSED/FAILED with detailed rule violations).
   - Six circular score gauges (Maintainability, Security, Reliability, Performance, Readability, Complexity).
   - Findings table with file/line markers, CWE tags, and status dropdowns (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `ACCEPTED_RISK`).
   - Collapsible contextual code viewer highlighting the offending line.
   - Interactive **Ask AI** remediation modal.
9. **Security Analysis (`/dashboard/security`):** OWASP Top 10 breakdown, CWE distribution charts, and dedicated security defect filtering.
10. **Code Quality Analytics (`/dashboard/analytics`):** Cumulative technical debt hours counter, quality gate pass rate trends, language distribution pie chart, and project quality matrix.
11. **Team & Developer Management (`/dashboard/team`):** Developer directory, assigned finding counters, and team workload distribution.
12. **CI/CD Integration Hub (`/dashboard/cicd`):** Webhook generator, curl execution commands, and interactive copy/download buttons for GitHub Actions and Jenkinsfile templates.
13. **Settings & System Health (`/dashboard/settings`):** Quality Gate threshold editor, JVM memory consumption gauges, CPU processor telemetry, and searchable audit activity logs.

---

## CHAPTER 13 — SECURITY ARCHITECTURE & THREAT MITIGATIONS

### 13.1 Untrusted Archive Defense: Zip Slip & Zip Bomb Mitigations
Code execution platforms that accept user-uploaded ZIP archives are vulnerable to severe file-system attacks. CodePulse implements two defensive safeguards:
- **Zip Slip Defense:** Every entry in an uploaded ZIP is validated via `newFile()` in `CodeAnalyzerService.java`. The canonical destination path is compared against the canonical destination directory. If `destFilePath` does not start with `destDirPath + File.separator`, an `IOException` is thrown immediately, preventing malicious archives from overwriting system binaries or startup scripts.
- **Zip Bomb Defense:** The extraction loop tracks entry counts and cumulative uncompressed bytes. If entry counts exceed 5,000 or decompressed bytes exceed 200 MB, decompression halts and an exception is raised, protecting against denial of service.

### 13.2 Source Code Confidentiality & AI Secret Redaction
To protect organizational intellectual property and sensitive credentials:
- Scanned source code is analyzed locally via AST and regex matchers without being transmitted to external servers.
- When a user consults the AI assistant, `AiSuggestionService.redactSecrets()` scrubs all API keys, AWS credentials, Bearer tokens, and database passwords before making an outbound request to Google Gemini.
- If external AI connectivity is absent or credentials are missing, the system falls back to its local, deterministic rules engine.

### 13.3 Network, Session & Access Security
- **Stateless Sessions:** No session state is maintained in server memory; all authorization relies on cryptographically signed JWT tokens.
- **Cross-Origin Resource Sharing (CORS):** Strict CORS configuration restricts permitted methods (`GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`, `PATCH`).
- **Temporary Workspace Purging:** Extracted temporary source workspaces are aggressively scrubbed from disk following analysis completion via `FileUtils.deleteQuietly()`.

---

## CHAPTER 14 — VERIFICATION, TESTING & EMPIRICAL RESULTS

### 14.1 Unit Testing Execution & Surefire Verification
The backend test suite was executed via Apache Maven Surefire:
```cmd
cd /d e:\CodePulse\backend
.\mvn.cmd test
```

#### Surefire Test Execution Summary:
- `AiSuggestionServiceTest`: 1 test run, 0 failures, 0 errors, 0 skipped (0.166 s)
  - `testSecretRedaction`: Verified that API keys (`sk-...`) and database passwords are automatically replaced with `[REDACTED_...]` placeholders.
- `CodeAnalyzerServiceTest`: 3 tests run, 0 failures, 0 errors, 0 skipped (0.142 s)
  - `testDetectSecurityVulnerabilitiesInJavaFile`: Verified that SQL injection (`CWE-89`), hardcoded AWS keys (`CWE-798`), and XSS (`CWE-79`) are accurately identified.
  - `testQualityGateEvaluation`: Verified that critical findings cause immediate Quality Gate failure.
  - `testZipSlipRejection`: Verified that malicious entries (`../../evil.sh`) throw an `IOException`.
- **Total Test Results:** **4 Tests Run, 4 Passed, 0 Failures, 0 Errors.** Build status: **SUCCESS** (Total execution time: 8.801 s).

### 14.2 Frontend Bundle Verification
The production frontend build was compiled using Vite:
```cmd
cd /d e:\CodePulse\frontend
npm.cmd run build
```
The build transformed 3,209 modules and compiled clean minified production bundles (`dist/assets/index-*.js`, `dist/assets/index-*.css`) in 12.36 seconds with **zero syntax or module resolution errors**.

### 14.3 Empirical Audit: Vulnerable E-Commerce Project
To empirically validate the multi-language static analysis engine, the pre-packaged archive `sample-projects/vulnerable-ecommerce.zip` was audited.

#### Audit Inventory:
1. `OrderController.java`:
   - Line 11: Hardcoded AWS Secret (`CWE-798`) — **CRITICAL**
   - Line 12: Hardcoded Database Password (`CWE-798`) — **CRITICAL**
   - Line 22: SQL Injection via Dynamic String Concatenation (`CWE-89`) — **CRITICAL**
   - Line 27: Empty Catch Block Exception Suppression (`CWE-390`) — **HIGH**
   - Line 35: Cross-Site Scripting (XSS) (`CWE-79`) — **HIGH**
   - Line 44: Deep Nesting Anti-Pattern (5 levels) (`CWE-1075`) — **HIGH**
   - Line 45: Magic Number Literal `450.0` (`CWE-1093`) — **MEDIUM**
2. `PaymentService.java`:
   - Line 11: Deprecated Cryptographic Hash MD5 (`CWE-327`) — **HIGH**
   - Line 19: Insecure Deserialization of Untrusted Byte Stream (`CWE-502`) — **CRITICAL**

#### Empirical Metrics:
- **Total Files Scanned:** 2 files (73 lines of code).
- **Findings Detected:** 9 issues (4 Critical, 4 High, 1 Medium, 0 Low).
- **Calculated Quality Scores:** Overall: **30/100**, Security: **25/100**, Maintainability: **55/100**, Reliability: **30/100**, Performance: **45/100**, Complexity: **64/100**, Readability: **96/100**.
- **Calculated Technical Debt:** **1,485 minutes (24 hours 45 minutes)**.
- **Quality Gate Outcome:** **FAILED** (Violated critical issue threshold: 4 > 0; violated minimum overall score: 30 < 75; violated security score: 25 < 80).
- **Deliverables Produced:** Executive PDF report saved to `reports/`; email notification dispatched.

Refer to [Testing_and_Results.md](file:///e:/CodePulse/docs/Testing_and_Results.md) for full execution logs and reproducible commands.

---

## CHAPTER 15 — DISCUSSION & COMPARATIVE EVALUATION

### 15.1 Evaluation of Detected Vulnerabilities
The empirical test against `vulnerable-ecommerce.zip` demonstrated complete recall (100% detection rate) across all injected defect categories. The static analyzer successfully identified deep architectural defects (deep nesting and empty catch blocks) alongside severe security vulnerabilities (SQL injection and insecure deserialization).

### 15.2 Quality Gate Enforcement in Continuous Delivery
The integration of deterministic Quality Gate rules directly into CI/CD pipelines eliminates subjective human bias. By returning an explicit non-zero exit code (`exitCode: 1`) upon gate failure, CodePulse prevents vulnerable pull requests from merging into production branches, successfully operationalizing the "shift-left" security paradigm.

---

## CHAPTER 16 — INSTALLATION, CONFIGURATION & DEPLOYMENT GUIDE

### 16.1 System Prerequisites
- Java JDK 17 or higher (Java 17, 21, or 25).
- Node.js v18.0.0 or higher with npm.
- Git CLI.
- (Optional) MySQL Server 8.0+.

### 16.2 Backend Installation & Configuration
1. Open a Command Prompt or Terminal and navigate to the backend directory:
   ```cmd
   cd /d e:\CodePulse\backend
   ```
2. Build and start the backend service using the bundled Maven wrapper:
   ```cmd
   .\mvn.cmd spring-boot:run
   ```
   *Alternatively, double-click `e:\CodePulse\run-backend.cmd`.*
3. Verify backend availability:
   - **API Base:** `http://localhost:8085/api`
   - **H2 Database Console:** `http://localhost:8085/h2-console`  
     *JDBC URL:* `jdbc:h2:mem:codepulsedb` | *User:* `sa` | *Password:* *(empty)*

### 16.3 Frontend Installation & Configuration
1. Open a second Command Prompt or Terminal:
   ```cmd
   cd /d e:\CodePulse\frontend
   ```
2. Start the Vite development server:
   ```cmd
   npm.cmd run dev
   ```
   *Alternatively, double-click `e:\CodePulse\run-frontend.cmd`.*
3. Open a browser and navigate to:
   - **Frontend Application:** `http://localhost:5173`

### 16.4 Production MySQL Migration
To switch from in-memory H2 to production MySQL 8.0:
1. Log in to MySQL and execute the schema creation script:
   ```sql
   CREATE DATABASE IF NOT EXISTS codepulse_db;
   USE codepulse_db;
   SOURCE e:/CodePulse/backend/src/main/resources/schema_mysql.sql;
   ```
2. Launch the backend with the `mysql` Spring profile:
   ```cmd
   cd /d e:\CodePulse\backend
   .\mvn.cmd spring-boot:run -Dspring-boot.run.profiles=mysql
   ```

### 16.5 Troubleshooting Guide
- **Port Conflict (8085 in use):** Modify `server.port` in `backend/src/main/resources/application.yml`.
- **H2 Console Blank/Disabled:** Verify that `spring.h2.console.enabled=true` and `spring.h2.console.settings.web-allow-others=true` are set.
- **Node.js PowerShell Execution Policy Error:** Execute npm using `npm.cmd` rather than `npm`.

---

## CHAPTER 17 — LIMITATIONS AND FUTURE ROADMAP

### 17.1 Verified Implementation Limitations
1. **Heuristic vs. Compiler-Resolved Type Binding:** The static analysis engine utilizes regex pattern matching and structural tokenization. It does not perform full inter-procedural data-flow taint tracking across complex inheritance hierarchies.
2. **Synchronous CI/CD Scan Trigger:** The `/api/cicd/scan-trigger` endpoint executes analysis synchronously. For massive codebases (> 100,000 LOC), this may exceed default HTTP client timeout limits.
3. **Single-Host Queue:** The job queue operates in-memory via `ThreadPoolTaskExecutor`. In a multi-node cluster, a distributed broker (e.g., RabbitMQ, Redis, or Apache Kafka) would be required.

### 17.2 Future Enhancements
1. **GitHub Pull Request Bot:** Implement automated PR commenting that posts inline remediation suggestions directly onto changed lines in GitHub diffs.
2. **SARIF Export Support:** Implement standard Static Analysis Results Interchange Format (SARIF) serialization for native GitHub Code Scanning integration.
3. **Distributed Worker Nodes:** Decouple workers into standalone Docker containers orchestrated via Celery or RabbitMQ.
4. **Custom Rule Designer UI:** Enable security administrators to define custom regex and AST rules directly through the web dashboard without recompiling the backend.

---

## CHAPTER 18 — CONCLUSION

The **Automated Code Review and Quality Assurance System (CodePulse)** provides a robust, production-style, multi-language static code analysis and DevSecOps governance platform. By unifying safe archive ingestion, asynchronous scan queue orchestration, OWASP Top 10 vulnerability detection, clean code anti-pattern inspection, dynamic quality gate enforcement, AI-assisted remediation, and publication-grade PDF reporting, CodePulse successfully addresses the cognitive bottlenecks and tool fragmentation inherent in conventional code review workflows.

Through verifiable automated unit testing (100% pass rate) and empirical validation against a realistic vulnerable repository, the platform has proven its ability to detect critical vulnerabilities, compute actionable technical debt metrics, and enforce quality standards. CodePulse provides an accessible, extensible, and high-performance foundation for modern software quality assurance.

---

## REFERENCES AND APPENDICES

### Academic & Technical References
1. OWASP Foundation. *OWASP Top 10: 2021 The Ten Most Critical Web Application Security Risks*. https://owasp.org/Top10/
2. MITRE Corporation. *Common Weakness Enumeration (CWE) Specification*. https://cwe.mitre.org/
3. Martin, Robert C. *Clean Code: A Handbook of Agile Software Craftsmanship*. Prentice Hall, 2008.
4. Fowler, Martin. *Refactoring: Improving the Design of Existing Code*. Addison-Wesley, 2018.
5. Spring Boot Reference Documentation (v3.2.4). VMware Tanzu. https://docs.spring.io/spring-boot/docs/3.2.4/reference/html/
6. React Documentation. Meta Open Source. https://react.dev/
7. OpenPDF Documentation. LibrePDF Project. https://github.com/LibrePDF/OpenPDF
8. Google AI for Developers. *Gemini API Reference Documentation*. https://ai.google.dev/docs

### Appendix A: Glossary of Terms
- **AST (Abstract Syntax Tree):** A tree representation of the abstract syntactic structure of source code.
- **CWE (Common Weakness Enumeration):** A community-developed list of common software security weaknesses.
- **DevSecOps:** The integration of security practices within the DevOps software development lifecycle.
- **JWT (JSON Web Token):** A compact, URL-safe means of representing claims to be transferred between two parties.
- **Quality Gate:** A set of measurable threshold conditions that software must satisfy before advancing to production.
- **SAST (Static Application Security Testing):** Testing the source code of an application without executing the program.
- **Technical Debt:** The implied cost of future refactoring caused by choosing an expedient solution now instead of a better approach.
- **Zip Slip:** A critical security vulnerability where an unvalidated archive entry uses `../` path traversal to overwrite files outside the target directory.

### Appendix B: Pre-Seeded Demonstration Accounts
| Role | Email | Password | Granted Permissions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@codepulse.io` / `admin@codepulse.com` | `admin123` | System settings, user deletion, audit logs, system telemetry, all projects |
| **Project Manager** | `pm@codepulse.io` / `pm@codepulse.com` | `pm123` | Quality gate threshold management, team oversight, all project reports |
| **Developer** | `dev@codepulse.io` / `alex@codepulse.com` | `dev123` | Upload code archives, trigger scans, assign issues, download PDF audits |

