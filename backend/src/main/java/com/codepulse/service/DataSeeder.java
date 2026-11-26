package com.codepulse.service;

import com.codepulse.entity.*;
import com.codepulse.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private IssueRepository issueRepository;

    @Autowired
    private ReviewJobRepository reviewJobRepository;

    @Autowired
    private CodeReviewReportRepository codeReviewReportRepository;

    @Autowired
    private QualityGateConfigRepository qualityGateConfigRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Initialize default Quality Gate Config
        if (qualityGateConfigRepository.count() == 0) {
            QualityGateConfig defaultGate = new QualityGateConfig(
                    "Standard Enterprise Gate",
                    "Default production quality gate: 0 Critical findings, max 2 High severity findings, minimum 75 overall quality score.",
                    0, 2, 75, 80, 75, 8, true
            );
            qualityGateConfigRepository.save(defaultGate);
        }

        if (userRepository.count() == 0) {
            // Admin User
            User admin = new User("System Admin", "admin@codepulse.io", passwordEncoder.encode("admin123"), User.Role.ADMIN);
            admin = userRepository.save(admin);

            // Project Manager User
            User pm = new User("Sarah Jenkins", "pm@codepulse.io", passwordEncoder.encode("pm123"), User.Role.PROJECT_MANAGER);
            pm = userRepository.save(pm);

            // Developer User
            User developer = new User("Alex Rivera", "dev@codepulse.io", passwordEncoder.encode("dev123"), User.Role.DEVELOPER);
            developer = userRepository.save(developer);

            // Seed Demo Project 1: Spring Boot E-Commerce Core
            Project proj1 = new Project(developer, "Spring Boot Microservice Core", "Spring Boot", "uploads/demo_spring.zip", 2048500L, "v2.1.0", "https://github.com/codepulse/spring-ecommerce-core");
            proj1.setStatus(Project.Status.COMPLETED);
            proj1.setQualityGateStatus("PASSED");
            proj1.setUploadDate(LocalDateTime.now().minusDays(2));
            proj1 = projectRepository.save(proj1);

            Analysis analysis1 = new Analysis();
            analysis1.setProject(proj1);
            analysis1.setOverallScore(92);
            analysis1.setMaintainability(94);
            analysis1.setSecurity(96);
            analysis1.setPerformance(90);
            analysis1.setReadability(91);
            analysis1.setComplexity(88);
            analysis1.setReliability(95);
            analysis1.setTechnicalDebtMinutes(45);
            analysis1.setQualityGatePassed(true);
            analysis1.setQualityGateDetails("Passed: 0 Critical issues, 0 High issues, Score: 92/100 (Threshold: 75).");
            analysis1.setLinesOfCode(1420);
            analysis1.setTotalFiles(18);
            analysis1 = analysisRepository.save(analysis1);

            Issue issue1 = new Issue(analysis1, "Wildcard Import", Issue.Severity.LOW, 14, "OrderService.java", "Wildcard import 'import java.util.*;' detected.", "Explicitly import required collections.", "Standards Compliance", "import java.util.*;", "CWE-1078");
            issue1.setStatus(Issue.Status.RESOLVED);
            issue1.setAssignedTo(developer);
            issueRepository.save(issue1);

            Issue issue2 = new Issue(analysis1, "Console Logging in Production", Issue.Severity.LOW, 48, "PaymentController.java", "Direct System.out.println statement found.", "Use SLF4J log.info() instead.", "Performance", "System.out.println(\"Processing payment: \" + txId);", "CWE-532");
            issue2.setStatus(Issue.Status.OPEN);
            issue2.setAssignedTo(developer);
            issueRepository.save(issue2);

            ReviewJob job1 = new ReviewJob();
            job1.setJobId("job-demo-spring-001");
            job1.setProject(proj1);
            job1.setDeveloper(developer);
            job1.setProjectName(proj1.getProjectName());
            job1.setTechnology(proj1.getLanguage());
            job1.setFilePath(proj1.getFilePath());
            job1.setFileName("demo_spring.zip");
            job1.setFileSize(proj1.getFileSize());
            job1.setStatus(ReviewJob.JobStatus.COMPLETED);
            job1.setProgressPercentage(100);
            job1.setCurrentProcessingStep("Review completed successfully.");
            job1.setStartedAt(LocalDateTime.now().minusDays(2));
            job1.setCompletedAt(LocalDateTime.now().minusDays(2).plusSeconds(42));
            job1 = reviewJobRepository.save(job1);

            CodeReviewReport crr1 = new CodeReviewReport();
            crr1.setReviewJob(job1);
            crr1.setOverallQualityScore(92);
            crr1.setSecurityScore(96);
            crr1.setMaintainabilityScore(94);
            crr1.setPerformanceScore(90);
            crr1.setTotalIssues(2);
            crr1.setCriticalIssues(0);
            crr1.setHighIssues(0);
            crr1.setMediumIssues(0);
            crr1.setLowIssues(2);
            crr1.setPdfPath("reports/report_spring_core.pdf");
            crr1.setReportGeneratedAt(LocalDateTime.now().minusDays(2));
            codeReviewReportRepository.save(crr1);

            // Seed Demo Project 2: React Dashboard UI
            Project proj2 = new Project(developer, "React Analytics Dashboard", "React", "uploads/demo_react.zip", 1048500L, "v1.4.0", "https://github.com/codepulse/react-analytics-ui");
            proj2.setStatus(Project.Status.COMPLETED);
            proj2.setQualityGateStatus("FAILED");
            proj2.setUploadDate(LocalDateTime.now().minusHours(5));
            proj2 = projectRepository.save(proj2);

            Analysis analysis2 = new Analysis();
            analysis2.setProject(proj2);
            analysis2.setOverallScore(68);
            analysis2.setMaintainability(65);
            analysis2.setSecurity(70);
            analysis2.setPerformance(72);
            analysis2.setReadability(75);
            analysis2.setComplexity(60);
            analysis2.setReliability(74);
            analysis2.setTechnicalDebtMinutes(360);
            analysis2.setQualityGatePassed(false);
            analysis2.setQualityGateDetails("Failed: 1 Critical issue ('God Class Anti-Pattern'), Score: 68/100 (Threshold: 75).");
            analysis2.setLinesOfCode(3250);
            analysis2.setTotalFiles(24);
            analysis2 = analysisRepository.save(analysis2);

            Issue issue3 = new Issue(analysis2, "God Class Anti-Pattern", Issue.Severity.CRITICAL, 1, "DashboardContainer.jsx", "Component file exceeds 450 lines. Large classes violate Single Responsibility Principle.", "Refactor large component into sub-components.", "Code Quality", "// DashboardContainer.jsx (480 lines)\nexport default function DashboardContainer() { ... }", "CWE-1060");
            issue3.setStatus(Issue.Status.IN_PROGRESS);
            issue3.setAssignedTo(developer);
            issue3.setRemediationNotes("Decomposing chart renderers into /components/charts subfolder.");
            issueRepository.save(issue3);

            Issue issue4 = new Issue(analysis2, "Deep Nesting Anti-Pattern", Issue.Severity.HIGH, 112, "DataGridFilter.jsx", "Nested loop depth exceeds 4 levels.", "Flatten logic using guard clauses.", "Code Quality", "for (let i = 0; i < rows.length; i++) {\n  if (filterActive) {\n    for (let j = 0; j < cols.length; j++) { ... } } }", "CWE-1075");
            issue4.setStatus(Issue.Status.OPEN);
            issueRepository.save(issue4);

            Issue issue5 = new Issue(analysis2, "Hardcoded Secret / Password", Issue.Severity.CRITICAL, 24, "apiConfig.js", "Possible hardcoded API credential or secret token detected.", "Move sensitive values into environment variables.", "Security", "const apiKey = \"AIzaSyD-sample-hardcoded-secret-key-123\";", "CWE-798");
            issue5.setStatus(Issue.Status.OPEN);
            issue5.setAssignedTo(developer);
            issueRepository.save(issue5);

            Issue issue6 = new Issue(analysis2, "Magic Number Detected", Issue.Severity.MEDIUM, 67, "ChartUtils.js", "Hardcoded numeric literal 86400000 found.", "Extract numeric constant into a named CONSTANT.", "Standards Compliance", "const interval = 86400000; // ms in a day", "CWE-1093");
            issue6.setStatus(Issue.Status.OPEN);
            issueRepository.save(issue6);

            ReviewJob job2 = new ReviewJob();
            job2.setJobId("job-demo-react-002");
            job2.setProject(proj2);
            job2.setDeveloper(developer);
            job2.setProjectName(proj2.getProjectName());
            job2.setTechnology(proj2.getLanguage());
            job2.setFilePath(proj2.getFilePath());
            job2.setFileName("demo_react.zip");
            job2.setFileSize(proj2.getFileSize());
            job2.setStatus(ReviewJob.JobStatus.COMPLETED);
            job2.setProgressPercentage(100);
            job2.setCurrentProcessingStep("Review completed successfully.");
            job2.setStartedAt(LocalDateTime.now().minusHours(5));
            job2.setCompletedAt(LocalDateTime.now().minusHours(5).plusSeconds(38));
            job2 = reviewJobRepository.save(job2);

            CodeReviewReport crr2 = new CodeReviewReport();
            crr2.setReviewJob(job2);
            crr2.setOverallQualityScore(68);
            crr2.setSecurityScore(70);
            crr2.setMaintainabilityScore(65);
            crr2.setPerformanceScore(72);
            crr2.setTotalIssues(4);
            crr2.setCriticalIssues(2);
            crr2.setHighIssues(1);
            crr2.setMediumIssues(1);
            crr2.setLowIssues(0);
            crr2.setPdfPath("reports/report_react_dashboard.pdf");
            crr2.setReportGeneratedAt(LocalDateTime.now().minusHours(5));
            codeReviewReportRepository.save(crr2);

            System.out.println("CodePulse DataSeeder initialized initial users, quality gates, and demo projects!");
        }
    }
}
