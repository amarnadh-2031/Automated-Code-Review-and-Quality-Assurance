const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  ImageRun, Header, Footer, PageNumber, PageBreak, TableLayoutType
} = require('docx');

const ROOT = path.resolve(__dirname, '..', '..');
const MD_PATH = path.join(ROOT, 'Research_Paper_Output', 'Automated_Code_Review_Research_Paper.md');
const DOCX_PATH = path.join(ROOT, 'Research_Paper_Output', 'Automated_Code_Review_Research_Paper.docx');

const NAVY = '0F2942';
const BLUE = '1E40AF';
const TEXT = '111827';
const MUTED = '4B5563';
const BORDER = 'CBD5E1';
const TBL_HEAD = '1E3A5F';
const TBL_ALT = 'F8FAFC';
const CODE_BG = 'F1F5F9';

function parseInlineRuns(text) {
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIdx = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) tokens.push({ text: text.slice(lastIdx, match.index), style: 'normal' });
    const raw = match[0];
    if (raw.startsWith('**')) tokens.push({ text: raw.slice(2, -2).replace(/`/g, ''), style: 'bold' });
    else if (raw.startsWith('*')) tokens.push({ text: raw.slice(1, -1).replace(/`/g, ''), style: 'italic' });
    else if (raw.startsWith('`')) tokens.push({ text: raw.slice(1, -1), style: 'code' });
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) tokens.push({ text: text.slice(lastIdx), style: 'normal' });
  return tokens.length ? tokens : [{ text, style: 'normal' }];
}

function stripMarkdown(text) {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1');
}

function makeTextRuns(text, baseSizeHalfPt = 21, baseColor = TEXT) {
  return parseInlineRuns(text).map(r => {
    if (r.style === 'bold') {
      return new TextRun({ text: r.text, bold: true, font: 'Times New Roman', size: baseSizeHalfPt, color: baseColor });
    }
    if (r.style === 'italic') {
      return new TextRun({ text: r.text, italics: true, font: 'Times New Roman', size: baseSizeHalfPt, color: baseColor });
    }
    if (r.style === 'code') {
      return new TextRun({ text: r.text, font: 'Courier New', size: baseSizeHalfPt - 2, color: '1E3A8A' });
    }
    return new TextRun({ text: r.text, font: 'Times New Roman', size: baseSizeHalfPt, color: baseColor });
  });
}

function parseMarkdown(mdText) {
  const lines = mdText.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed === '---') { i++; continue; }

    if (trimmed.startsWith('```')) {
      i++;
      const codeLines = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) { codeLines.push(lines[i]); i++; }
      i++;
      blocks.push({ type: 'code', content: codeLines.join('\n') });
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) { blocks.push({ type: 'image', alt: imgMatch[1], src: imgMatch[2] }); i++; continue; }

    if (trimmed.startsWith('# ')) { blocks.push({ type: 'h1', text: trimmed.slice(2).trim() }); i++; continue; }
    if (trimmed.startsWith('## ')) { blocks.push({ type: 'h2', text: trimmed.slice(3).trim() }); i++; continue; }
    if (trimmed.startsWith('### ')) { blocks.push({ type: 'h3', text: trimmed.slice(4).trim() }); i++; continue; }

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

    if (/^\*(Figure|Table)\s+[IVX0-9]+:/.test(trimmed)) { blocks.push({ type: 'caption', text: trimmed }); i++; continue; }

    const bulletMatch = trimmed.match(/^-\s+(.+)$/);
    if (bulletMatch) { blocks.push({ type: 'bullet', marker: '\u2022', text: bulletMatch[1] }); i++; continue; }
    const numMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
    if (numMatch) { blocks.push({ type: 'bullet', marker: numMatch[1], text: numMatch[2] }); i++; continue; }

    const paraLines = [trimmed];
    i++;
    while (i < lines.length) {
      const nxt = lines[i].trim();
      if (!nxt || nxt === '---' || nxt.startsWith('#') || nxt.startsWith('|') || nxt.startsWith('```') ||
          nxt.startsWith('- ') || /^\d+\.\s+/.test(nxt) || /^!\[/.test(nxt) || /^\*(Figure|Table)\s+[IVX0-9]+:/.test(nxt)) break;
      paraLines.push(nxt);
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }
  return blocks;
}

function getPngDimensions(buf) {
  // PNG width/height sit at bytes 16..23
  if (buf.length > 24 && buf.toString('ascii', 1, 4) === 'PNG') {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  return { width: 1600, height: 960 };
}

async function buildDocx() {
  const mdText = fs.readFileSync(MD_PATH, 'utf8');
  const blocks = parseMarkdown(mdText);

  const children = [];

  // ==================== 1. DEDICATED TITLE PAGE ====================
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 700, after: 200 },
      children: [new TextRun({ text: 'IEEE-STYLE ACADEMIC RESEARCH PAPER  |  SOFTWARE ENGINEERING & SECURITY', bold: true, font: 'Calibri', size: 19, color: BLUE })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 100, after: 280 },
      children: [new TextRun({
        text: 'Automated Code Review and Quality Assurance System (CodePulse): Architecture, Static Heuristic Analysis, Asynchronous Execution, and Empirical Evaluation',
        bold: true, font: 'Times New Roman', size: 42, color: NAVY
      })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 60 },
      children: [new TextRun({ text: 'Department of Computer Science and Engineering', bold: true, font: 'Times New Roman', size: 24, color: TEXT })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [new TextRun({ text: 'KL University', font: 'Times New Roman', size: 23, color: MUTED })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 420 },
      children: [new TextRun({
        text: 'Prepared Strictly from Verified Repository Inspection & Execution  |  Author Names Intentionally Omitted for Submission',
        italics: true, font: 'Times New Roman', size: 20, color: MUTED
      })]
    })
  );

  const metaRows = [
    ['Target Platform:', 'CodePulse Full-Stack Automated Code Review & QA System'],
    ['Verified Stack:', 'Spring Boot 3.2.4 (Java 17), React 18.2, MUI 5.15, H2/MySQL 8, OpenPDF 1.3.30, Gemini 1.5 Flash'],
    ['Security & Queue:', 'HS256 JWT (3 Roles), Zip Slip/Bomb Guard (5,000 entries / 200 MB), ThreadPoolTaskExecutor (2..6 threads)'],
    ['Analysis Engine:', '18 CWE-Mapped Static Rules across 19 Extensions; 7 Bounded Scores + Technical Debt (mins)'],
    ['Database & API:', '12 Verified SQL Tables (Cascade & Index Specs); 44 Verified REST Endpoints across 8 Controllers'],
    ['Verified Checks:', 'JUnit 5 (4/4 Passed, 8.801s), Vite Production Build (3,209 modules, 12.36s), Sample Scan (11 Findings, Score 30)']
  ];
  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              columnSpan: 2,
              shading: { type: ShadingType.CLEAR, fill: TBL_HEAD },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'VERIFIED SYSTEM & EMPIRICAL EVALUATION SNAPSHOT', bold: true, font: 'Calibri', size: 20, color: 'FFFFFF' })] })]
            })
          ]
        }),
        ...metaRows.map(([k, v], idx) => new TableRow({
          children: [
            new TableCell({
              width: { size: 26, type: WidthType.PERCENTAGE },
              shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? TBL_ALT : 'FFFFFF' },
              margins: { top: 80, bottom: 80, left: 120, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: k, bold: true, font: 'Calibri', size: 18, color: NAVY })] })]
            }),
            new TableCell({
              width: { size: 74, type: WidthType.PERCENTAGE },
              shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? TBL_ALT : 'FFFFFF' },
              margins: { top: 80, bottom: 80, left: 100, right: 120 },
              children: [new Paragraph({ children: [new TextRun({ text: v, font: 'Calibri', size: 18, color: TEXT })] })]
            })
          ]
        }))
      ]
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 420, after: 80 },
      children: [new TextRun({ text: 'PAPER ORGANIZATION', bold: true, font: 'Calibri', size: 19, color: NAVY })]
    }),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { after: 200 },
      children: [new TextRun({
        text: 'Sections I–IV establish motivation, problem definition, and objectives; Sections V–VIII synthesize peer-reviewed literature and contrast existing systems against CodePulse; ' +
              'Sections IX–XVI detail multi-tier architecture, data flows, 44 REST endpoints, 18 static rules, 12-table SQL schema, and mathematical scoring algorithms; ' +
              'Sections XVII–XXII evaluate empirical scan outputs on sample-projects/vulnerable-ecommerce, test validation, limitations, future enhancements, and conclusions.',
        font: 'Times New Roman', size: 19, color: MUTED
      })]
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // ==================== 2. PAPER BODY ====================
  let startIdx = blocks.findIndex(b => b.type === 'h2' && b.text === 'Abstract');
  if (startIdx < 0) startIdx = 0;

  for (let i = startIdx; i < blocks.length; i++) {
    const b = blocks[i];

    if (b.type === 'h2') {
      const isMinor = (b.text === 'Abstract' || b.text === 'Keywords');
      children.push(new Paragraph({
        heading: HeadingLevel.HEADING_1,
        keepNext: true,
        spacing: { before: isMinor ? 140 : 280, after: 100 },
        border: isMinor ? undefined : { bottom: { color: BORDER, space: 4, style: BorderStyle.SINGLE, size: 6 } },
        children: [new TextRun({ text: b.text.toUpperCase(), bold: true, font: 'Times New Roman', size: isMinor ? 23 : 25, color: NAVY })]
      }));
    } else if (b.type === 'h3') {
      children.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        keepNext: true,
        spacing: { before: 200, after: 80 },
        children: [new TextRun({ text: b.text, bold: true, italics: true, font: 'Times New Roman', size: 22, color: BLUE })]
      }));
    } else if (b.type === 'paragraph') {
      children.push(new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 140, line: 276 },
        children: makeTextRuns(b.text, 21, TEXT)
      }));
    } else if (b.type === 'bullet') {
      children.push(new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: { left: 420, hanging: 240 },
        spacing: { after: 100, line: 270 },
        children: [
          new TextRun({ text: b.marker + '  ', bold: true, font: 'Times New Roman', size: 20, color: NAVY }),
          ...makeTextRuns(b.text, 20, TEXT)
        ]
      }));
    } else if (b.type === 'caption') {
      const cleanCap = b.text.replace(/^\*|\*$/g, '').replace(/\*\(/g, '(').replace(/\)\*$/g, ')').replace(/`([^`]+)`/g, '$1').replace(/\*([^*]+)\*/g, '$1');
      children.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 40, after: 180 },
        children: [new TextRun({ text: cleanCap, italics: true, font: 'Times New Roman', size: 18, color: MUTED })]
      }));
    } else if (b.type === 'image') {
      const imgAbs = path.resolve(path.dirname(MD_PATH), b.src);
      if (fs.existsSync(imgAbs)) {
        const buf = fs.readFileSync(imgAbs);
        const dims = getPngDimensions(buf);
        const wPx = 610; // ~6.35 in fits A4 within margins cleanly
        const hPx = Math.round((dims.height / dims.width) * wPx);
        children.push(new Paragraph({
          alignment: AlignmentType.CENTER,
          keepNext: true,
          spacing: { before: 120, after: 80 },
          children: [new ImageRun({ data: buf, transformation: { width: wPx, height: hPx }, type: 'png' })]
        }));
      }
    } else if (b.type === 'code') {
      const lines = b.content.split('\n');
      children.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                shading: { type: ShadingType.CLEAR, fill: CODE_BG },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
                  left: { style: BorderStyle.SINGLE, size: 12, color: BLUE },
                  right: { style: BorderStyle.SINGLE, size: 4, color: BORDER }
                },
                margins: { top: 100, bottom: 100, left: 140, right: 140 },
                children: lines.map(ln => new Paragraph({
                  spacing: { before: 0, after: 20, line: 240 },
                  children: [new TextRun({ text: ln || ' ', font: 'Courier New', size: 17, color: '0F172A' })]
                }))
              })
            ]
          })
        ]
      }));
      children.push(new Paragraph({ spacing: { after: 100 }, children: [] }));
    } else if (b.type === 'table') {
      const tblRows = [
        new TableRow({
          tableHeader: true,
          cantSplit: true,
          children: b.headers.map(h => new TableCell({
            shading: { type: ShadingType.CLEAR, fill: TBL_HEAD },
            margins: { top: 80, bottom: 80, left: 90, right: 90 },
            children: [new Paragraph({ children: [new TextRun({ text: stripMarkdown(h), bold: true, font: 'Calibri', size: 17, color: 'FFFFFF' })] })]
          }))
        }),
        ...b.rows.map((row, rIdx) => new TableRow({
          cantSplit: true,
          children: row.map((cell, cIdx) => new TableCell({
            shading: { type: ShadingType.CLEAR, fill: rIdx % 2 === 1 ? TBL_ALT : 'FFFFFF' },
            margins: { top: 70, bottom: 70, left: 90, right: 90 },
            children: [new Paragraph({
              children: [new TextRun({
                text: stripMarkdown(cell || ''),
                bold: cIdx === 0 || /^\*\*/.test(cell || ''),
                font: 'Calibri',
                size: 16.5,
                color: TEXT
              })]
            })]
          }))
        }))
      ];
      children.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.AUTOFIT,
        rows: tblRows
      }));
      children.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
    }
  }

  const docxDoc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Times New Roman', size: 21, color: TEXT }
        }
      }
    },
    sections: [
      {
        properties: {
          titlePage: true,
          page: {
            size: { width: 11906, height: 16838 }, // A4 twips
            margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 }
          }
        },
        headers: {
          default: new Header({
            children: [new Paragraph({
              alignment: AlignmentType.RIGHT,
              border: { bottom: { color: BORDER, space: 4, style: BorderStyle.SINGLE, size: 4 } },
              children: [
                new TextRun({ text: 'AUTOMATED CODE REVIEW AND QUALITY ASSURANCE SYSTEM (CODEPULSE)   |   ', font: 'Calibri', size: 16, color: MUTED }),
                new TextRun({ text: 'IEEE RESEARCH PAPER', bold: true, font: 'Calibri', size: 16, color: NAVY })
              ]
            })]
          })
        },
        footers: {
          default: new Footer({
            children: [new Paragraph({
              alignment: AlignmentType.RIGHT,
              border: { top: { color: BORDER, space: 4, style: BorderStyle.SINGLE, size: 4 } },
              children: [
                new TextRun({ text: 'Department of Computer Science and Engineering, KL University          Page ', font: 'Calibri', size: 16, color: MUTED }),
                new TextRun({ children: [PageNumber.CURRENT], bold: true, font: 'Calibri', size: 16, color: NAVY }),
                new TextRun({ text: ' of ', font: 'Calibri', size: 16, color: MUTED }),
                new TextRun({ children: [PageNumber.TOTAL_PAGES], bold: true, font: 'Calibri', size: 16, color: NAVY })
              ]
            })]
          })
        },
        children
      }
    ]
  });

  const buf = await Packer.toBuffer(docxDoc);
  fs.writeFileSync(DOCX_PATH, buf);
  console.log(`Generated ${DOCX_PATH} (${buf.length} bytes)`);
}

buildDocx().catch(err => {
  console.error(err);
  process.exit(1);
});
