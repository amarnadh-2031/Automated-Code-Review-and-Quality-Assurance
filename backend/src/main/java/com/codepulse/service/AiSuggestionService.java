package com.codepulse.service;

import com.codepulse.entity.Analysis;
import com.codepulse.entity.Issue;
import com.codepulse.repository.IssueRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class AiSuggestionService {

    private static final Logger log = LoggerFactory.getLogger(AiSuggestionService.class);

    @Value("${app.gemini.api-key:}")
    private String geminiApiKey;

    @Autowired
    private IssueRepository issueRepository;

    /**
     * Redacts secrets, tokens, and passwords from code before sending to any external AI service
     */
    public String redactSecrets(String code) {
        if (code == null) return "";
        String redacted = code.replaceAll("(?i)(sk-[a-zA-Z0-9_-]+)", "[REDACTED_API_KEY]");
        redacted = redacted.replaceAll("(?i)([a-zA-Z0-9_]*(password|passwd|pass|secret|apikey|token|private_key|client_secret)[a-zA-Z0-9_]*)\\s*[:=]\\s*[\"'][^\"']+[\"']", "$1=\"[REDACTED_SECRET]\"");
        redacted = redacted.replaceAll("(?i)(Bearer\\s+)[a-zA-Z0-9_\\-\\.]+", "$1[REDACTED_TOKEN]");
        redacted = redacted.replaceAll("AKIA[0-9A-Z]{16}", "AKIA[REDACTED_AWS_KEY]");
        redacted = redacted.replaceAll("(ghp_[a-zA-Z0-9]{36}|github_pat_[a-zA-Z0-9_]{82})", "[REDACTED_GITHUB_TOKEN]");
        return redacted;
    }

    public List<String> generateSuggestions(Analysis analysis) {
        List<Issue> issues = issueRepository.findByAnalysis(analysis);
        
        if (StringUtils.hasText(geminiApiKey)) {
            try {
                return fetchGeminiSuggestions(analysis, issues);
            } catch (Exception ex) {
                log.warn("Gemini suggestions fallback to offline rules: {}", ex.getMessage());
                return generateRuleBasedSuggestions(analysis, issues);
            }
        } else {
            return generateRuleBasedSuggestions(analysis, issues);
        }
    }

    private List<String> fetchGeminiSuggestions(Analysis analysis, List<Issue> issues) {
        RestTemplate restTemplate = new RestTemplate();
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + geminiApiKey;

        StringBuilder prompt = new StringBuilder();
        prompt.append("Act as a Senior Code Quality and DevSecOps Architect. Provide 4 concise, actionable code refactoring suggestions for a project with:\n");
        prompt.append("- Overall Score: ").append(analysis.getOverallScore()).append("/100\n");
        prompt.append("- Security Score: ").append(analysis.getSecurity()).append("/100\n");
        prompt.append("- Maintainability Score: ").append(analysis.getMaintainability()).append("/100\n");
        prompt.append("- Detected Anti-Patterns:\n");
        for (Issue issue : issues) {
            prompt.append("[").append(issue.getSeverity()).append("] ").append(issue.getIssueType())
                  .append(" in ").append(issue.getFileName()).append(" (Line ").append(issue.getLineNumber()).append(")\n");
            if (issue.getCodeSnippet() != null && !issue.getCodeSnippet().isEmpty() && (issue.getSeverity() == Issue.Severity.CRITICAL || issue.getSeverity() == Issue.Severity.HIGH)) {
                // Ensure secrets are redacted before sending to external model
                prompt.append("  Offending Code Snippet:\n").append(redactSecrets(issue.getCodeSnippet())).append("\n");
            }
        }

        Map<String, Object> textPart = new HashMap<>();
        textPart.put("text", prompt.toString());

        Map<String, Object> partsObj = new HashMap<>();
        partsObj.put("parts", Collections.singletonList(textPart));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", Collections.singletonList(partsObj));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
        ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            Map body = response.getBody();
            List candidates = (List) body.get("candidates");
            if (candidates != null && !candidates.isEmpty()) {
                Map candidate = (Map) candidates.get(0);
                Map content = (Map) candidate.get("content");
                List parts = (List) content.get("parts");
                if (parts != null && !parts.isEmpty()) {
                    Map part = (Map) parts.get(0);
                    String text = (String) part.get("text");
                    return Arrays.asList(text.split("\n\n"));
                }
            }
        }
        return generateRuleBasedSuggestions(analysis, issues);
    }

    /**
     * Interactive AI Finding Assistant for developer Q&A on specific findings
     */
    public Map<String, String> askAiAboutFinding(Long issueId, String question) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new RuntimeException("Issue not found with ID: " + issueId));

        Map<String, String> result = new HashMap<>();
        result.put("issueType", issue.getIssueType());
        result.put("cweId", issue.getCweId());
        result.put("fileName", issue.getFileName());

        if (StringUtils.hasText(geminiApiKey)) {
            try {
                RestTemplate restTemplate = new RestTemplate();
                String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + geminiApiKey;

                String prompt = String.format(
                        "You are an expert software security & clean code architect. A developer asks about finding '%s' (Severity: %s, Category: %s, File: %s, Line: %d).\n" +
                        "Description: %s\n" +
                        "Recommended Solution: %s\n" +
                        "Code snippet: %s\n\n" +
                        "Developer Question: %s\n\n" +
                        "Provide a helpful, precise explanation with a safe corrected code snippet and remediation checklist.",
                        issue.getIssueType(), issue.getSeverity(), issue.getRuleCategory(), issue.getFileName(), issue.getLineNumber(),
                        issue.getDescription(), issue.getSolution(), redactSecrets(issue.getCodeSnippet()),
                        question != null && !question.isBlank() ? question : "How do I safely fix this finding?"
                );

                Map<String, Object> textPart = Map.of("text", prompt);
                Map<String, Object> partsObj = Map.of("parts", List.of(textPart));
                Map<String, Object> requestBody = Map.of("contents", List.of(partsObj));

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);

                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
                ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

                if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                    Map body = response.getBody();
                    List candidates = (List) body.get("candidates");
                    if (candidates != null && !candidates.isEmpty()) {
                        Map candidate = (Map) candidates.get(0);
                        Map content = (Map) candidate.get("content");
                        List parts = (List) content.get("parts");
                        if (parts != null && !parts.isEmpty()) {
                            Map part = (Map) parts.get(0);
                            String text = (String) part.get("text");
                            result.put("explanation", text);
                            result.put("source", "Gemini AI Assistant");
                            return result;
                        }
                    }
                }
            } catch (Exception ex) {
                log.warn("Gemini interactive assistance fallback: {}", ex.getMessage());
            }
        }

        // Offline intelligent rule-based response
        String fallbackResponse = String.format(
                "### Remediation Architecture Guidance for %s\n\n" +
                "**Why this matters:**\n" +
                "This finding in `%s` violates the %s standard. %s\n\n" +
                "**Recommended Action:**\n" +
                "%s\n\n" +
                "**Remediation Checklist:**\n" +
                "- [ ] Review surrounding dependencies in `%s`.\n" +
                "- [ ] Apply parameterization, encapsulation, or boundary checks.\n" +
                "- [ ] Add automated unit tests verifying the fix.\n" +
                "- [ ] Re-run CodePulse QA scan to confirm issue resolution.",
                issue.getIssueType(), issue.getFileName(), issue.getRuleCategory(), issue.getDescription(),
                issue.getSolution(), issue.getFileName()
        );

        result.put("explanation", fallbackResponse);
        result.put("source", "CodePulse Intelligent Rules Engine");
        return result;
    }

    private List<String> generateRuleBasedSuggestions(Analysis analysis, List<Issue> issues) {
        List<String> suggestions = new ArrayList<>();

        if (analysis.getSecurity() < 80) {
            suggestions.add("🛡️ Security Optimization: Move all hardcoded API keys, JWT secrets, and database credentials to environment variables or Spring `@Value` injection.");
        } else {
            suggestions.add("🛡️ Security Best Practice: Enable Content Security Policy (CSP) headers and rate-limiting middleware to guard against brute-force attacks.");
        }

        if (analysis.getMaintainability() < 80) {
            suggestions.add("🧩 Architecture Refactoring: Decompose God Classes and long methods into cohesive sub-components following the Single Responsibility Principle.");
        } else {
            suggestions.add("🧩 Clean Code Practice: Maintain class sizes under 250 lines to keep component complexity low and test coverage high.");
        }

        if (analysis.getComplexity() < 75) {
            suggestions.add("⚡ Complexity Reduction: Convert deeply nested `if-else` blocks into guard clauses with early return statements to flatten control flow.");
        } else {
            suggestions.add("⚡ Performance & Loops: Replace traditional loops with Java Streams or declarative JS array methods (`map`, `filter`, `reduce`) for cleaner state management.");
        }

        if (analysis.getReadability() < 85) {
            suggestions.add("📖 Readability Boost: Replace magic numbers with descriptive constants and add Javadoc/TSDoc annotations for public service contracts.");
        } else {
            suggestions.add("📖 Documentation Standard: Standardize error response structures across REST controllers with a global `@ControllerAdvice` handler.");
        }

        return suggestions;
    }
}
