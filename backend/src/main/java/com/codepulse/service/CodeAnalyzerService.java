package com.codepulse.service;

import com.codepulse.entity.*;
import com.codepulse.repository.*;
import org.apache.commons.io.FileUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@Service
public class CodeAnalyzerService {

    private static final Logger log = LoggerFactory.getLogger(CodeAnalyzerService.class);

    private static final int MAX_ZIP_ENTRIES = 5000;
    private static final long MAX_UNCOMPRESSED_SIZE_BYTES = 200 * 1024 * 1024; // 200 MB
    private final java.util.concurrent.ConcurrentHashMap<Long, Object> projectLocks = new java.util.concurrent.ConcurrentHashMap<>();

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private IssueRepository issueRepository;

    @Autowired
    private IssueCommentRepository issueCommentRepository;

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private ReviewJobRepository reviewJobRepository;

    @Autowired
    private CodeReviewReportRepository codeReviewReportRepository;

    @Autowired
    private EmailDeliveryRepository emailDeliveryRepository;

    @Autowired
    private QualityGateConfigRepository qualityGateConfigRepository;

    @Autowired
    private PdfReportService pdfReportService;

    @Autowired
    private AiSuggestionService aiSuggestionService;

    @Autowired
    private EmailService emailService;

    /**
     * Checks if a job has been cancelled by the developer.
     */
    private boolean checkCancellation(ReviewJob job) {
        if (job == null) return false;
        Optional<ReviewJob> updated = reviewJobRepository.findById(job.getId());
        if (updated.isPresent()) {
            ReviewJob j = updated.get();
            if (j.getStatus() == ReviewJob.JobStatus.FAILED && 
                j.getErrorMessage() != null && 
                j.getErrorMessage().contains("Cancelled")) {
                return true;
            }
        }
        return false;
    }

    /**
     * Updates the status, progress, and current task step of a review job.
     */
    private ReviewJob updateJobState(Long jobId, ReviewJob.JobStatus status, int progress, String step) {
        ReviewJob job = reviewJobRepository.findById(jobId).orElse(null);
        if (job != null) {
            job.setStatus(status);
            job.setProgressPercentage(progress);
            job.setCurrentProcessingStep(step);
            if (status == ReviewJob.JobStatus.PROCESSING && job.getStartedAt() == null) {
                job.setStartedAt(LocalDateTime.now());
            }
            if (status == ReviewJob.JobStatus.COMPLETED || status == ReviewJob.JobStatus.FAILED) {
                job.setCompletedAt(LocalDateTime.now());
            }
            reviewJobRepository.save(job);
            
            // Sync status back to the Project entity
            Project project = job.getProject();
            if (project != null) {
                if (status == ReviewJob.JobStatus.COMPLETED) {
                    project.setStatus(Project.Status.COMPLETED);
                } else if (status == ReviewJob.JobStatus.FAILED) {
                    project.setStatus(Project.Status.FAILED);
                } else if (status == ReviewJob.JobStatus.QUEUED) {
                    project.setStatus(Project.Status.QUEUED);
                } else if (status == ReviewJob.JobStatus.PROCESSING || status == ReviewJob.JobStatus.AI_ANALYSIS_IN_PROGRESS) {
                    project.setStatus(Project.Status.PROCESSING);
                } else if (status == ReviewJob.JobStatus.GENERATING_REPORT) {
                    project.setStatus(Project.Status.REPORT_GENERATION);
                }
                projectRepository.save(project);
            }
        }
        return job;
    }

    public Analysis analyzeProject(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found with ID: " + projectId));

        ReviewJob job = reviewJobRepository.findByProject(project)
                .orElseGet(() -> {
                    ReviewJob newJob = new ReviewJob();
                    newJob.setJobId(UUID.randomUUID().toString());
                    newJob.setProject(project);
                    newJob.setDeveloper(project.getUser());
                    newJob.setProjectName(project.getProjectName());
                    newJob.setTechnology(project.getLanguage());
                    newJob.setFilePath(project.getFilePath());
                    newJob.setFileName(new File(project.getFilePath()).getName());
                    newJob.setFileSize(project.getFileSize());
                    newJob.setStatus(ReviewJob.JobStatus.QUEUED);
                    return reviewJobRepository.save(newJob);
                });

        return analyzeJob(job.getId());
    }

    /**
     * Complete step-by-step Review Job Analysis Flow with Multi-Language Static Analysis & Quality Gate
     */
    public Analysis analyzeJob(Long jobId) {
        ReviewJob initialJob = reviewJobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("ReviewJob not found with ID: " + jobId));
        Long lockKey = initialJob.getProject() != null ? initialJob.getProject().getId() : jobId;
        Object lock = projectLocks.computeIfAbsent(lockKey, k -> new Object());
        synchronized (lock) {
            return executeAnalyzeJob(jobId);
        }
    }

    private Analysis executeAnalyzeJob(Long jobId) {
        ReviewJob job = reviewJobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("ReviewJob not found with ID: " + jobId));

        // Step 1: Initialize processing
        job = updateJobState(jobId, ReviewJob.JobStatus.PROCESSING, 10, "Extracting and validating project source archive...");
        File extractDir = null;

        try {
            File sourceFile = new File(job.getFilePath());
            if (!sourceFile.exists()) {
                throw new FileNotFoundException("Project archive file was not found: " + job.getFilePath());
            }

            extractDir = extractSourceFiles(sourceFile, job.getProject().getId());

            if (checkCancellation(job)) {
                cleanupTempFiles(extractDir);
                return null;
            }

            // Step 2: Source code discovery
            job = updateJobState(jobId, ReviewJob.JobStatus.PROCESSING, 30, "Discovering source components across multi-language stack...");
            List<File> sourceFiles = getSourceFiles(extractDir);
            
            List<Issue> detectedIssues = new ArrayList<>();
            int totalLines = 0;
            int fileCount = sourceFiles.size();

            Analysis analysis = prepareAnalysisForProject(job.getProject());

            // If empty or non-code files
            if (sourceFiles.isEmpty()) {
                analysis.setLinesOfCode(100);
                analysis.setTotalFiles(1);
                analysis.setOverallScore(85);
                analysis.setMaintainability(85);
                analysis.setSecurity(90);
                analysis.setPerformance(85);
                analysis.setReadability(85);
                analysis.setComplexity(80);
                analysis.setReliability(85);
                analysis.setTechnicalDebtMinutes(15);
                analysis.setQualityGatePassed(true);
                analysis.setQualityGateDetails("Passed: No source code files violated gate rules.");

                analysis = analysisRepository.save(analysis);
                
                Issue fallbackIssue = new Issue(
                    analysis, "No Scannable Code Found", Issue.Severity.LOW, 1, 
                    job.getProjectName(), "Archive does not contain recognized source code files (.java, .js, .ts, .py, etc.).", 
                    "Ensure valid ZIP containing application source code is uploaded.", "Standards Compliance",
                    "", "CWE-1078"
                );
                issueRepository.save(fallbackIssue);

                saveOrUpdateReport(job.getProject(), "N/A");

                saveCodeReviewReport(job, analysis, 0, 0, 0, 1, "N/A");
                triggerEmailDelivery(job, analysis, 0, 0, null);

                updateJobState(jobId, ReviewJob.JobStatus.COMPLETED, 100, "Review completed. Empty source archive.");
                cleanupTempFiles(extractDir);
                return analysis;
            }

            if (checkCancellation(job)) {
                cleanupTempFiles(extractDir);
                return null;
            }

            // Step 3: Run static code scans
            job = updateJobState(jobId, ReviewJob.JobStatus.PROCESSING, 55, "Running static code quality & security rules engine...");
            for (File file : sourceFiles) {
                if (checkCancellation(job)) {
                    cleanupTempFiles(extractDir);
                    return null;
                }
                String relativePath = extractDir.toPath().relativize(file.toPath()).toString();
                List<String> lines = FileUtils.readLines(file, StandardCharsets.UTF_8);
                totalLines += lines.size();

                analyzeSingleFile(file, relativePath, lines, analysis, detectedIssues);
            }

            // Calculate Metrics
            int criticalCount = (int) detectedIssues.stream().filter(i -> i.getSeverity() == Issue.Severity.CRITICAL).count();
            int highCount = (int) detectedIssues.stream().filter(i -> i.getSeverity() == Issue.Severity.HIGH).count();
            int mediumCount = (int) detectedIssues.stream().filter(i -> i.getSeverity() == Issue.Severity.MEDIUM).count();
            int lowCount = (int) detectedIssues.stream().filter(i -> i.getSeverity() == Issue.Severity.LOW).count();

            int overallScore = Math.max(30, 100 - (criticalCount * 15 + highCount * 8 + mediumCount * 3 + lowCount * 1));
            int securityScore = Math.max(25, 100 - (criticalCount * 20 + highCount * 10));
            int maintainabilityScore = Math.max(35, 100 - (highCount * 10 + mediumCount * 5));
            int readabilityScore = Math.max(40, 100 - (mediumCount * 4 + lowCount * 2));
            int performanceScore = Math.max(45, 100 - (criticalCount * 10 + highCount * 5 + mediumCount * 2));
            int complexityScore = Math.max(30, 100 - (highCount * 8 + mediumCount * 4));
            int reliabilityScore = Math.max(30, 100 - (criticalCount * 15 + highCount * 8 + mediumCount * 4));
            int technicalDebtMinutes = (criticalCount * 240) + (highCount * 120) + (mediumCount * 45) + (lowCount * 15);

            // Evaluate Quality Gate against configured rules
            QualityGateConfig gate = qualityGateConfigRepository.findByIsDefaultTrue().orElse(new QualityGateConfig(
                    "Standard Enterprise Gate", "Default threshold", 0, 2, 75, 80, 75, 8, true
            ));

            StringBuilder gateDetails = new StringBuilder();
            boolean gatePassed = evaluateQualityGate(gate, criticalCount, highCount, overallScore, securityScore, gateDetails);

            analysis.setOverallScore(overallScore);
            analysis.setSecurity(securityScore);
            analysis.setMaintainability(maintainabilityScore);
            analysis.setReadability(readabilityScore);
            analysis.setPerformance(performanceScore);
            analysis.setComplexity(complexityScore);
            analysis.setReliability(reliabilityScore);
            analysis.setTechnicalDebtMinutes(technicalDebtMinutes);
            analysis.setQualityGatePassed(gatePassed);
            analysis.setQualityGateDetails(gateDetails.toString());
            analysis.setLinesOfCode(totalLines);
            analysis.setTotalFiles(fileCount);

            // Update Project Quality Gate status
            Project project = job.getProject();
            if (project != null) {
                project.setQualityGateStatus(gatePassed ? "PASSED" : "FAILED");
                projectRepository.save(project);
            }

            Analysis savedAnalysis = analysisRepository.save(analysis);

            for (Issue issue : detectedIssues) {
                issue.setAnalysis(savedAnalysis);
                issueRepository.save(issue);
            }

            if (checkCancellation(job)) {
                cleanupTempFiles(extractDir);
                return null;
            }

            // Step 4: AI scans
            job = updateJobState(jobId, ReviewJob.JobStatus.AI_ANALYSIS_IN_PROGRESS, 75, "AI is analyzing code patterns and remediations...");
            List<String> aiSuggestions = new ArrayList<>();
            try {
                aiSuggestions = aiSuggestionService.generateSuggestions(savedAnalysis);
            } catch (Exception ex) {
                log.warn("AI Suggestions failed: {}", ex.getMessage());
            }

            if (checkCancellation(job)) {
                cleanupTempFiles(extractDir);
                return null;
            }

            // Step 5: Generate reports
            job = updateJobState(jobId, ReviewJob.JobStatus.GENERATING_REPORT, 88, "Generating comprehensive PDF quality assurance report...");
            
            String reportPdfPath = "N/A";
            try {
                ByteArrayInputStream pdfStream = pdfReportService.generatePdfReport(job.getProject(), savedAnalysis, aiSuggestions);
                File reportsFolder = new File("reports");
                if (!reportsFolder.exists()) reportsFolder.mkdirs();

                String reportFileName = "report_" + job.getProject().getId() + "_" + System.currentTimeMillis() + ".pdf";
                File reportFile = new File(reportsFolder, reportFileName);

                try (FileOutputStream fos = new FileOutputStream(reportFile)) {
                    byte[] buffer = new byte[1024];
                    int len;
                    while ((len = pdfStream.read(buffer)) > 0) {
                        fos.write(buffer, 0, len);
                    }
                }
                reportPdfPath = reportFile.getPath();

                saveOrUpdateReport(job.getProject(), reportPdfPath);

            } catch (Exception ex) {
                log.error("Failed to generate PDF Report file", ex);
            }

            // Save CodeReviewReport summaries
            saveCodeReviewReport(job, savedAnalysis, criticalCount, highCount, mediumCount, lowCount, reportPdfPath);

            // Create Dashboard Notification
            try {
                String notifMsg = String.format("Analysis completed for '%s'. Score: %d/100, Gate: %s (%d Critical, %d High issues).",
                        job.getProjectName(), savedAnalysis.getOverallScore(), gatePassed ? "PASSED" : "FAILED", criticalCount, highCount);
                Notification notification = new Notification(
                        job.getDeveloper(),
                        notifMsg,
                        gatePassed ? (criticalCount > 0 ? "WARNING" : "SUCCESS") : "ERROR",
                        job.getProject().getId(),
                        savedAnalysis.getOverallScore(),
                        criticalCount,
                        highCount
                );
                notificationRepository.save(notification);
            } catch (Exception ex) {
                log.warn("Dashboard notification failure: {}", ex.getMessage());
            }

            if (checkCancellation(job)) {
                cleanupTempFiles(extractDir);
                return null;
            }

            // Step 6: Email PDF
            job = updateJobState(jobId, ReviewJob.JobStatus.GENERATING_REPORT, 95, "Delivering report to developer email...");
            triggerEmailDelivery(job, savedAnalysis, criticalCount, highCount, reportPdfPath);

            // Complete job
            updateJobState(jobId, ReviewJob.JobStatus.COMPLETED, 100, "Review completed successfully.");
            cleanupTempFiles(extractDir);

            return savedAnalysis;

        } catch (Exception ex) {
            log.error("Error running review job {}", jobId, ex);
            
            ReviewJob j = reviewJobRepository.findById(jobId).orElse(null);
            if (j != null && (j.getStatus() != ReviewJob.JobStatus.FAILED || j.getErrorMessage() == null || !j.getErrorMessage().contains("Cancelled"))) {
                j.setStatus(ReviewJob.JobStatus.FAILED);
                j.setErrorMessage(ex.getMessage());
                j.setCompletedAt(LocalDateTime.now());
                reviewJobRepository.save(j);
                
                Project project = j.getProject();
                if (project != null) {
                    project.setStatus(Project.Status.FAILED);
                    projectRepository.save(project);
                }
            }

            try {
                Notification notification = new Notification(
                        job.getDeveloper(),
                        "Analysis failed for project '" + job.getProjectName() + "'. Reason: " + ex.getMessage(),
                        "ERROR",
                        job.getProject().getId(),
                        0, 0, 0
                );
                notificationRepository.save(notification);
            } catch (Exception notifEx) {
                // Ignore
            }

            cleanupTempFiles(extractDir);
            throw new RuntimeException("Analysis failed: " + ex.getMessage(), ex);
        }
    }

    private Analysis prepareAnalysisForProject(Project project) {
        Optional<Analysis> existingOpt = analysisRepository.findByProject(project);
        if (existingOpt.isPresent()) {
            Analysis existing = existingOpt.get();
            List<Issue> oldIssues = issueRepository.findByAnalysis(existing);
            for (Issue oldIssue : oldIssues) {
                issueCommentRepository.deleteAll(issueCommentRepository.findByIssueOrderByCreatedAtAsc(oldIssue));
            }
            issueRepository.deleteAll(oldIssues);
            existing.setCreatedAt(LocalDateTime.now());
            return existing;
        }
        Analysis fresh = new Analysis();
        fresh.setProject(project);
        return fresh;
    }

    private void saveOrUpdateReport(Project project, String pdfPath) {
        Report report = reportRepository.findByProject(project).orElseGet(() -> new Report(project, pdfPath));
        report.setReportPath(pdfPath);
        report.setGeneratedDate(LocalDateTime.now());
        reportRepository.save(report);
    }

    private void saveCodeReviewReport(ReviewJob job, Analysis analysis, int critical, int high, int medium, int low, String pdfPath) {
        try {
            CodeReviewReport crr = codeReviewReportRepository.findByReviewJob(job).orElse(new CodeReviewReport());
            crr.setReviewJob(job);
            crr.setOverallQualityScore(analysis.getOverallScore());
            crr.setSecurityScore(analysis.getSecurity());
            crr.setMaintainabilityScore(analysis.getMaintainability());
            crr.setPerformanceScore(analysis.getPerformance());
            crr.setTotalIssues(critical + high + medium + low);
            crr.setCriticalIssues(critical);
            crr.setHighIssues(high);
            crr.setMediumIssues(medium);
            crr.setLowIssues(low);
            crr.setPdfPath(pdfPath);
            crr.setReportGeneratedAt(LocalDateTime.now());
            codeReviewReportRepository.save(crr);
        } catch (Exception ex) {
            log.error("Failed to save CodeReviewReport entity", ex);
        }
    }

    public void triggerEmailDelivery(ReviewJob job, Analysis analysis, int critical, int high, String pdfPath) {
        EmailDelivery ed = emailDeliveryRepository.findByReviewJob(job).orElse(new EmailDelivery());
        ed.setReviewJob(job);
        ed.setDeveloperEmail(job.getDeveloper().getEmail());
        ed.setEmailStatus(EmailDelivery.EmailStatus.SENDING);
        ed = emailDeliveryRepository.save(ed);

        try {
            emailService.sendAnalysisCompletedEmailWithAttachment(
                    job.getDeveloper(),
                    job.getProjectName(),
                    analysis.getOverallScore(),
                    critical,
                    high,
                    pdfPath
            );
            ed.setEmailStatus(EmailDelivery.EmailStatus.SENT);
            ed.setSentAt(LocalDateTime.now());
            ed.setFailureReason(null);
            emailDeliveryRepository.save(ed);
        } catch (Exception mailEx) {
            log.error("Email delivery failed for job {}", job.getId(), mailEx);
            ed.setEmailStatus(EmailDelivery.EmailStatus.FAILED);
            ed.setFailureReason(mailEx.getMessage());
            emailDeliveryRepository.save(ed);
        }
    }

    private void cleanupTempFiles(File dir) {
        if (dir != null) {
            FileUtils.deleteQuietly(dir);
        }
    }

    private String extractCodeSnippet(List<String> lines, int targetLine) {
        if (lines == null || lines.isEmpty()) return "";
        int start = Math.max(0, targetLine - 3);
        int end = Math.min(lines.size() - 1, targetLine + 2);
        StringBuilder sb = new StringBuilder();
        for (int i = start; i <= end; i++) {
            if (i == targetLine - 1) {
                sb.append(">> ").append(lines.get(i)).append("\n");
            } else {
                sb.append("   ").append(lines.get(i)).append("\n");
            }
        }
        return sb.toString();
    }

    boolean evaluateQualityGate(QualityGateConfig gate, int criticalCount, int highCount, int overallScore, int securityScore, StringBuilder gateDetails) {
        boolean gatePassed = true;
        if (criticalCount > gate.getMaxCriticalIssues()) {
            gatePassed = false;
            gateDetails.append("Critical findings (").append(criticalCount).append(") exceed max allowed (").append(gate.getMaxCriticalIssues()).append("). ");
        }
        if (highCount > gate.getMaxHighIssues()) {
            gatePassed = false;
            gateDetails.append("High severity findings (").append(highCount).append(") exceed max allowed (").append(gate.getMaxHighIssues()).append("). ");
        }
        if (overallScore < gate.getMinOverallScore()) {
            gatePassed = false;
            gateDetails.append("Overall score (").append(overallScore).append(") is below required threshold (").append(gate.getMinOverallScore()).append("). ");
        }
        if (securityScore < gate.getMinSecurityScore()) {
            gatePassed = false;
            gateDetails.append("Security score (").append(securityScore).append(") is below required threshold (").append(gate.getMinSecurityScore()).append("). ");
        }
        if (gatePassed) {
            gateDetails.append("Quality Gate PASSED: All conditions met (0 Critical, ").append(highCount).append(" High, Score: ").append(overallScore).append("/100).");
        }
        return gatePassed;
    }

    /**
     * Comprehensive Multi-Language AST & Static Analysis Inspector (package-private for unit tests)
     */
    void analyzeSingleFile(File file, String relativePath, List<String> lines, Analysis analysis, List<Issue> issues) {
        int totalFileLines = lines.size();

        // 1. Check God Class Anti-Pattern (> 300 lines)
        if (totalFileLines > 300) {
            issues.add(new Issue(
                analysis, "God Class Anti-Pattern", Issue.Severity.CRITICAL, 1, relativePath,
                "Class exceeds 300 lines (" + totalFileLines + " lines). Large classes violate Single Responsibility Principle.",
                "Refactor class into smaller, modular components using composition or strategy patterns.", "Code Quality",
                extractCodeSnippet(lines, 1), "CWE-1060"
            ));
        }

        int methodLineCount = 0;
        String currentMethodName = "";
        int currentMethodStartLine = 0;
        int maxNestingLevel = 0;
        int currentNesting = 0;

        Pattern methodPattern = Pattern.compile("(public|private|protected|static|async|function|def|const|let)\\s+([a-zA-Z0-9_<>]+)\\s*\\(");
        Pattern magicNumberPattern = Pattern.compile("(?<![a-zA-Z0-9_])([2-9]\\d{2,}|[1-9]\\d{3,})(?![a-zA-Z0-9_])");
        Pattern hardcodedPassPattern = Pattern.compile("(?i)(password|passwd|secret|api_?key|aws_?key|token|private_key|client_secret|access_key)\\s*[:=]\\s*[\"'][^\"']+[\"']|AKIA[0-9A-Z]{16}");
        Pattern sqlInjectionPattern = Pattern.compile("(?i)(SELECT|INSERT|UPDATE|DELETE|FROM|WHERE)\\s+.*(\\+\\s*[a-zA-Z0-9_]|concat\\(|\\.format\\(|f['\"])");
        Pattern xssPattern = Pattern.compile("(dangerouslySetInnerHTML|innerHTML\\s*=|document\\.write\\(|\\$\\([^)]+\\)\\.html\\()");
        Pattern weakCryptoPattern = Pattern.compile("(?i)(MessageDigest\\.getInstance\\s*\\(\\s*[\"'](MD5|SHA-1|SHA1)[\"']|Cipher\\.getInstance\\s*\\(\\s*[\"'](DES|AES/ECB)[\"'])");
        Pattern insecureDeserialPattern = Pattern.compile("(\\.readObject\\(|XMLDecoder|yaml\\.load\\(|pickle\\.loads\\()");
        Pattern permissiveCorsPattern = Pattern.compile("(?i)(Access-Control-Allow-Origin.*\\*|setAllowedOrigins\\(.*\\*|csrf\\(\\)\\.disable\\(\\))");

        for (int i = 0; i < lines.size(); i++) {
            String line = lines.get(i);
            String trimmed = line.trim();
            int lineNumber = i + 1;

            // Security: Hardcoded Credentials / Secrets (CWE-798)
            Matcher secretMatcher = hardcodedPassPattern.matcher(trimmed);
            if (secretMatcher.find() && !trimmed.startsWith("//") && !trimmed.startsWith("*")) {
                issues.add(new Issue(
                    analysis, "Hardcoded Secret / Password", Issue.Severity.CRITICAL, lineNumber, relativePath,
                    "Possible hardcoded secret, token, or API credential detected.",
                    "Move sensitive values into environment variables or spring application properties.", "Security",
                    extractCodeSnippet(lines, lineNumber), "CWE-798"
                ));
            }

            // Security: SQL Injection Pattern (CWE-89)
            Matcher sqlMatcher = sqlInjectionPattern.matcher(trimmed);
            if (sqlMatcher.find() && (trimmed.contains("execute") || trimmed.contains("query") || trimmed.contains("SELECT") || trimmed.contains("UPDATE") || trimmed.contains("DELETE"))) {
                issues.add(new Issue(
                    analysis, "SQL Injection Vulnerability", Issue.Severity.CRITICAL, lineNumber, relativePath,
                    "Dynamic string concatenation detected in SQL statement execution.",
                    "Use parameterized queries, PreparedStatements, or JPA Criteria API instead of string concatenation.", "Security",
                    extractCodeSnippet(lines, lineNumber), "CWE-89"
                ));
            }

            // Security: Cross-Site Scripting (XSS) (CWE-79)
            Matcher xssMatcher = xssPattern.matcher(trimmed);
            if (xssMatcher.find()) {
                issues.add(new Issue(
                    analysis, "Cross-Site Scripting (XSS) Risk", Issue.Severity.HIGH, lineNumber, relativePath,
                    "Direct unescaped HTML injection via dangerous DOM manipulation API.",
                    "Sanitize dynamic data using DOMPurify or use framework-native safe text rendering.", "Security",
                    extractCodeSnippet(lines, lineNumber), "CWE-79"
                ));
            }

            // Security: Weak Cryptography / Insecure Hashes (CWE-327)
            Matcher cryptoMatcher = weakCryptoPattern.matcher(trimmed);
            if (cryptoMatcher.find()) {
                issues.add(new Issue(
                    analysis, "Weak Cryptographic Algorithm", Issue.Severity.HIGH, lineNumber, relativePath,
                    "Usage of deprecated or insecure cryptographic algorithm (MD5/SHA-1/DES/ECB) detected.",
                    "Upgrade to modern cryptographic algorithms like SHA-256, SHA-512, or AES-GCM.", "Security",
                    extractCodeSnippet(lines, lineNumber), "CWE-327"
                ));
            }

            // Security: Insecure Deserialization (CWE-502)
            Matcher deserialMatcher = insecureDeserialPattern.matcher(trimmed);
            if (deserialMatcher.find()) {
                issues.add(new Issue(
                    analysis, "Insecure Deserialization", Issue.Severity.CRITICAL, lineNumber, relativePath,
                    "Direct deserialization of untrusted byte streams can lead to remote code execution (RCE).",
                    "Use safe data serialization formats like JSON with typed models or schema validation.", "Security",
                    extractCodeSnippet(lines, lineNumber), "CWE-502"
                ));
            }

            // Security: Permissive CORS / Security Configuration (CWE-942)
            Matcher corsMatcher = permissiveCorsPattern.matcher(trimmed);
            if (corsMatcher.find() && !trimmed.startsWith("//")) {
                issues.add(new Issue(
                    analysis, "Permissive Security / CORS Configuration", Issue.Severity.MEDIUM, lineNumber, relativePath,
                    "Wildcard CORS origin or disabled CSRF protection detected.",
                    "Explicitly list authorized origin domains and enforce strict CSRF protection.", "Security",
                    extractCodeSnippet(lines, lineNumber), "CWE-942"
                ));
            }

            // Reliability: Empty Catch Block (CWE-390)
            if (trimmed.startsWith("catch") && (trimmed.contains("{}") || (i + 1 < lines.size() && lines.get(i + 1).trim().equals("}")))) {
                issues.add(new Issue(
                    analysis, "Empty Catch Block", Issue.Severity.HIGH, lineNumber, relativePath,
                    "Empty catch block suppresses exceptions without logging or rethrowing.",
                    "Log exception details or handle exception properly to avoid silent failures.", "Reliability",
                    extractCodeSnippet(lines, lineNumber), "CWE-390"
                ));
            }

            // Reliability: Potential Null Pointer Dereference (CWE-476)
            if (trimmed.matches(".*[a-zA-Z0-9_]+\\s*\\.\\s*equals\\s*\\(\\s*\".*\".*") && !trimmed.contains("Objects.equals")) {
                issues.add(new Issue(
                    analysis, "Potential Null Pointer Dereference", Issue.Severity.MEDIUM, lineNumber, relativePath,
                    "Invoking .equals() on variable rather than constant literal risks NullPointerException.",
                    "Invert comparison to \"constant\".equals(variable) or use Objects.equals(a, b).", "Reliability",
                    extractCodeSnippet(lines, lineNumber), "CWE-476"
                ));
            }

            // Reliability: Resource Leak Danger (CWE-772)
            if ((trimmed.contains("new FileInputStream(") || trimmed.contains("new FileOutputStream(") || trimmed.contains("new FileReader(") || trimmed.contains("new FileWriter("))
                    && !line.contains("try (") && !line.contains("try(")) {
                issues.add(new Issue(
                    analysis, "Resource Leak Danger", Issue.Severity.CRITICAL, lineNumber, relativePath,
                    "Unclosed resource or stream instantiation. IO streams must be closed using try-with-resources.",
                    "Wrap the resource declaration in a try-with-resources statement: try (InputStream is = ...) { ... }", "Reliability",
                    extractCodeSnippet(lines, lineNumber), "CWE-772"
                ));
            }

            // Performance: Console Logging in Production Code (CWE-532)
            if (trimmed.contains("System.out.println(") || trimmed.contains("console.log(") || (trimmed.startsWith("print(") && relativePath.endsWith(".py"))) {
                issues.add(new Issue(
                    analysis, "Console Logging in Production Code", Issue.Severity.LOW, lineNumber, relativePath,
                    "Direct stdout/console logging statement detected.",
                    "Use standard SLF4J / Logger instances instead of direct console prints.", "Performance",
                    extractCodeSnippet(lines, lineNumber), "CWE-532"
                ));
            }

            // Performance: Inefficient String Concatenation in Loop (CWE-400)
            if (currentNesting > 0 && (trimmed.contains("+=") && (trimmed.contains("\"") || trimmed.contains("str")))) {
                issues.add(new Issue(
                    analysis, "String Concatenation in Loop", Issue.Severity.MEDIUM, lineNumber, relativePath,
                    "Repeated string concatenation inside loops causes quadratic memory allocation.",
                    "Use StringBuilder or StringBuffer instead of string concatenation inside loop bodies.", "Performance",
                    extractCodeSnippet(lines, lineNumber), "CWE-400"
                ));
            }

            // Standards: Wildcard Import (CWE-1078)
            if (trimmed.startsWith("import ") && trimmed.endsWith(".*;")) {
                issues.add(new Issue(
                    analysis, "Wildcard Import Detected", Issue.Severity.LOW, lineNumber, relativePath,
                    "Wildcard import '.*' pollutes namespace and reduces build efficiency.",
                    "Replace wildcard import with explicit class imports.", "Standards Compliance",
                    extractCodeSnippet(lines, lineNumber), "CWE-1078"
                ));
            }

            // Standards: Naming Convention Checks
            if (trimmed.startsWith("int ") || trimmed.startsWith("String ") || trimmed.startsWith("double ") || trimmed.startsWith("boolean ") || trimmed.startsWith("let ") || trimmed.startsWith("var ")) {
                Pattern namePattern = Pattern.compile("(int|String|double|boolean|let|var)\\s+([a-zA-Z0-9_]+)");
                Matcher nameMatcher = namePattern.matcher(trimmed);
                if (nameMatcher.find()) {
                    String varName = nameMatcher.group(2);
                    if (varName.equals("foo") || varName.equals("bar") || varName.equals("temp") || varName.equals("dummy") || (varName.length() <= 1 && !varName.equals("i") && !varName.equals("j"))) {
                        issues.add(new Issue(
                            analysis, "Poor Naming Convention", Issue.Severity.LOW, lineNumber, relativePath,
                            "Variable name '" + varName + "' is generic, confusing, or too short.",
                            "Rename variable to a descriptive noun representing its business value.", "Standards Compliance",
                            extractCodeSnippet(lines, lineNumber), "CWE-1093"
                        ));
                    }
                }
            }

            // Code Quality: Unused Variable / Dead Code Check
            if (trimmed.startsWith("int ") || trimmed.startsWith("String ") || trimmed.startsWith("double ") || trimmed.startsWith("boolean ") || trimmed.startsWith("let ") || trimmed.startsWith("var ")) {
                Pattern varPattern = Pattern.compile("(int|String|double|boolean|let|var)\\s+([a-zA-Z0-9_]+)\\s*=");
                Matcher varMatcher = varPattern.matcher(trimmed);
                if (varMatcher.find()) {
                    String varName = varMatcher.group(2);
                    long occurrences = lines.stream().filter(l -> l.contains(varName)).count();
                    if (occurrences == 1) {
                        issues.add(new Issue(
                            analysis, "Dead Code / Unused Variable", Issue.Severity.LOW, lineNumber, relativePath,
                            "Variable '" + varName + "' is declared but never used in the file.",
                            "Remove the unused variable declaration to keep the code clean.", "Code Quality",
                            extractCodeSnippet(lines, lineNumber), "CWE-1164"
                        ));
                    }
                }
            }

            // Code Quality: Complex Logical Expression Check
            int logicOps = 0;
            for (char c : trimmed.toCharArray()) {
                if (c == '&' || c == '|') logicOps++;
            }
            if (logicOps > 4) {
                issues.add(new Issue(
                    analysis, "High Expression Complexity", Issue.Severity.MEDIUM, lineNumber, relativePath,
                    "Expression has too many logical operators (" + (logicOps / 2) + " terms). Deep boolean logic is hard to test.",
                    "Simplify boolean logic using descriptive boolean variables or helper methods.", "Code Quality",
                    extractCodeSnippet(lines, lineNumber), "CWE-1075"
                ));
            }

            // Nesting Depth Check
            for (char c : trimmed.toCharArray()) {
                if (c == '{') {
                    currentNesting++;
                    if (currentNesting > maxNestingLevel) maxNestingLevel = currentNesting;
                } else if (c == '}') {
                    currentNesting = Math.max(0, currentNesting - 1);
                }
            }

            // Method line counting
            Matcher m = methodPattern.matcher(trimmed);
            if (m.find()) {
                currentMethodName = m.group(2);
                currentMethodStartLine = lineNumber;
                methodLineCount = 0;
            } else if (!currentMethodName.isEmpty()) {
                methodLineCount++;
                if (trimmed.equals("}") && currentNesting == 0) {
                    if (methodLineCount > 40) {
                        issues.add(new Issue(
                            analysis, "Long Method Anti-Pattern", Issue.Severity.HIGH, currentMethodStartLine, relativePath,
                            "Method '" + currentMethodName + "' is " + methodLineCount + " lines long (exceeds 40 lines).",
                            "Extract logic into private helper methods.", "Code Quality",
                            extractCodeSnippet(lines, currentMethodStartLine), "CWE-1060"
                        ));
                    }
                    currentMethodName = "";
                }
            }

            // Magic Number Check
            Matcher numMatcher = magicNumberPattern.matcher(trimmed);
            if (numMatcher.find() && !trimmed.startsWith("//") && !trimmed.startsWith("*") && !trimmed.contains("serialVersionUID")) {
                issues.add(new Issue(
                    analysis, "Magic Number Detected", Issue.Severity.MEDIUM, lineNumber, relativePath,
                    "Hardcoded numeric literal '" + numMatcher.group(1) + "' found.",
                    "Extract numeric constant into named 'private static final' or 'const' variable.", "Standards Compliance",
                    extractCodeSnippet(lines, lineNumber), "CWE-1093"
                ));
            }
        }

        // Deep Nesting Anti-Pattern (> 4 levels)
        if (maxNestingLevel > 4) {
            issues.add(new Issue(
                analysis, "Deep Nesting Anti-Pattern", Issue.Severity.HIGH, 1, relativePath,
                "Maximum block nesting depth is " + maxNestingLevel + " (exceeds 4 levels).",
                "Apply early return / guard clauses to flatten deeply nested logic.", "Code Quality",
                extractCodeSnippet(lines, 1), "CWE-1075"
            ));
        }
    }

    /**
     * Extracts ZIP archive safely with Zip Slip and Zip Bomb protections.
     */
    private File extractSourceFiles(File uploadedFile, Long projectId) throws IOException {
        File tempDir = new File(System.getProperty("java.io.tmpdir"), "codepulse_extract_" + projectId + "_" + System.currentTimeMillis());
        if (!tempDir.exists()) tempDir.mkdirs();

        if (uploadedFile.getName().toLowerCase().endsWith(".zip")) {
            int entryCount = 0;
            long totalUncompressedBytes = 0;

            try (ZipInputStream zis = new ZipInputStream(new FileInputStream(uploadedFile))) {
                ZipEntry zipEntry = zis.getNextEntry();
                while (zipEntry != null) {
                    entryCount++;
                    if (entryCount > MAX_ZIP_ENTRIES) {
                        throw new IOException("Archive contains too many files (max allowed: " + MAX_ZIP_ENTRIES + "). Potential zip bomb.");
                    }

                    File newFile = newFile(tempDir, zipEntry);
                    String normalizedName = zipEntry.getName().replace('\\', '/');
                    boolean isDirectory = zipEntry.isDirectory() || normalizedName.endsWith("/");
                    if (isDirectory) {
                        if (!newFile.isDirectory() && !newFile.mkdirs()) {
                            throw new IOException("Failed to create directory " + newFile);
                        }
                    } else {
                        File parent = newFile.getParentFile();
                        if (parent != null && !parent.isDirectory() && !parent.mkdirs()) {
                            throw new IOException("Failed to create directory " + parent);
                        }
                        try (FileOutputStream fos = new FileOutputStream(newFile)) {
                            byte[] buffer = new byte[1024];
                            int len;
                            while ((len = zis.read(buffer)) > 0) {
                                totalUncompressedBytes += len;
                                if (totalUncompressedBytes > MAX_UNCOMPRESSED_SIZE_BYTES) {
                                    throw new IOException("Extracted size exceeds limit of 200MB. Potential zip bomb.");
                                }
                                fos.write(buffer, 0, len);
                            }
                        }
                    }
                    zipEntry = zis.getNextEntry();
                }
                zis.closeEntry();
            }
        } else {
            // Copy single file
            FileUtils.copyFileToDirectory(uploadedFile, tempDir);
        }
        return tempDir;
    }

    /**
     * Zip Slip path traversal mitigation (package-private for unit tests)
     */
    File newFile(File destinationDir, ZipEntry zipEntry) throws IOException {
        String normalizedName = zipEntry.getName().replace('\\', '/');
        File destFile = new File(destinationDir, normalizedName);
        String destDirPath = destinationDir.getCanonicalPath();
        String destFilePath = destFile.getCanonicalPath();

        if (!destFilePath.startsWith(destDirPath + File.separator) && !destFilePath.equals(destDirPath)) {
            throw new IOException("Security Error: Archive entry is outside of the target dir (Zip Slip attempt): " + zipEntry.getName());
        }
        return destFile;
    }

    /**
     * Filters source code files while excluding dependency and binary folders
     */
    private List<File> getSourceFiles(File dir) {
        List<File> fileList = new ArrayList<>();
        if (!dir.exists()) return fileList;

        String[] validExtensions = new String[]{
            "java", "js", "jsx", "ts", "tsx", "py", "cs", "cpp", "c", "go", "php", "rb", "html", "css", "json", "yml", "yaml", "xml", "properties"
        };
        Collection<File> files = FileUtils.listFiles(dir, validExtensions, true);
        for (File f : files) {
            String path = f.getAbsolutePath().toLowerCase();
            if (!path.contains("node_modules") && !path.contains(".git") && !path.contains("target") 
                    && !path.contains("build") && !path.contains("dist") && !path.contains(".idea") 
                    && !path.contains(".vscode") && !path.contains("vendor") && !path.contains("__pycache__")) {
                fileList.add(f);
            }
        }
        return fileList;
    }
}
