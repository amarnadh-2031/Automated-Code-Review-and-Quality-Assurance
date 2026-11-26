const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
  PageBreak,
  Header,
  Footer,
  PageNumber,
  NumberFormat
} = require('docx');

async function buildDocx() {
  console.log('Building Automated_Code_Review_Complete_Documentation.docx...');

  const mdPath = path.join(__dirname, '..', 'Automated_Code_Review_Complete_Documentation.md');
  const mdContent = fs.readFileSync(mdPath, 'utf8');

  // Helper styles
  const primaryColor = '1E293B'; // Dark Slate
  const accentColor = '2563EB';  // Blue
  const grayColor = '64748B';
  const tableHeaderBg = 'F1F5F9';
  const codeBg = 'F8FAFC';

  // Sections
  const docChildren = [];

  // ===================== COVER PAGE =====================
  docChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 800, after: 200 },
      children: [
        new TextRun({
          text: "KONERU LAKSHMAIAH EDUCATION FOUNDATION",
          bold: true,
          size: 26,
          color: primaryColor,
          font: "Arial"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 1200 },
      children: [
        new TextRun({
          text: "DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING\nKL UNIVERSITY",
          bold: true,
          size: 22,
          color: accentColor,
          font: "Arial"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 800, after: 400 },
      children: [
        new TextRun({
          text: "ACADEMIC CAPSTONE PROJECT REPORT",
          italics: true,
          size: 22,
          color: grayColor,
          font: "Arial"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [
        new TextRun({
          text: "AUTOMATED CODE REVIEW AND QUALITY ASSURANCE SYSTEM",
          bold: true,
          size: 36,
          color: primaryColor,
          font: "Arial"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 1600 },
      children: [
        new TextRun({
          text: "System Codename: CodePulse (Advanced Enterprise Edition)",
          bold: true,
          size: 24,
          color: accentColor,
          font: "Arial"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 1000, after: 200 },
      children: [
        new TextRun({
          text: "A Multi-Language Static Code Analysis, DevSecOps Vulnerability Management, Quality Gate Governance, and AI-Assisted Remediation Platform",
          size: 22,
          italics: true,
          color: primaryColor,
          font: "Arial"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 1200, after: 100 },
      children: [
        new TextRun({
          text: "Academic Year: 2025 – 2026",
          bold: true,
          size: 22,
          font: "Arial"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [
        new TextRun({
          text: "Technology Stack: Spring Boot 3.2.4 | Java 17 | React 18 | MySQL / H2 | Google Gemini AI",
          size: 20,
          color: grayColor,
          font: "Arial"
        })
      ]
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // Parse markdown lines into Word elements
  const lines = mdContent.split('\n');
  let inCodeBlock = false;
  let codeBuffer = [];
  let inTable = false;
  let tableRows = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    // Skip the first markdown H1 and meta since we have our custom cover page
    if (i < 15 && (line.startsWith('# AUTOMATED') || line.startsWith('## Comprehensive') || line.startsWith('**Project Title:'))) {
      continue;
    }

    // Handle code blocks
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        // flush code block
        inCodeBlock = false;
        const codeText = codeBuffer.join('\n');
        docChildren.push(
          new Paragraph({
            spacing: { before: 120, after: 120 },
            shading: { type: ShadingType.SOLID, color: "F8FAFC", fill: "F8FAFC" },
            border: {
              left: { color: accentColor, space: 10, value: BorderStyle.SINGLE, size: 24 }
            },
            children: [
              new TextRun({
                text: codeText,
                font: "Consolas",
                size: 18,
                color: "1E293B"
              })
            ]
          })
        );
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

    // Handle Markdown Tables
    if (line.startsWith('|') && line.endsWith('|')) {
      if (line.includes('---')) {
        // Separator line, ignore
        continue;
      }
      const cols = line.split('|').slice(1, -1).map(c => c.trim());
      tableRows.push(cols);
      inTable = true;
      continue;
    } else if (inTable) {
      // Flush table
      inTable = false;
      if (tableRows.length > 0) {
        const rows = tableRows.map((cols, rowIndex) => {
          return new TableRow({
            tableHeader: rowIndex === 0,
            children: cols.map(colText => {
              return new TableCell({
                shading: rowIndex === 0 ? { type: ShadingType.SOLID, color: tableHeaderBg, fill: tableHeaderBg } : undefined,
                children: [
                  new Paragraph({
                    spacing: { before: 60, after: 60 },
                    children: [
                      new TextRun({
                        text: colText.replace(/\*\*/g, '').replace(/`/g, ''),
                        bold: rowIndex === 0,
                        size: rowIndex === 0 ? 19 : 18,
                        font: "Arial"
                      })
                    ]
                  })
                ]
              });
            })
          });
        });

        docChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: rows
          }),
          new Paragraph({ spacing: { after: 140 } })
        );
      }
      tableRows = [];
    }

    // Blank lines
    if (line === '') {
      continue;
    }

    // Headings
    if (line.startsWith('# ')) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 360, after: 140 },
          children: [
            new TextRun({
              text: line.replace('# ', '').replace(/\*\*/g, ''),
              bold: true,
              size: 28,
              color: primaryColor,
              font: "Arial"
            })
          ]
        })
      );
    } else if (line.startsWith('## ')) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 120 },
          children: [
            new TextRun({
              text: line.replace('## ', '').replace(/\*\*/g, ''),
              bold: true,
              size: 24,
              color: accentColor,
              font: "Arial"
            })
          ]
        })
      );
    } else if (line.startsWith('### ')) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 240, after: 100 },
          children: [
            new TextRun({
              text: line.replace('### ', '').replace(/\*\*/g, ''),
              bold: true,
              size: 21,
              color: primaryColor,
              font: "Arial"
            })
          ]
        })
      );
    } else if (line.startsWith('#### ')) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_4,
          spacing: { before: 180, after: 80 },
          children: [
            new TextRun({
              text: line.replace('#### ', '').replace(/\*\*/g, ''),
              bold: true,
              size: 19,
              color: grayColor,
              font: "Arial"
            })
          ]
        })
      );
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      docChildren.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { before: 40, after: 40 },
          children: [
            new TextRun({
              text: line.substring(2).replace(/\*\*/g, '').replace(/`/g, ''),
              size: 20,
              font: "Arial"
            })
          ]
        })
      );
    } else if (/^\d+\.\s/.test(line)) {
      const text = line.replace(/^\d+\.\s/, '');
      docChildren.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: [
            new TextRun({
              text: line.match(/^\d+\.\s/)[0],
              bold: true,
              size: 20,
              font: "Arial"
            }),
            new TextRun({
              text: text.replace(/\*\*/g, '').replace(/`/g, ''),
              size: 20,
              font: "Arial"
            })
          ]
        })
      );
    } else {
      // Standard paragraph
      docChildren.push(
        new Paragraph({
          spacing: { before: 60, after: 100 },
          alignment: AlignmentType.JUSTIFY,
          children: [
            new TextRun({
              text: line.replace(/\*\*/g, '').replace(/`/g, ''),
              size: 20,
              font: "Arial"
            })
          ]
        })
      );
    }
  }

  // Create document
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1200, bottom: 1200, left: 1200, right: 1200 }
          }
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: "CodePulse — Automated Code Review & QA System | KL University",
                    size: 16,
                    color: "94A3B8",
                    font: "Arial"
                  })
                ]
              })
            ]
          })
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "Page ",
                    size: 16,
                    color: "94A3B8",
                    font: "Arial"
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: "94A3B8",
                    font: "Arial"
                  }),
                  new TextRun({
                    text: " of ",
                    size: 16,
                    color: "94A3B8",
                    font: "Arial"
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 16,
                    color: "94A3B8",
                    font: "Arial"
                  })
                ]
              })
            ]
          })
        },
        children: docChildren
      }
    ]
  });

  const outPath = path.join(__dirname, '..', 'Automated_Code_Review_Complete_Documentation.docx');
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log('Successfully generated:', outPath, `(${buffer.length} bytes)`);
}

buildDocx().catch(err => {
  console.error('Error generating docx:', err);
  process.exit(1);
});

