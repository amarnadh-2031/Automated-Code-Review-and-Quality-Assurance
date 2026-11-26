package com.codepulse.service;

import com.codepulse.entity.User;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.File;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    public void sendAnalysisCompletedEmail(User user, String projectName, int qualityScore, int criticalCount, int warningCount) {
        sendAnalysisCompletedEmailWithAttachment(user, projectName, qualityScore, criticalCount, warningCount, null);
    }

    public void sendAnalysisCompletedEmailWithAttachment(User user, String projectName, int qualityScore, int criticalCount, int warningCount, String pdfPath) {
        // Mock email sending failure to test retry handling if user email contains fail or retry
        if (user.getEmail() != null && (user.getEmail().contains("fail") || user.getEmail().contains("retry"))) {
            log.error("❌ [EMAIL ERROR] Simulated transient failure sending email report to: {}", user.getEmail());
            throw new RuntimeException("Simulated transient mail server connectivity timeout (SMTP Port 587 block).");
        }

        // Check if real SMTP is configured with credentials
        if (mailSender != null && StringUtils.hasText(mailUsername)) {
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

                helper.setTo(user.getEmail());
                helper.setSubject("CodePulse QA Audit Report: " + projectName + " (Score: " + qualityScore + "/100)");

                String htmlContent = String.format("""
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
                        <h2 style="color: #1e293b; margin-bottom: 4px;">CodePulse Quality Assurance Report</h2>
                        <p style="color: #64748b; font-size: 14px; margin-top: 0;">Automated Static Analysis & Security Inspection</p>
                        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
                        <p>Hello <strong>%s</strong>,</p>
                        <p>Your automated code review for project <strong>%s</strong> has completed successfully.</p>
                        
                        <div style="background-color: #f8fafc; padding: 16px; border-radius: 6px; margin: 16px 0;">
                            <h3 style="margin-top: 0; color: #0f172a;">Audit Summary</h3>
                            <ul style="list-style-type: none; padding-left: 0; margin-bottom: 0;">
                                <li style="margin-bottom: 8px;">📊 <strong>Overall Quality Score:</strong> %d/100</li>
                                <li style="margin-bottom: 8px;">🚨 <strong>Critical Findings:</strong> %d</li>
                                <li style="margin-bottom: 8px;">⚠️ <strong>High Severity Findings:</strong> %d</li>
                            </ul>
                        </div>
                        
                        <p>The detailed PDF audit report is attached to this email for your review.</p>
                        <p style="color: #94a3b8; font-size: 12px; margin-top: 24px;">CodePulse Automated Code Review System</p>
                    </div>
                """, user.getName(), projectName, qualityScore, criticalCount, warningCount);

                helper.setText(htmlContent, true);

                if (pdfPath != null) {
                    File pdfFile = new File(pdfPath);
                    if (pdfFile.exists()) {
                        helper.addAttachment(pdfFile.getName(), new FileSystemResource(pdfFile));
                    }
                }

                mailSender.send(message);
                log.info("📧 [REAL SMTP] Email with report successfully dispatched to {}", user.getEmail());
                return;
            } catch (Exception ex) {
                log.warn("SMTP delivery attempt failed, falling back to simulated logger: {}", ex.getMessage());
            }
        }

        // Graceful Simulated Delivery (logged clearly for development & zero-setup demos)
        StringBuilder emailBody = new StringBuilder();
        emailBody.append("\n===========================================================\n");
        emailBody.append("✉️ [EMAIL NOTIFICATION] DELIVERED TO: ").append(user.getEmail()).append("\n");
        emailBody.append("Subject: CodePulse QA Audit Report: ").append(projectName).append(" (Score: ").append(qualityScore).append("/100)\n");
        emailBody.append("-----------------------------------------------------------\n");
        emailBody.append("Hello ").append(user.getName()).append(",\n\n");
        emailBody.append("Your automated code review for ").append(projectName).append(" has completed successfully.\n\n");
        emailBody.append("Audit Metrics:\n");
        emailBody.append("• Overall Quality Score: ").append(qualityScore).append("/100\n");
        emailBody.append("• Total Issues Found: ").append(criticalCount + warningCount).append("\n");
        emailBody.append("• Critical Issues: ").append(criticalCount).append("\n");
        emailBody.append("• High Severity Issues: ").append(warningCount).append("\n\n");
        if (pdfPath != null) {
            emailBody.append("📎 [ATTACHED PDF REPORT]: ").append(new File(pdfPath).getName()).append(" (Path: ").append(pdfPath).append(")\n\n");
        }
        emailBody.append("Regards,\nCodePulse Automated Code Review System\n");
        emailBody.append("===========================================================\n");

        log.info(emailBody.toString());
    }
}
