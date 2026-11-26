const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const ROOT = path.resolve(__dirname, '..', '..');
const MD_PATH = path.join(ROOT, 'Research_Paper_Output', 'Automated_Code_Review_Research_Paper.md');
const PDF_PATH = path.join(ROOT, 'Research_Paper_Output', 'Automated_Code_Review_Research_Paper.pdf');

// Colors (IEEE / Academic Navy & Slate Palette)
const C_NAVY = '#0f2942';
const C_BLUE = '#1e40af';
const C_TEXT = '#111827';
const C_MUTED = '#4b5563';
const C_BORDER = '#cbd5e1';
const C_TBL_HEAD = '#1e3a5f';
const C_TBL_ALT = '#f8fafc';
const C_CODE_BG = '#f1f5f9';

function parseInlineRuns(text) {
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIdx = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push({ text: text.slice(lastIdx, match.index), style: 'normal' });
    }
    const raw = match[0];
    if (raw.startsWith('**')) {
      tokens.push({ text: raw.slice(2, -2).replace(/`/g, ''), style: 'bold' });
    } else if (raw.startsWith('*')) {
      tokens.push({ text: raw.slice(1, -1).replace(/`/g, ''), style: 'italic' });
    } else if (raw.startsWith('`')) {
      tokens.push({ text: raw.slice(1, -1), style: 'code' });
    }
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) {
    tokens.push({ text: text.slice(lastIdx), style: 'normal' });
  }
  // Prevent PDFKit continued:true from trimming leading spaces between segments
  for (let i = 1; i < tokens.length; i++) {
    if (tokens[i].text.startsWith(' ') && !tokens[i - 1].text.endsWith(' ')) {
      tokens[i - 1].text += ' ';
      tokens[i].text = tokens[i].text.slice(1);
    }
  }
  return tokens.filter(t => t.text.length > 0);
}

function stripMarkdown(text) {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1');
}

function renderRichParagraph(doc, text, x, width, options = {}) {
  const fontSize = options.fontSize || 10.2;
  const lineGap = options.lineGap !== undefined ? options.lineGap : 3.0;
  const align = options.align || 'left';
  const baseColor = options.color || C_TEXT;
  const baseFont = options.baseFont || 'Times-Roman';
  const runs = parseInlineRuns(text);
  if (!runs.length) return;

  for (let i = 0; i < runs.length; i++) {
    const r = runs[i];
    const isLast = i === runs.length - 1;
    let font = baseFont;
    let color = baseColor;
    let size = fontSize;
    if (r.style === 'bold') {
      font = baseFont === 'Helvetica' ? 'Helvetica-Bold' : 'Times-Bold';
    } else if (r.style === 'italic') {
      font = baseFont === 'Helvetica' ? 'Helvetica-Oblique' : 'Times-Italic';
    } else if (r.style === 'code') {
      font = 'Courier';
      size = fontSize - 0.8;
      color = '#1e3a8a';
    }
    doc.font(font).fontSize(size).fillColor(color);
    const opts = { width, align, lineGap, continued: !isLast };
    if (i === 0) {
      doc.text(r.text, x, doc.y, opts);
    } else {
      doc.text(r.text, opts);
    }
  }
  doc.font('Times-Roman').fontSize(fontSize).fillColor(C_TEXT);
}

function parseMarkdown(mdText) {
  const lines = mdText.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed || trimmed === '---') {
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      i++;
      const codeLines = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: 'code', lang, content: codeLines.join('\n') });
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      blocks.push({ type: 'image', alt: imgMatch[1], src: imgMatch[2] });
      i++;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h1', text: trimmed.slice(2).trim() });
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', text: trimmed.slice(3).trim() });
      i++;
      continue;
    }
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', text: trimmed.slice(4).trim() });
      i++;
      continue;
    }

    if (trimmed.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|') && lines[i + 1].includes('---')) {
      const parseRow = (rowStr) => {
        const inner = rowStr.replace(/^\|/, '').replace(/\|$/, '');
        return inner.split(/(?<!\\)\|/).map(c => c.replace(/\\\|/g, '|').trim());
      };
      const headers = parseRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const parsed = parseRow(lines[i].trim());
        while (parsed.length < headers.length) parsed.push('');
        rows.push(parsed.slice(0, headers.length));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Figure or Table Caption (possibly followed by parenthetical italic note on same line)
    if (/^\*(Figure|Table)\s+[IVX0-9]+:/.test(trimmed)) {
      blocks.push({ type: 'caption', text: trimmed });
      i++;
      continue;
    }

    const bulletMatch = trimmed.match(/^-\s+(.+)$/);
    if (bulletMatch) {
      blocks.push({ type: 'bullet', marker: '\u2022', text: bulletMatch[1] });
      i++;
      continue;
    }
    const numMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
    if (numMatch) {
      blocks.push({ type: 'bullet', marker: numMatch[1], text: numMatch[2] });
      i++;
      continue;
    }

    const paraLines = [trimmed];
    i++;
    while (i < lines.length) {
      const nxt = lines[i].trim();
      if (!nxt || nxt === '---' || nxt.startsWith('#') || nxt.startsWith('|') || nxt.startsWith('```') ||
          nxt.startsWith('- ') || /^\d+\.\s+/.test(nxt) || /^!\[/.test(nxt) || /^\*(Figure|Table)\s+[IVX0-9]+:/.test(nxt)) {
        break;
      }
      paraLines.push(nxt);
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }
  return blocks;
}

function computeColWidths(headers, rows, totalWidth) {
  const minWidths = headers.map((h, c) => {
    let longestTok = 4;
    const check = (s) => {
      for (const w of stripMarkdown(s).split(/[\s/]+/)) {
        if (w.length <= 24) longestTok = Math.max(longestTok, w.length);
      }
    };
    check(h);
    for (const r of rows) if (r[c]) check(r[c]);
    return Math.min(115, Math.max(24, longestTok * 4.7 + 10));
  });

  const minSum = minWidths.reduce((a, b) => a + b, 0);
  if (minSum >= totalWidth) {
    const scale = totalWidth / minSum;
    return minWidths.map(mw => mw * scale);
  }
  const remaining = totalWidth - minSum;

  const weights = headers.map((h, c) => {
    let avg = stripMarkdown(h).length;
    let mx = avg;
    for (const r of rows) {
      const len = stripMarkdown(r[c] || '').length;
      avg += len;
      mx = Math.max(mx, Math.min(60, len));
    }
    avg = avg / (rows.length + 1);
    return Math.max(4, avg * 0.7 + mx * 0.3);
  });
  const wSum = weights.reduce((a, b) => a + b, 0);
  return minWidths.map((mw, c) => mw + (weights[c] / wSum) * remaining);
}

function buildPdf() {
  const mdText = fs.readFileSync(MD_PATH, 'utf8');
  const blocks = parseMarkdown(mdText);

  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const ML = 54;
  const MR = 54;
  const MT = 62;
  const MB = 58;
  const CW = PAGE_W - ML - MR;
  const MAX_Y = PAGE_H - MB;

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: MT, bottom: MB, left: ML, right: MR },
    bufferPages: true,
    info: {
      Title: 'Automated Code Review and Quality Assurance System (CodePulse): IEEE Research Paper',
      Author: 'Department of Computer Science and Engineering, KL University',
      Subject: 'Static Analysis, Quality Gates, Asynchronous Code Review Architecture'
    }
  });

  const stream = fs.createWriteStream(PDF_PATH);
  doc.pipe(stream);

  const ensureSpace = (neededPt) => {
    if (doc.y + neededPt > MAX_Y) {
      doc.addPage();
      doc.y = MT;
    }
  };

  // ==================== 1. DEDICATED TITLE PAGE ====================
  doc.rect(0, 0, PAGE_W, 12).fill(C_NAVY);
  doc.rect(0, 12, PAGE_W, 3).fill('#2563eb');

  doc.y = 82;
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor(C_BLUE)
     .text('IEEE-STYLE ACADEMIC RESEARCH PAPER  |  SOFTWARE ENGINEERING & SECURITY', ML, doc.y, { width: CW, align: 'center', characterSpacing: 0.8 });

  doc.moveDown(1.4);
  doc.font('Times-Bold').fontSize(21).fillColor(C_NAVY)
     .text('Automated Code Review and Quality Assurance System (CodePulse): Architecture, Static Heuristic Analysis, Asynchronous Execution, and Empirical Evaluation',
       ML, doc.y, { width: CW, align: 'center', lineGap: 4 });

  doc.moveDown(1.2);
  doc.moveTo(ML + 90, doc.y).lineTo(PAGE_W - MR - 90, doc.y).strokeColor('#2563eb').lineWidth(1.5).stroke();
  doc.moveDown(1.6);

  doc.font('Times-Bold').fontSize(12).fillColor(C_TEXT)
     .text('Department of Computer Science and Engineering', ML, doc.y, { width: CW, align: 'center' });
  doc.moveDown(0.3);
  doc.font('Times-Roman').fontSize(11.5).fillColor(C_MUTED)
     .text('KL University', ML, doc.y, { width: CW, align: 'center' });
  doc.moveDown(0.8);
  doc.font('Times-Italic').fontSize(10).fillColor(C_MUTED)
     .text('Prepared Strictly from Verified Repository Inspection & Execution  |  Author Names Intentionally Omitted for Submission',
       ML, doc.y, { width: CW, align: 'center' });

  doc.moveDown(2.2);

  const boxY = doc.y;
  doc.roundedRect(ML + 10, boxY, CW - 20, 185, 6).fillAndStroke('#f8fafc', C_BORDER);
  doc.font('Helvetica-Bold').fontSize(10).fillColor(C_NAVY)
     .text('VERIFIED SYSTEM & EMPIRICAL EVALUATION SNAPSHOT', ML + 26, boxY + 14, { width: CW - 52 });
  doc.moveTo(ML + 26, boxY + 30).lineTo(PAGE_W - MR - 26, boxY + 30).strokeColor(C_BORDER).lineWidth(0.75).stroke();

  const metaRows = [
    ['Target Platform:', 'CodePulse Full-Stack Automated Code Review & QA System'],
    ['Verified Stack:', 'Spring Boot 3.2.4 (Java 17), React 18.2, MUI 5.15, H2/MySQL 8, OpenPDF 1.3.30, Gemini 1.5 Flash'],
    ['Security & Queue:', 'HS256 JWT (3 Roles), Zip Slip/Bomb Guard (5,000 entries / 200 MB), ThreadPoolTaskExecutor (2..6 threads)'],
    ['Analysis Engine:', '18 CWE-Mapped Static Rules across 19 Extensions; 7 Bounded Scores + Technical Debt (mins)'],
    ['Database & API:', '12 Verified SQL Tables (Cascade & Index Specs); 44 Verified REST Endpoints across 8 Controllers'],
    ['Verified Checks:', 'JUnit 5 (4/4 Passed, 8.801s), Vite Production Build (3,209 modules, 12.36s), Sample Scan (11 Findings, Score 30)']
  ];
  let my = boxY + 40;
  for (const [k, v] of metaRows) {
    doc.font('Helvetica-Bold').fontSize(9).fillColor(C_NAVY).text(k, ML + 26, my, { width: 105 });
    doc.font('Helvetica').fontSize(9).fillColor(C_TEXT).text(v, ML + 132, my, { width: CW - 160, lineGap: 1.5 });
    my += 23;
  }

  doc.y = boxY + 210;
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor(C_NAVY)
     .text('PAPER ORGANIZATION', ML, doc.y, { width: CW, align: 'center' });
  doc.moveDown(0.5);
  doc.font('Times-Roman').fontSize(9.8).fillColor(C_MUTED)
     .text(
       'Sections I–IV establish motivation, problem definition, and objectives; Sections V–VIII synthesize peer-reviewed literature and contrast existing systems against CodePulse; ' +
       'Sections IX–XVI detail multi-tier architecture, data flows, 44 REST endpoints, 18 static rules, 12-table SQL schema, and mathematical scoring algorithms; ' +
       'Sections XVII–XXII evaluate empirical scan outputs on sample-projects/vulnerable-ecommerce, test validation, limitations, future enhancements, and conclusions.',
       ML + 18, doc.y, { width: CW - 36, align: 'justify', lineGap: 3.2 }
     );

  // Page 2 begins Abstract & Paper Body
  doc.addPage();
  doc.y = MT;

  let startIdx = blocks.findIndex(b => b.type === 'h2' && b.text === 'Abstract');
  if (startIdx < 0) startIdx = 0;

  for (let bIdx = startIdx; bIdx < blocks.length; bIdx++) {
    const b = blocks[bIdx];

    if (b.type === 'h2') {
      ensureSpace(b.text === 'References' ? 110 : 80);
      if (doc.y > MT + 6) doc.moveDown(0.7);

      if (b.text === 'Abstract' || b.text === 'Keywords') {
        doc.font('Times-Bold').fontSize(11.5).fillColor(C_NAVY).text(b.text.toUpperCase(), ML, doc.y, { width: CW });
        doc.moveDown(0.25);
      } else {
        doc.font('Times-Bold').fontSize(12.5).fillColor(C_NAVY).text(b.text.toUpperCase(), ML, doc.y, { width: CW });
        doc.moveTo(ML, doc.y + 2).lineTo(PAGE_W - MR, doc.y + 2).strokeColor(C_BORDER).lineWidth(0.75).stroke();
        doc.y += 7;
      }
    } else if (b.type === 'h3') {
      ensureSpace(60);
      doc.moveDown(0.45);
      doc.font('Times-BoldItalic').fontSize(11).fillColor(C_BLUE).text(b.text, ML, doc.y, { width: CW });
      doc.moveDown(0.25);
    } else if (b.type === 'paragraph') {
      ensureSpace(32);
      renderRichParagraph(doc, b.text, ML, CW, { fontSize: 10.3, lineGap: 3.3, align: 'justify' });
      doc.moveDown(0.48);
    } else if (b.type === 'bullet') {
      ensureSpace(26);
      const yBefore = doc.y;
      doc.font('Times-Bold').fontSize(10.2).fillColor(C_NAVY).text(b.marker, ML + 8, yBefore, { width: 18 });
      doc.y = yBefore;
      renderRichParagraph(doc, b.text, ML + 26, CW - 26, { fontSize: 10.1, lineGap: 3.1, align: 'justify' });
      doc.moveDown(0.32);
    } else if (b.type === 'caption') {
      ensureSpace(24);
      const cleanCap = b.text.replace(/^\*|\*$/g, '').replace(/\*\(/g, '(').replace(/\)\*$/g, ')').replace(/`([^`]+)`/g, '$1').replace(/\*([^*]+)\*/g, '$1');
      doc.font('Times-Italic').fontSize(9.3).fillColor(C_MUTED)
         .text(cleanCap, ML + 12, doc.y, { width: CW - 24, align: 'center', lineGap: 2.2 });
      doc.moveDown(0.65);
    } else if (b.type === 'image') {
      const imgAbs = path.resolve(path.dirname(MD_PATH), b.src);
      if (fs.existsSync(imgAbs)) {
        const img = doc.openImage(imgAbs);
        const targetW = Math.min(CW, 476);
        const targetH = (img.height / img.width) * targetW;
        ensureSpace(targetH + 38);
        doc.moveDown(0.2);
        const ix = ML + (CW - targetW) / 2;
        const iy = doc.y;
        doc.rect(ix - 2, iy - 2, targetW + 4, targetH + 4).strokeColor(C_BORDER).lineWidth(0.6).stroke();
        doc.image(img, ix, iy, { width: targetW });
        doc.y = iy + targetH + 8;
      }
    } else if (b.type === 'code') {
      const lines = b.content.split('\n');
      const needed = Math.min(260, lines.length * 11.8 + 18);
      ensureSpace(needed);
      const boxStart = doc.y;
      const codeH = lines.length * 11.4 + 14;
      doc.roundedRect(ML, boxStart, CW, codeH, 4).fillAndStroke(C_CODE_BG, C_BORDER);
      doc.font('Courier').fontSize(8.4).fillColor('#0f172a')
         .text(b.content, ML + 10, boxStart + 7, { width: CW - 20, lineGap: 2.0 });
      doc.y = boxStart + codeH + 8;
    } else if (b.type === 'table') {
      const colWidths = computeColWidths(b.headers, b.rows, CW);
      const drawHeaderRow = () => {
        let maxH = 18;
        doc.font('Helvetica-Bold').fontSize(8.0);
        b.headers.forEach((h, c) => {
          const hh = doc.heightOfString(stripMarkdown(h), { width: colWidths[c] - 8, lineGap: 1.2 });
          maxH = Math.max(maxH, hh + 10);
        });
        doc.rect(ML, doc.y, CW, maxH).fill(C_TBL_HEAD);
        let cx = ML;
        const hy = doc.y;
        b.headers.forEach((h, c) => {
          doc.font('Helvetica-Bold').fontSize(8.0).fillColor('#ffffff')
             .text(stripMarkdown(h), cx + 4, hy + 5, { width: colWidths[c] - 8, lineGap: 1.2 });
          cx += colWidths[c];
        });
        doc.y = hy + maxH;
      };

      ensureSpace(55);
      doc.moveDown(0.2);
      drawHeaderRow();

      b.rows.forEach((row, rIdx) => {
        let rowH = 16;
        row.forEach((cell, c) => {
          const isFirstBold = c === 0 || /^\*\*/.test(cell || '');
          doc.font(isFirstBold ? 'Helvetica-Bold' : 'Helvetica').fontSize(7.9);
          const ch = doc.heightOfString(stripMarkdown(cell || ''), { width: colWidths[c] - 8, lineGap: 1.2 });
          rowH = Math.max(rowH, ch + 9);
        });
        if (doc.y + rowH > MAX_Y - 12) {
          doc.addPage();
          doc.y = MT;
          drawHeaderRow();
        }
        const ry = doc.y;
        doc.rect(ML, ry, CW, rowH).fill(rIdx % 2 === 1 ? C_TBL_ALT : '#ffffff');
        doc.rect(ML, ry, CW, rowH).strokeColor('#e2e8f0').lineWidth(0.5).stroke();
        let cx = ML;
        row.forEach((cell, c) => {
          const clean = stripMarkdown(cell || '');
          const isFirstBold = c === 0 || /^\*\*/.test(cell || '');
          doc.font(isFirstBold ? 'Helvetica-Bold' : 'Helvetica').fontSize(7.9).fillColor(C_TEXT)
             .text(clean, cx + 4, ry + 4, { width: colWidths[c] - 8, lineGap: 1.2 });
          cx += colWidths[c];
        });
        doc.y = ry + rowH;
      });
      doc.moveDown(0.5);
    }
  }

  // ==================== RUNNING HEADERS & PAGE NUMBERS ====================
  const range = doc.bufferedPageRange();
  const totalPages = range.count;
  for (let p = 0; p < totalPages; p++) {
    doc.switchToPage(p);
    doc.page.margins.top = 0;
    doc.page.margins.bottom = 0;
    if (p === 0) {
      doc.font('Helvetica').fontSize(8).fillColor(C_MUTED)
         .text('CodePulse Automated Code Review and Quality Assurance System  |  KL University',
           ML, PAGE_H - 36, { width: CW, align: 'center', lineBreak: false });
      continue;
    }
    doc.font('Helvetica').fontSize(7.8).fillColor(C_MUTED)
       .text('AUTOMATED CODE REVIEW AND QUALITY ASSURANCE SYSTEM (CODEPULSE)',
         ML, 28, { width: CW * 0.72, align: 'left', lineBreak: false });
    doc.font('Helvetica-Bold').fontSize(7.8).fillColor(C_NAVY)
       .text('IEEE RESEARCH PAPER',
         ML + CW * 0.72, 28, { width: CW * 0.28, align: 'right', lineBreak: false });
    doc.moveTo(ML, 42).lineTo(PAGE_W - MR, 42).strokeColor(C_BORDER).lineWidth(0.6).stroke();

    doc.moveTo(ML, PAGE_H - 42).lineTo(PAGE_W - MR, PAGE_H - 42).strokeColor(C_BORDER).lineWidth(0.6).stroke();
    doc.font('Helvetica').fontSize(8.2).fillColor(C_MUTED)
       .text('Department of Computer Science and Engineering, KL University',
         ML, PAGE_H - 34, { width: CW * 0.7, align: 'left', lineBreak: false });
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor(C_NAVY)
       .text(`Page ${p + 1} of ${totalPages}`,
         ML + CW * 0.7, PAGE_H - 34, { width: CW * 0.3, align: 'right', lineBreak: false });
  }

  doc.end();
  stream.on('finish', () => {
    const stat = fs.statSync(PDF_PATH);
    console.log(`Generated ${PDF_PATH}: ${totalPages} pages (${stat.size} bytes)`);
  });
}

buildPdf();
