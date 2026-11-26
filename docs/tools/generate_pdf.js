const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

function buildPdf() {
  console.log('Building Automated_Code_Review_Complete_Documentation.pdf...');

  const mdPath = path.join(__dirname, '..', 'Automated_Code_Review_Complete_Documentation.md');
  const outPath = path.join(__dirname, '..', 'Automated_Code_Review_Complete_Documentation.pdf');
  const mdContent = fs.readFileSync(mdPath, 'utf8');

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 50, bottom: 50, left: 50, right: 50 },
    bufferPages: true
  });

  const writeStream = fs.createWriteStream(outPath);
  doc.pipe(writeStream);

  // Palette
  const primaryColor = '#1e293b'; // slate-800
  const accentColor = '#2563eb';  // blue-600
  const secondaryColor = '#475569'; // slate-600
  const mutedColor = '#94a3b8';   // slate-400
  const codeBg = '#f1f5f9';
  const tableHeaderBg = '#e2e8f0';

  // ===================== COVER PAGE =====================
  doc.rect(40, 40, 515, 762).lineWidth(2).stroke(accentColor);
  doc.rect(44, 44, 507, 754).lineWidth(0.5).stroke(mutedColor);

  doc.moveDown(4);
  doc.font('Helvetica-Bold').fontSize(16).fillColor(primaryColor).text('KONERU LAKSHMAIAH EDUCATION FOUNDATION', { align: 'center' });
  doc.moveDown(0.4);
  doc.font('Helvetica-Bold').fontSize(12).fillColor(accentColor).text('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', { align: 'center' });
  doc.font('Helvetica-Bold').fontSize(11).fillColor(secondaryColor).text('KL UNIVERSITY (NAAC A++ ACCREDITED)', { align: 'center' });

  doc.moveDown(4);
  doc.font('Helvetica-Oblique').fontSize(12).fillColor(mutedColor).text('ACADEMIC CAPSTONE PROJECT REPORT', { align: 'center' });
  doc.moveDown(0.8);
  doc.font('Helvetica-Bold').fontSize(22).fillColor(primaryColor).text('AUTOMATED CODE REVIEW AND\nQUALITY ASSURANCE SYSTEM', { align: 'center', lineGap: 4 });

  doc.moveDown(1.5);
  doc.font('Helvetica-Bold').fontSize(14).fillColor(accentColor).text('System Codename: CodePulse (Advanced Enterprise Edition)', { align: 'center' });

  doc.moveDown(3);
  doc.font('Helvetica').fontSize(10).fillColor(secondaryColor).text(
    'A Multi-Language Static Code Analysis, DevSecOps Vulnerability Management,\nQuality Gate Governance, and AI-Assisted Code Remediation Platform',
    { align: 'center', lineGap: 3 }
  );

  doc.moveDown(5);
  doc.font('Helvetica-Bold').fontSize(11).fillColor(primaryColor).text('Academic Year: 2025 – 2026', { align: 'center' });
  doc.moveDown(0.4);
  doc.font('Helvetica').fontSize(9).fillColor(secondaryColor).text(
    'Spring Boot 3.2.4 | Java 17 | React 18 | MySQL 8.0 & H2 | Google Gemini AI | OpenPDF',
    { align: 'center' }
  );

  doc.addPage();

  // ===================== CONTENT PARSER =====================
  const lines = mdContent.split('\n');
  let inCodeBlock = false;
  let codeBuffer = [];
  let inTable = false;
  let tableRows = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    // Skip cover lines in MD
    if (i < 15 && (line.startsWith('# AUTOMATED') || line.startsWith('## Comprehensive') || line.startsWith('**Project Title:'))) {
      continue;
    }

    // Code blocks
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        inCodeBlock = false;
        const codeText = codeBuffer.join('\n');
        
        // Render code block box
        doc.moveDown(0.5);
        const yBefore = doc.y;
        doc.font('Courier').fontSize(8.5).fillColor('#0f172a');
        
        // Check if page break is needed
        if (doc.y > 680) {
          doc.addPage();
        }

        const boxWidth = 495;
        const textHeight = doc.heightOfString(codeText, { width: boxWidth - 16 });
        
        doc.rect(50, doc.y, boxWidth, textHeight + 12).fillAndStroke(codeBg, '#cbd5e1');
        doc.fillColor('#0f172a').text(codeText, 58, doc.y + 6, { width: boxWidth - 16 });
        doc.y += 10;
        doc.moveDown(0.5);
        codeBuffer = [];
      } else {
        inCodeBlock = true;
        codeBuffer = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(rawLine);
      continue;
    }

    // Tables
    if (line.startsWith('|') && line.endsWith('|')) {
      if (line.includes('---')) {
        continue;
      }
      const cols = line.split('|').slice(1, -1).map(c => c.trim().replace(/\*\*/g, '').replace(/`/g, ''));
      tableRows.push(cols);
      inTable = true;
      continue;
    } else if (inTable) {
      inTable = false;
      if (tableRows.length > 0) {
        doc.moveDown(0.5);
        if (doc.y > 660) doc.addPage();

        const numCols = tableRows[0].length;
        const colWidth = 495 / numCols;

        tableRows.forEach((row, rIdx) => {
          if (doc.y > 720) doc.addPage();

          const rowY = doc.y;
          let maxCellHeight = 20;

          // Compute max row height
          row.forEach(cell => {
            const h = doc.heightOfString(cell, { width: colWidth - 8 });
            if (h + 8 > maxCellHeight) maxCellHeight = h + 8;
          });

          // Draw row background for header
          if (rIdx === 0) {
            doc.rect(50, rowY, 495, maxCellHeight).fill(tableHeaderBg);
          } else {
            doc.rect(50, rowY, 495, maxCellHeight).stroke('#e2e8f0');
          }

          // Draw cells
          row.forEach((cell, cIdx) => {
            doc.font(rIdx === 0 ? 'Helvetica-Bold' : 'Helvetica')
               .fontSize(rIdx === 0 ? 8.5 : 8)
               .fillColor(primaryColor)
               .text(cell, 54 + (cIdx * colWidth), rowY + 4, { width: colWidth - 8, align: 'left' });
          });

          doc.y = rowY + maxCellHeight;
        });

        doc.moveDown(0.5);
      }
      tableRows = [];
    }

    if (line === '') {
      continue;
    }

    // Headings
    if (line.startsWith('# ')) {
      // H1 starts on fresh page for major chapters
      if (doc.y > 100) doc.addPage();
      doc.font('Helvetica-Bold').fontSize(16).fillColor(primaryColor).text(line.replace('# ', '').replace(/\*\*/g, ''));
      doc.moveDown(0.4);
      doc.rect(50, doc.y, 495, 1.5).fill(accentColor);
      doc.moveDown(0.6);
    } else if (line.startsWith('## ')) {
      if (doc.y > 680) doc.addPage();
      doc.moveDown(0.8);
      doc.font('Helvetica-Bold').fontSize(13).fillColor(accentColor).text(line.replace('## ', '').replace(/\*\*/g, ''));
      doc.moveDown(0.4);
    } else if (line.startsWith('### ')) {
      if (doc.y > 700) doc.addPage();
      doc.moveDown(0.5);
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor(primaryColor).text(line.replace('### ', '').replace(/\*\*/g, ''));
      doc.moveDown(0.3);
    } else if (line.startsWith('#### ')) {
      if (doc.y > 700) doc.addPage();
      doc.moveDown(0.4);
      doc.font('Helvetica-Bold').fontSize(9.5).fillColor(secondaryColor).text(line.replace('#### ', '').replace(/\*\*/g, ''));
      doc.moveDown(0.2);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      const bulletText = line.substring(2).replace(/\*\*/g, '').replace(/`/g, '');
      doc.font('Helvetica').fontSize(9.5).fillColor(primaryColor).text(`•  ${bulletText}`, { indent: 10, lineGap: 2 });
      doc.moveDown(0.2);
    } else if (/^\d+\.\s/.test(line)) {
      const numText = line.replace(/\*\*/g, '').replace(/`/g, '');
      doc.font('Helvetica').fontSize(9.5).fillColor(primaryColor).text(numText, { indent: 10, lineGap: 2 });
      doc.moveDown(0.2);
    } else {
      const paraText = line.replace(/\*\*/g, '').replace(/`/g, '');
      doc.font('Helvetica').fontSize(9.5).fillColor(primaryColor).text(paraText, { align: 'justify', lineGap: 2 });
      doc.moveDown(0.4);
    }
  }

  // ===================== RUNNING HEADERS & FOOTERS =====================
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);

    // Skip cover page
    if (i === 0) continue;

    // Header
    doc.font('Helvetica').fontSize(8).fillColor(mutedColor).text(
      'CodePulse — Automated Code Review & Quality Assurance System | KL University',
      50, 25, { width: 495, align: 'right' }
    );
    doc.rect(50, 37, 495, 0.5).fill('#e2e8f0');

    // Footer
    doc.rect(50, 785, 495, 0.5).fill('#e2e8f0');
    doc.font('Helvetica').fontSize(8).fillColor(mutedColor).text(
      `Page ${i + 1} of ${range.count}`,
      50, 792, { width: 495, align: 'center' }
    );
  }

  doc.end();

  writeStream.on('finish', () => {
    const stats = fs.statSync(outPath);
    console.log('Successfully generated:', outPath, `(${stats.size} bytes)`);
  });
}

buildPdf();

