package com.codepulse;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class CodePulseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = String.format("{\"email\":\"%s\",\"password\":\"%s\"}", email, password);
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    @Test
    @DisplayName("Public health endpoint returns UP")
    void testPublicHealth() throws Exception {
        mockMvc.perform(get("/api/public/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    @DisplayName("Seeded developer can authenticate, view dashboard, notifications, and download seeded PDF reports")
    void testDeveloperFlowAndSeededPdfFallback() throws Exception {
        String token = loginAndGetToken("dev@codepulse.io", "dev123");

        mockMvc.perform(get("/api/analysis/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProjects").isNumber());

        mockMvc.perform(get("/api/notifications/unread-count")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        // ReportController PDF generation
        MvcResult pdfRes1 = mockMvc.perform(get("/api/reports/download/1")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andReturn();
        assertTrue(pdfRes1.getResponse().getContentAsString().startsWith("%PDF-"));

        // Queue report download fallback when disk PDF is absent
        MvcResult pdfRes2 = mockMvc.perform(get("/api/analysis/queue/report/download/1")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andReturn();
        assertTrue(pdfRes2.getResponse().getContentAsString().startsWith("%PDF-"));
    }

    @Test
    @DisplayName("Upload ZIP, run synchronous analysis, rescan, and cascade delete cleanly")
    void testUploadAnalyzeRescanAndCascadeDelete() throws Exception {
        String token = loginAndGetToken("dev@codepulse.io", "dev123");

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(baos)) {
            zos.putNextEntry(new ZipEntry("DemoVuln.java"));
            String javaSrc = "public class DemoVuln { String pwd = \"SuperSecret123\"; void run(java.sql.Statement s, String id) throws Exception { s.executeQuery(\"SELECT * FROM t WHERE id=\" + id); } }";
            zos.write(javaSrc.getBytes(StandardCharsets.UTF_8));
            zos.closeEntry();
        }

        MockMultipartFile file = new MockMultipartFile("file", "demo-vuln.zip", "application/zip", baos.toByteArray());
        MvcResult uploadResult = mockMvc.perform(multipart("/api/projects/upload")
                        .file(file)
                        .param("projectName", "IntegrationTestProject")
                        .param("language", "Java")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode projJson = objectMapper.readTree(uploadResult.getResponse().getContentAsString());
        long projectId = projJson.get("id").asLong();

        // Wait for background queue worker to finish initial scan
        String finalStatus = "";
        for (int i = 0; i < 30; i++) {
            MvcResult pollRes = mockMvc.perform(get("/api/projects/" + projectId)
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andReturn();
            finalStatus = objectMapper.readTree(pollRes.getResponse().getContentAsString()).get("status").asText();
            if ("COMPLETED".equals(finalStatus) || "FAILED".equals(finalStatus)) {
                break;
            }
            Thread.sleep(250);
        }
        assertEquals("COMPLETED", finalStatus);

        // Trigger explicit re-scan to verify unique constraint is handled cleanly
        mockMvc.perform(post("/api/analysis/analyze/" + projectId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.qualityGatePassed").value(false))
                .andExpect(jsonPath("$.issues").isArray());

        // Cascade delete
        mockMvc.perform(delete("/api/projects/" + projectId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Admin audit logs and system health endpoints serialize safely without lazy proxy errors")
    void testAdminEndpoints() throws Exception {
        String adminToken = loginAndGetToken("admin@codepulse.io", "admin123");

        mockMvc.perform(get("/api/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        mockMvc.perform(get("/api/admin/system-health")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }
}

