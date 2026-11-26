package com.codepulse.service;

import com.codepulse.entity.Analysis;
import com.codepulse.entity.Issue;
import com.codepulse.entity.Project;
import com.codepulse.repository.IssueRepository;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class PdfReportService {

    @Autowired
    private IssueRepository issueRepository;

    public ByteArrayInputStream generatePdfReport(Project project, Analysis analysis, List<String> aiSuggestions) {
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Styling Fonts
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, new Color(30, 41, 59));
            Font subTitleFont = FontFactory.getFont(FontFactory.HELVETICA, 11, new Color(100, 116, 139));
            Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, new Color(15, 23, 42));
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.BLACK);
            Font regularFont = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.DARK_GRAY);
            Font smallFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);

            // Header Banner
            Paragraph title = new Paragraph("CodePulse Quality Assurance Report", titleFont);
            title.setAlignment(Element.ALIGN_LEFT);
            document.add(title);

            Paragraph subtitle = new Paragraph("Automated Static Analysis, OWASP Security & Quality Gate Audit Document", subTitleFont);
            subtitle.setSpacingAfter(10);
            document.add(subtitle);

            // Quality Gate Result Banner
            boolean gatePassed = Boolean.TRUE.equals(analysis.getQualityGatePassed());
            PdfPTable gateBanner = new PdfPTable(1);
            gateBanner.setWidthPercentage(100);
            gateBanner.setSpacingAfter(12);

            PdfPCell gateCell = new PdfPCell();
            gateCell.setBackgroundColor(gatePassed ? new Color(240, 253, 244) : new Color(254, 242, 242));
            gateCell.setBorderColor(gatePassed ? new Color(34, 197, 94) : new Color(239, 68, 68));
            gateCell.setPadding(8);

            Font gateFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, gatePassed ? new Color(22, 101, 52) : new Color(153, 27, 27));
            Paragraph gateP = new Paragraph(gatePassed ? "✔ QUALITY GATE: PASSED" : "✖ QUALITY GATE: FAILED", gateFont);
            gateCell.addElement(gateP);

            if (analysis.getQualityGateDetails() != null) {
                Paragraph detailsP = new Paragraph(analysis.getQualityGateDetails(), regularFont);
                gateCell.addElement(detailsP);
            }
            gateBanner.addCell(gateCell);
            document.add(gateBanner);

            // Metadata Box
            PdfPTable metaTable = new PdfPTable(2);
            metaTable.setWidthPercentage(100);
            metaTable.setSpacingAfter(12);

            addMetaCell(metaTable, "Project Name:", project.getProjectName(), boldFont, regularFont);
            addMetaCell(metaTable, "Version / Branch:", (project.getVersion() != null ? project.getVersion() : "1.0.0") + " / " + (project.getBranch() != null ? project.getBranch() : "main"), boldFont, regularFont);
            addMetaCell(metaTable, "Developer:", project.getUser() != null ? project.getUser().getName() : "N/A", boldFont, regularFont);
            addMetaCell(metaTable, "Language Stack:", project.getLanguage(), boldFont, regularFont);
            addMetaCell(metaTable, "Scan Date:", project.getUploadDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")), boldFont, regularFont);
            addMetaCell(metaTable, "Lines of Code / Files:", analysis.getLinesOfCode() + " lines across " + analysis.getTotalFiles() + " files", boldFont, regularFont);
            addMetaCell(metaTable, "Estimated Technical Debt:", (analysis.getTechnicalDebtMinutes() != null ? (analysis.getTechnicalDebtMinutes() / 60) + "h " + (analysis.getTechnicalDebtMinutes() % 60) + "m" : "0m"), boldFont, regularFont);
            addMetaCell(metaTable, "Overall Quality Score:", analysis.getOverallScore() + "/100", boldFont, regularFont);

            document.add(metaTable);

            // Score Metrics Table
            Paragraph scoresHeader = new Paragraph("Engineering Quality Metrics Breakdown", sectionFont);
            scoresHeader.setSpacingAfter(6);
            document.add(scoresHeader);

            PdfPTable scoreTable = new PdfPTable(6);
            scoreTable.setWidthPercentage(100);
            scoreTable.setSpacingAfter(14);

            addScoreHeaderCell(scoreTable, "Maintainability");
            addScoreHeaderCell(scoreTable, "Security");
            addScoreHeaderCell(scoreTable, "Reliability");
            addScoreHeaderCell(scoreTable, "Performance");
            addScoreHeaderCell(scoreTable, "Readability");
            addScoreHeaderCell(scoreTable, "Complexity");

            scoreTable.addCell(createScoreCell(analysis.getMaintainability()));
            scoreTable.addCell(createScoreCell(analysis.getSecurity()));
            scoreTable.addCell(createScoreCell(analysis.getReliability() != null ? analysis.getReliability() : 85));
            scoreTable.addCell(createScoreCell(analysis.getPerformance()));
            scoreTable.addCell(createScoreCell(analysis.getReadability()));
            scoreTable.addCell(createScoreCell(analysis.getComplexity()));

            document.add(scoreTable);

            // Issues Section
            List<Issue> issues = issueRepository.findByAnalysis(analysis);
            Paragraph issuesHeader = new Paragraph("Detailed Findings & Anti-Patterns (" + issues.size() + ")", sectionFont);
            issuesHeader.setSpacingAfter(6);
            document.add(issuesHeader);

            PdfPTable issueTable = new PdfPTable(new float[]{2.2f, 1.1f, 1.3f, 4.2f});
            issueTable.setWidthPercentage(100);
            issueTable.setSpacingAfter(14);

            addTableHeaderCell(issueTable, "Finding / Rule ID");
            addTableHeaderCell(issueTable, "Severity");
            addTableHeaderCell(issueTable, "Location");
            addTableHeaderCell(issueTable, "Description, CWE & Remediation");

            for (Issue issue : issues) {
                PdfPCell nameCell = new PdfPCell();
                nameCell.setPadding(5);
                nameCell.addElement(new Phrase(issue.getIssueType(), boldFont));
                if (issue.getCweId() != null) {
                    nameCell.addElement(new Phrase(issue.getCweId(), smallFont));
                }
                issueTable.addCell(nameCell);

                issueTable.addCell(createSeverityCell(issue.getSeverity().name()));

                PdfPCell locCell = new PdfPCell();
                locCell.setPadding(5);
                locCell.addElement(new Phrase(issue.getFileName(), regularFont));
                locCell.addElement(new Phrase("Line " + issue.getLineNumber(), smallFont));
                issueTable.addCell(locCell);

                PdfPCell descCell = new PdfPCell();
                descCell.setPadding(5);
                descCell.addElement(new Phrase(issue.getDescription(), regularFont));
                Paragraph solP = new Paragraph("Remediation: " + issue.getSolution(), boldFont);
                solP.setSpacingBefore(2);
                descCell.addElement(solP);
                issueTable.addCell(descCell);
            }

            document.add(issueTable);

            // AI Recommendations Section
            if (aiSuggestions != null && !aiSuggestions.isEmpty()) {
                Paragraph aiHeader = new Paragraph("AI-Assisted Architectural Guidance", sectionFont);
                aiHeader.setSpacingAfter(6);
                document.add(aiHeader);

                for (String suggestion : aiSuggestions) {
                    Paragraph item = new Paragraph("• " + suggestion, regularFont);
                    item.setSpacingAfter(3);
                    document.add(item);
                }
            }

            // Developer Remediation Checklist
            Paragraph checkHeader = new Paragraph("Developer Remediation Checklist", sectionFont);
            checkHeader.setSpacingBefore(10);
            checkHeader.setSpacingAfter(6);
            document.add(checkHeader);

            Paragraph c1 = new Paragraph("[ ] 1. Resolve all CRITICAL and HIGH severity findings identified in this audit.", regularFont);
            Paragraph c2 = new Paragraph("[ ] 2. Parameterize dynamic SQL queries to eliminate SQL injection vulnerabilities.", regularFont);
            Paragraph c3 = new Paragraph("[ ] 3. Externalize detected hardcoded credentials and API secrets to environment variables.", regularFont);
            Paragraph c4 = new Paragraph("[ ] 4. Wrap all unmanaged I/O resource allocations into try-with-resources blocks.", regularFont);
            Paragraph c5 = new Paragraph("[ ] 5. Re-run CodePulse QA scan to achieve a green Quality Gate status.", regularFont);
            document.add(c1);
            document.add(c2);
            document.add(c3);
            document.add(c4);
            document.add(c5);

            document.close();
        } catch (Exception ex) {
            throw new RuntimeException("Error generating PDF report: " + ex.getMessage(), ex);
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    private void addMetaCell(PdfPTable table, String label, String value, Font bold, Font regular) {
        PdfPCell cell = new PdfPCell();
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPadding(3);
        Paragraph p = new Paragraph();
        p.add(new Chunk(label + " ", bold));
        p.add(new Chunk(value, regular));
        cell.addElement(p);
        table.addCell(cell);
    }

    private void addScoreHeaderCell(PdfPTable table, String title) {
        PdfPCell cell = new PdfPCell(new Phrase(title, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, Color.WHITE)));
        cell.setBackgroundColor(new Color(30, 41, 59));
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setPadding(5);
        table.addCell(cell);
    }

    private PdfPCell createScoreCell(Integer score) {
        Color color = score >= 80 ? new Color(22, 101, 52) : score >= 60 ? new Color(180, 83, 9) : new Color(185, 28, 28);
        PdfPCell cell = new PdfPCell(new Phrase(score + "/100", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, color)));
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setPadding(6);
        return cell;
    }

    private void addTableHeaderCell(PdfPTable table, String title) {
        PdfPCell cell = new PdfPCell(new Phrase(title, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, Color.WHITE)));
        cell.setBackgroundColor(new Color(51, 65, 85));
        cell.setPadding(5);
        table.addCell(cell);
    }

    private PdfPCell createSeverityCell(String severity) {
        Color color;
        Color bg;
        switch (severity) {
            case "CRITICAL":
                color = new Color(185, 28, 28);
                bg = new Color(254, 242, 242);
                break;
            case "HIGH":
                color = new Color(194, 65, 12);
                bg = new Color(255, 247, 237);
                break;
            case "MEDIUM":
                color = new Color(161, 98, 7);
                bg = new Color(254, 252, 232);
                break;
            default:
                color = new Color(59, 130, 246);
                bg = new Color(239, 246, 255);
                break;
        }
        PdfPCell cell = new PdfPCell(new Phrase(severity, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, color)));
        cell.setBackgroundColor(bg);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setPadding(4);
        return cell;
    }
}
