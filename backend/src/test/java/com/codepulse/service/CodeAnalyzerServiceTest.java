package com.codepulse.service;

import com.codepulse.entity.Analysis;
import com.codepulse.entity.Issue;
import com.codepulse.entity.QualityGateConfig;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.File;
import java.io.IOException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.zip.ZipEntry;

import static org.junit.jupiter.api.Assertions.*;

public class CodeAnalyzerServiceTest {

    private CodeAnalyzerService analyzerService;

    @BeforeEach
    void setUp() {
        analyzerService = new CodeAnalyzerService();
    }

    @Test
    @DisplayName("Analyzer should detect SQL injection, XSS, and hardcoded secrets in source lines")
    void testDetectSecurityVulnerabilitiesInJavaFile(@TempDir Path tempDir) {
        List<String> codeLines = Arrays.asList(
            "package com.example;",
            "public class UserService {",
            "    private String awsKey = \"AKIA1234567890EXAMPLE\";",
            "    public void getUser(java.sql.Statement stmt, String userId) throws Exception {",
            "        String query = \"SELECT * FROM users WHERE id = '\" + userId + \"'\";",
            "        stmt.executeQuery(query);",
            "    }",
            "    public String renderProfile(String userInput) {",
            "        document.write(\"<div>\" + userInput + \"</div>\");",
            "        return userInput;",
            "    }",
            "}"
        );

        File javaFile = tempDir.resolve("UserService.java").toFile();
        Analysis analysis = new Analysis();
        List<Issue> issues = new ArrayList<>();

        analyzerService.analyzeSingleFile(javaFile, "UserService.java", codeLines, analysis, issues);

        assertFalse(issues.isEmpty(), "Should detect vulnerabilities in UserService.java");

        boolean foundSqli = issues.stream().anyMatch(i -> i.getIssueType().contains("SQL") || (i.getCweId() != null && i.getCweId().equals("CWE-89")));
        boolean foundSecret = issues.stream().anyMatch(i -> i.getIssueType().contains("Secret") || (i.getCweId() != null && i.getCweId().equals("CWE-798")));
        boolean foundXss = issues.stream().anyMatch(i -> i.getIssueType().contains("XSS") || (i.getCweId() != null && i.getCweId().equals("CWE-79")));

        assertTrue(foundSqli, "Should identify SQL injection vulnerability");
        assertTrue(foundSecret, "Should identify hardcoded AWS credentials");
        assertTrue(foundXss, "Should identify XSS vulnerability");
    }

    @Test
    @DisplayName("Quality Gate should fail when critical findings exceed threshold")
    void testQualityGateEvaluation() {
        QualityGateConfig config = new QualityGateConfig(
            "Production Gate", "Strict", 0, 2, 75, 80, 75, 8, true
        );

        StringBuilder details = new StringBuilder();
        // 1 critical issue present (max allowed is 0)
        boolean passed = analyzerService.evaluateQualityGate(config, 1, 0, 85, 90, details);

        assertFalse(passed, "Quality gate should FAIL when a critical issue is present");
        assertTrue(details.toString().contains("Critical findings"), "Details should mention critical failure");
    }

    @Test
    @DisplayName("Safe ZIP entry handler should reject Zip Slip path traversal attempts")
    void testZipSlipRejection(@TempDir Path tempDir) {
        File safeDestination = tempDir.resolve("safe_extract").toFile();
        safeDestination.mkdirs();

        ZipEntry maliciousEntry = new ZipEntry("../../evil.sh");

        assertThrows(IOException.class, () -> {
            analyzerService.newFile(safeDestination, maliciousEntry);
        }, "Should throw IOException when entry attempts path traversal outside target directory");
    }

    @Test
    @DisplayName("Zip entry handler should normalize Windows backslash separators cleanly")
    void testBackslashZipEntryNormalization(@TempDir Path tempDir) throws IOException {
        File safeDestination = tempDir.resolve("safe_extract").toFile();
        safeDestination.mkdirs();

        ZipEntry winEntry = new ZipEntry("src\\main\\java\\App.java");
        File resolved = analyzerService.newFile(safeDestination, winEntry);
        assertTrue(resolved.getCanonicalPath().startsWith(safeDestination.getCanonicalPath() + File.separator));
        assertEquals("App.java", resolved.getName());

        ZipEntry maliciousWinEntry = new ZipEntry("..\\..\\evil.sh");
        assertThrows(IOException.class, () -> analyzerService.newFile(safeDestination, maliciousWinEntry));
    }
}
