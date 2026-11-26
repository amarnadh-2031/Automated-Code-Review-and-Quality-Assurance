package com.codepulse.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class AiSuggestionServiceTest {

    private AiSuggestionService aiService;

    @BeforeEach
    void setUp() {
        aiService = new AiSuggestionService();
    }

    @Test
    @DisplayName("Should redact API keys and passwords from code snippet before AI processing")
    void testSecretRedaction() {
        String sensitiveSnippet = "String apiKey = \"sk-proj-abc1234567890abcdef1234567890\";\nString dbPass = \"mySecretPassword123!\";";
        
        String redacted = aiService.redactSecrets(sensitiveSnippet);

        assertNotNull(redacted);
        assertFalse(redacted.contains("sk-proj-abc1234567890abcdef1234567890"), "Raw API key should be redacted");
        assertFalse(redacted.contains("mySecretPassword123!"), "Raw password should be redacted");
        assertTrue(redacted.contains("[REDACTED_SECRET]") || redacted.contains("[REDACTED_API_KEY]"), "Should insert redacted placeholder");
    }
}
