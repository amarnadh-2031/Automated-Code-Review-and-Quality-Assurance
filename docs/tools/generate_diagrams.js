const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const outDir = path.join(__dirname, 'diagrams');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function renderSvg(filename, svgStr, width = 1600) {
  const resvg = new Resvg(svgStr, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: true, defaultFontFamily: 'Arial' }
  });
  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();
  const fullPath = path.join(outDir, filename);
  fs.writeFileSync(fullPath, pngBuffer);
  console.log(`Generated ${filename}: ${pngData.width}x${pngData.height} (${pngBuffer.length} bytes)`);
}

// Common SVG defs (arrowheads, drop shadow)
const defs = `
<defs>
  <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
  </marker>
  <marker id="arrow-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb"/>
  </marker>
  <marker id="arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/>
  </marker>
  <marker id="arrow-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 1 L 10 5 L 0 9 z" fill="#16a34a"/>
  </marker>
</defs>
`;

// 1. Figure 1: System Architecture
const fig1 = `
<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="680" viewBox="0 0 1100 680" font-family="Arial, Helvetica, sans-serif">
  ${defs}
  <rect width="1100" height="680" fill="#ffffff"/>
  <text x="550" y="30" text-anchor="middle" font-size="18" font-weight="bold" fill="#0f172a">CodePulse Multi-Tier System Architecture</text>

  <!-- Presentation Tier -->
  <rect x="30" y="55" width="1040" height="105" rx="8" fill="#eff6ff" stroke="#3b82f6" stroke-width="2"/>
  <text x="50" y="78" font-size="13" font-weight="bold" fill="#1d4ed8">PRESENTATION TIER (React 18.2 + Vite 5.4 + MUI v5 + Recharts | Port 5173)</text>
  <rect x="60" y="92" width="210" height="52" rx="6" fill="#ffffff" stroke="#60a5fa" stroke-width="1.5"/>
  <text x="165" y="114" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e293b">Public &amp; Auth Portal</text>
  <text x="165" y="132" text-anchor="middle" font-size="10" fill="#475569">Home, Login, Register (JWT)</text>

  <rect x="300" y="92" width="230" height="52" rx="6" fill="#ffffff" stroke="#60a5fa" stroke-width="1.5"/>
  <text x="415" y="114" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e293b">Developer Dashboards</text>
  <text x="415" y="132" text-anchor="middle" font-size="10" fill="#475569">Upload, Queue, Findings, Security</text>

  <rect x="560" y="92" width="230" height="52" rx="6" fill="#ffffff" stroke="#60a5fa" stroke-width="1.5"/>
  <text x="675" y="114" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e293b">Governance &amp; CI/CD Hub</text>
  <text x="675" y="132" text-anchor="middle" font-size="10" fill="#475569">Quality Gates, Analytics, Webhooks</text>

  <rect x="820" y="92" width="220" height="52" rx="6" fill="#ffffff" stroke="#60a5fa" stroke-width="1.5"/>
  <text x="930" y="114" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e293b">Admin &amp; Audit Console</text>
  <text x="930" y="132" text-anchor="middle" font-size="10" fill="#475569">JVM Health, Workers, Audit Trail</text>

  <!-- Arrow Down to Security Gateway -->
  <line x1="550" y1="160" x2="550" y2="195" stroke="#2563eb" stroke-width="2" marker-end="url(#arrow-blue)"/>
  <text x="562" y="182" font-size="10" font-weight="bold" fill="#2563eb">Axios HTTP REST + Authorization: Bearer &lt;JWT&gt;</text>

  <!-- API & Security Tier -->
  <rect x="30" y="198" width="1040" height="90" rx="8" fill="#f8fafc" stroke="#475569" stroke-width="2"/>
  <text x="50" y="220" font-size="13" font-weight="bold" fill="#1e293b">API GATEWAY &amp; SECURITY LAYER (Spring Boot 3.2.4 + Spring Security 6 | Port 8085)</text>
  <rect x="60" y="232" width="290" height="44" rx="5" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="205" y="251" text-anchor="middle" font-size="11" font-weight="bold" fill="#92400e">JwtAuthenticationFilter &amp; Provider</text>
  <text x="205" y="267" text-anchor="middle" font-size="10" fill="#78350f">HS256 Verification, BCrypt, RBAC Guards</text>

  <rect x="375" y="232" width="665" height="44" rx="5" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/>
  <text x="707" y="251" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">8 REST Controllers (44 Verified Endpoints)</text>
  <text x="707" y="267" text-anchor="middle" font-size="10" fill="#475569">Auth | Project | Analysis | CiCd | QualityGate | Notification | Report | Admin</text>

  <!-- Arrow Down to Service Layer -->
  <line x1="370" y1="288" x2="370" y2="322" stroke="#334155" stroke-width="2" marker-end="url(#arrow)"/>
  <line x1="740" y1="288" x2="740" y2="322" stroke="#334155" stroke-width="2" marker-end="url(#arrow)"/>

  <!-- Core Service & Analysis Tier -->
  <rect x="30" y="325" width="750" height="190" rx="8" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
  <text x="50" y="348" font-size="13" font-weight="bold" fill="#166534">CORE BUSINESS LOGIC &amp; ASYNCHRONOUS ANALYSIS ENGINE</text>

  <rect x="50" y="362" width="215" height="65" rx="6" fill="#ffffff" stroke="#22c55e" stroke-width="1.5"/>
  <text x="157" y="383" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">AnalysisQueueManager</text>
  <text x="157" y="400" text-anchor="middle" font-size="10" fill="#475569">ThreadPoolTaskExecutor (Core: 2)</text>
  <text x="157" y="415" text-anchor="middle" font-size="10" fill="#475569">Cancel, Retry &amp; Worker Tracking</text>

  <rect x="295" y="362" width="230" height="65" rx="6" fill="#ffffff" stroke="#22c55e" stroke-width="1.5"/>
  <text x="410" y="383" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">CodeAnalyzerService</text>
  <text x="410" y="400" text-anchor="middle" font-size="10" fill="#475569">Zip Slip &amp; 200MB Bomb Defense</text>
  <text x="410" y="415" text-anchor="middle" font-size="10" fill="#475569">18 Static Rules + 7 Score Formulas</text>

  <rect x="550" y="362" width="210" height="65" rx="6" fill="#ffffff" stroke="#22c55e" stroke-width="1.5"/>
  <text x="655" y="383" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">Quality Gate Evaluator</text>
  <text x="655" y="400" text-anchor="middle" font-size="10" fill="#475569">Critical/High/Score Thresholds</text>
  <text x="655" y="415" text-anchor="middle" font-size="10" fill="#475569">Tech Debt (Mins) &amp; Gate Status</text>

  <line x1="265" y1="395" x2="293" y2="395" stroke="#16a34a" stroke-width="1.8" marker-end="url(#arrow-green)"/>
  <line x1="525" y1="395" x2="548" y2="395" stroke="#16a34a" stroke-width="1.8" marker-end="url(#arrow-green)"/>

  <rect x="50" y="440" width="225" height="60" rx="6" fill="#ffffff" stroke="#22c55e" stroke-width="1.5"/>
  <text x="162" y="460" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">AiSuggestionService</text>
  <text x="162" y="476" text-anchor="middle" font-size="10" fill="#475569">Regex Secret Redactor</text>
  <text x="162" y="490" text-anchor="middle" font-size="10" fill="#475569">Gemini 1.5 + Offline Rules</text>

  <rect x="295" y="440" width="230" height="60" rx="6" fill="#ffffff" stroke="#22c55e" stroke-width="1.5"/>
  <text x="410" y="460" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">PdfReportService (OpenPDF)</text>
  <text x="410" y="476" text-anchor="middle" font-size="10" fill="#475569">A4 Executive PDF Generation</text>
  <text x="410" y="490" text-anchor="middle" font-size="10" fill="#475569">Checklists &amp; Severity Badges</text>

  <rect x="550" y="440" width="210" height="60" rx="6" fill="#ffffff" stroke="#22c55e" stroke-width="1.5"/>
  <text x="655" y="460" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">Email &amp; Audit Services</text>
  <text x="655" y="476" text-anchor="middle" font-size="10" fill="#475569">Spring Mail Attachment Dispatch</text>
  <text x="655" y="490" text-anchor="middle" font-size="10" fill="#475569">AuditLog Activity Persistence</text>

  <!-- External Integrations Box -->
  <rect x="800" y="325" width="270" height="190" rx="8" fill="#faf5ff" stroke="#9333ea" stroke-width="2"/>
  <text x="935" y="348" text-anchor="middle" font-size="13" font-weight="bold" fill="#6b21a8">EXTERNAL INTEGRATIONS</text>

  <rect x="820" y="365" width="230" height="40" rx="5" fill="#ffffff" stroke="#c084fc" stroke-width="1.5"/>
  <text x="935" y="382" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">Google Gemini 1.5 Flash API</text>
  <text x="935" y="397" text-anchor="middle" font-size="9.5" fill="#475569">HTTPS REST (Optional GEMINI_API_KEY)</text>

  <rect x="820" y="416" width="230" height="40" rx="5" fill="#ffffff" stroke="#c084fc" stroke-width="1.5"/>
  <text x="935" y="433" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">SMTP Mail Server</text>
  <text x="935" y="448" text-anchor="middle" font-size="9.5" fill="#475569">MIME Attachments + Sim Fallback</text>

  <rect x="820" y="467" width="230" height="40" rx="5" fill="#ffffff" stroke="#c084fc" stroke-width="1.5"/>
  <text x="935" y="484" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">GitHub Actions &amp; Jenkins</text>
  <text x="935" y="499" text-anchor="middle" font-size="9.5" fill="#475569">Webhooks &amp; /api/cicd/scan-trigger</text>

  <line x1="780" y1="395" x2="818" y2="385" stroke="#9333ea" stroke-width="1.5" stroke-dasharray="4,3" marker-end="url(#arrow)"/>
  <line x1="780" y1="455" x2="818" y2="436" stroke="#9333ea" stroke-width="1.5" stroke-dasharray="4,3" marker-end="url(#arrow)"/>

  <!-- Persistence Tier -->
  <rect x="30" y="548" width="1040" height="105" rx="8" fill="#fff7ed" stroke="#ea580c" stroke-width="2"/>
  <text x="50" y="570" font-size="13" font-weight="bold" fill="#9a3412">PERSISTENCE &amp; STORAGE TIER (Spring Data JPA / Hibernate ORM)</text>

  <rect x="60" y="584" width="310" height="55" rx="6" fill="#ffffff" stroke="#fb923c" stroke-width="1.5"/>
  <text x="215" y="606" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e293b">H2 In-Memory Database (Default)</text>
  <text x="215" y="624" text-anchor="middle" font-size="10" fill="#475569">jdbc:h2:mem:codepulsedb | 12 Tables + Console</text>

  <rect x="395" y="584" width="310" height="55" rx="6" fill="#ffffff" stroke="#fb923c" stroke-width="1.5"/>
  <text x="550" y="606" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e293b">MySQL 8.0 Server (Production Profile)</text>
  <text x="550" y="624" text-anchor="middle" font-size="10" fill="#475569">schema_mysql.sql | FK Cascades &amp; Indexes</text>

  <rect x="730" y="584" width="310" height="55" rx="6" fill="#ffffff" stroke="#fb923c" stroke-width="1.5"/>
  <text x="885" y="606" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e293b">Local Filesystem Storage</text>
  <text x="885" y="624" text-anchor="middle" font-size="10" fill="#475569">uploads/ (ZIPs) | reports/ (PDFs) | tmpdir</text>

  <line x1="215" y1="515" x2="215" y2="546" stroke="#ea580c" stroke-width="2" marker-end="url(#arrow)"/>
  <line x1="550" y1="515" x2="550" y2="546" stroke="#ea580c" stroke-width="2" marker-end="url(#arrow)"/>
</svg>`;

// 2. Figure 2: Use Case Diagram
const fig2 = `
<svg xmlns="http://www.w3.org/2000/svg" width="1050" height="620" viewBox="0 0 1050 620" font-family="Arial, Helvetica, sans-serif">
  ${defs}
  <rect width="1050" height="620" fill="#ffffff"/>
  <text x="525" y="28" text-anchor="middle" font-size="18" font-weight="bold" fill="#0f172a">CodePulse Role-Based Use-Case Diagram</text>

  <!-- System Boundary -->
  <rect x="240" y="48" width="570" height="550" rx="10" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
  <text x="525" y="72" text-anchor="middle" font-size="14" font-weight="bold" fill="#1e293b">CodePulse Automated Code Review System</text>

  <!-- Use Cases (Ovals) -->
  <ellipse cx="525" cy="112" rx="150" ry="23" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="525" y="117" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#1e293b">UC1: Authenticate &amp; Register (JWT)</text>

  <ellipse cx="525" cy="170" rx="155" ry="23" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="525" y="175" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#1e293b">UC2: Upload Single / Bulk ZIP Codebase</text>

  <ellipse cx="525" cy="228" rx="160" ry="23" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="525" y="233" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#1e293b">UC3: Monitor Queue, Cancel &amp; Retry Jobs</text>

  <ellipse cx="525" cy="286" rx="165" ry="23" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="525" y="291" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#1e293b">UC4: Inspect Findings, Assign &amp; Comment</text>

  <ellipse cx="525" cy="344" rx="160" ry="23" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="525" y="349" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#1e293b">UC5: Request AI Remediation Guidance</text>

  <ellipse cx="525" cy="402" rx="155" ry="23" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="525" y="407" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#1e293b">UC6: Download Executive PDF Audit</text>

  <ellipse cx="525" cy="460" rx="165" ry="23" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.5"/>
  <text x="525" y="465" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#166534">UC7: Configure Quality Gate Thresholds</text>

  <ellipse cx="525" cy="518" rx="165" ry="23" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="525" y="523" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#92400e">UC8: Monitor JVM Health, Workers &amp; Audits</text>

  <ellipse cx="525" cy="570" rx="165" ry="21" fill="#faf5ff" stroke="#9333ea" stroke-width="1.5"/>
  <text x="525" y="575" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#6b21a8">UC9: Trigger CI/CD Webhook &amp; Pipeline Gate</text>

  <!-- Left Actors -->
  <!-- Developer -->
  <circle cx="95" cy="180" r="16" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
  <line x1="95" y1="196" x2="95" y2="240" stroke="#1d4ed8" stroke-width="2"/>
  <line x1="65" y1="212" x2="125" y2="212" stroke="#1d4ed8" stroke-width="2"/>
  <line x1="95" y1="240" x2="72" y2="275" stroke="#1d4ed8" stroke-width="2"/>
  <line x1="95" y1="240" x2="118" y2="275" stroke="#1d4ed8" stroke-width="2"/>
  <text x="95" y="295" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e3a8a">Developer</text>

  <!-- Project Manager -->
  <circle cx="95" cy="410" r="16" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
  <line x1="95" y1="426" x2="95" y2="470" stroke="#15803d" stroke-width="2"/>
  <line x1="65" y1="442" x2="125" y2="442" stroke="#15803d" stroke-width="2"/>
  <line x1="95" y1="470" x2="72" y2="505" stroke="#15803d" stroke-width="2"/>
  <line x1="95" y1="470" x2="118" y2="505" stroke="#15803d" stroke-width="2"/>
  <text x="95" y="525" text-anchor="middle" font-size="13" font-weight="bold" fill="#14532d">Project Manager</text>

  <!-- Right Actors -->
  <!-- Administrator -->
  <circle cx="955" cy="230" r="16" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
  <line x1="955" y1="246" x2="955" y2="290" stroke="#b45309" stroke-width="2"/>
  <line x1="925" y1="262" x2="985" y2="262" stroke="#b45309" stroke-width="2"/>
  <line x1="955" y1="290" x2="932" y2="325" stroke="#b45309" stroke-width="2"/>
  <line x1="955" y1="290" x2="978" y2="325" stroke="#b45309" stroke-width="2"/>
  <text x="955" y="345" text-anchor="middle" font-size="13" font-weight="bold" fill="#78350f">Administrator</text>

  <!-- CI/CD Agent -->
  <rect x="875" y="530" width="150" height="52" rx="6" fill="#faf5ff" stroke="#7e22ce" stroke-width="2"/>
  <text x="950" y="553" text-anchor="middle" font-size="12" font-weight="bold" fill="#581c87">&lt;&lt;External System&gt;&gt;</text>
  <text x="950" y="570" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#6b21a8">GitHub / Jenkins CI</text>

  <!-- Connections -->
  <line x1="125" y1="205" x2="375" y2="115" stroke="#2563eb" stroke-width="1.5"/>
  <line x1="125" y1="212" x2="370" y2="170" stroke="#2563eb" stroke-width="1.5"/>
  <line x1="125" y1="220" x2="365" y2="228" stroke="#2563eb" stroke-width="1.5"/>
  <line x1="125" y1="228" x2="360" y2="286" stroke="#2563eb" stroke-width="1.5"/>
  <line x1="125" y1="235" x2="365" y2="344" stroke="#2563eb" stroke-width="1.5"/>
  <line x1="125" y1="242" x2="370" y2="402" stroke="#2563eb" stroke-width="1.5"/>

  <line x1="125" y1="435" x2="365" y2="286" stroke="#16a34a" stroke-width="1.5"/>
  <line x1="125" y1="445" x2="370" y2="402" stroke="#16a34a" stroke-width="1.5"/>
  <line x1="125" y1="455" x2="360" y2="460" stroke="#16a34a" stroke-width="1.5"/>
  <line x1="125" y1="465" x2="360" y2="518" stroke="#16a34a" stroke-width="1.5"/>

  <line x1="925" y1="255" x2="675" y2="115" stroke="#d97706" stroke-width="1.5"/>
  <line x1="925" y1="270" x2="690" y2="460" stroke="#d97706" stroke-width="1.5"/>
  <line x1="925" y1="285" x2="690" y2="518" stroke="#d97706" stroke-width="1.5"/>

  <line x1="875" y1="556" x2="690" y2="570" stroke="#9333ea" stroke-width="1.8" marker-end="url(#arrow)"/>
</svg>`;

// 3. Figure 3: Level-1 Data Flow Diagram (DFD)
const fig3 = `
<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="640" viewBox="0 0 1100 640" font-family="Arial, Helvetica, sans-serif">
  ${defs}
  <rect width="1100" height="640" fill="#ffffff"/>
  <text x="550" y="30" text-anchor="middle" font-size="18" font-weight="bold" fill="#0f172a">CodePulse Level-1 Data Flow Diagram (DFD)</text>

  <!-- External Entities -->
  <rect x="30" y="80" width="150" height="55" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
  <text x="105" y="105" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">Developer / User</text>
  <text x="105" y="122" text-anchor="middle" font-size="10" fill="#1d4ed8">External Entity</text>

  <rect x="30" y="210" width="150" height="55" fill="#faf5ff" stroke="#7e22ce" stroke-width="2"/>
  <text x="105" y="235" text-anchor="middle" font-size="12" font-weight="bold" fill="#581c87">CI/CD Pipeline</text>
  <text x="105" y="252" text-anchor="middle" font-size="10" fill="#7e22ce">GitHub / Jenkins</text>

  <rect x="910" y="340" width="160" height="55" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
  <text x="990" y="365" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">Google Gemini API</text>
  <text x="990" y="382" text-anchor="middle" font-size="10" fill="#b45309">External LLM Service</text>

  <rect x="910" y="520" width="160" height="55" fill="#fee2e2" stroke="#b91c1c" stroke-width="2"/>
  <text x="990" y="545" text-anchor="middle" font-size="12" font-weight="bold" fill="#7f1d1d">SMTP Mail Server</text>
  <text x="990" y="562" text-anchor="middle" font-size="10" fill="#b91c1c">External Mail Relay</text>

  <!-- Processes (Circles / Rounded Boxes) -->
  <rect x="260" y="75" width="180" height="65" rx="30" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
  <text x="350" y="103" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#14532d">1.0 Ingest &amp; Validate</text>
  <text x="350" y="120" text-anchor="middle" font-size="10" fill="#166534">ZIP Check &amp; Job Queue</text>

  <rect x="530" y="75" width="180" height="65" rx="30" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
  <text x="620" y="103" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#14532d">2.0 Extract &amp; Filter</text>
  <text x="620" y="120" text-anchor="middle" font-size="10" fill="#166534">Zip Slip / Bomb Guard</text>

  <rect x="260" y="245" width="190" height="65" rx="30" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
  <text x="355" y="273" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#14532d">3.0 Static Rule Scan</text>
  <text x="355" y="290" text-anchor="middle" font-size="10" fill="#166534">18 Rules &amp; CWE Mapping</text>

  <rect x="540" y="245" width="190" height="65" rx="30" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
  <text x="635" y="273" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#14532d">4.0 Score &amp; Gate Eval</text>
  <text x="635" y="290" text-anchor="middle" font-size="10" fill="#166534">7 Metrics + Tech Debt</text>

  <rect x="540" y="385" width="190" height="65" rx="30" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
  <text x="635" y="413" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#14532d">5.0 Redact &amp; AI Guide</text>
  <text x="635" y="430" text-anchor="middle" font-size="10" fill="#166534">Regex Scrub + Gemini</text>

  <rect x="540" y="515" width="190" height="65" rx="30" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
  <text x="635" y="543" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#14532d">6.0 Report &amp; Dispatch</text>
  <text x="635" y="560" text-anchor="middle" font-size="10" fill="#166534">OpenPDF + Notifications</text>

  <!-- Data Stores (Open-ended rectangles) -->
  <path d="M 810 80 L 1060 80 M 810 130 L 1060 130" stroke="#ea580c" stroke-width="2"/>
  <rect x="810" y="80" width="250" height="50" fill="#fff7ed" stroke="none"/>
  <line x1="810" y1="80" x2="1060" y2="80" stroke="#ea580c" stroke-width="2"/>
  <line x1="810" y1="130" x2="1060" y2="130" stroke="#ea580c" stroke-width="2"/>
  <line x1="810" y1="80" x2="810" y2="130" stroke="#ea580c" stroke-width="2"/>
  <text x="935" y="102" text-anchor="middle" font-size="11" font-weight="bold" fill="#9a3412">D1: uploads/ &amp; projects</text>
  <text x="935" y="120" text-anchor="middle" font-size="9.5" fill="#c2410c">ZIP Archives &amp; ReviewJobs</text>

  <rect x="240" y="410" width="210" height="50" fill="#fff7ed" stroke="none"/>
  <line x1="240" y1="410" x2="450" y2="410" stroke="#ea580c" stroke-width="2"/>
  <line x1="240" y1="460" x2="450" y2="460" stroke="#ea580c" stroke-width="2"/>
  <line x1="240" y1="410" x2="240" y2="460" stroke="#ea580c" stroke-width="2"/>
  <text x="345" y="432" text-anchor="middle" font-size="11" font-weight="bold" fill="#9a3412">D2: issues &amp; analysis</text>
  <text x="345" y="450" text-anchor="middle" font-size="9.5" fill="#c2410c">Findings, CWEs, Scores, Gate</text>

  <rect x="240" y="520" width="210" height="50" fill="#fff7ed" stroke="none"/>
  <line x1="240" y1="520" x2="450" y2="520" stroke="#ea580c" stroke-width="2"/>
  <line x1="240" y1="570" x2="450" y2="570" stroke="#ea580c" stroke-width="2"/>
  <line x1="240" y1="520" x2="240" y2="570" stroke="#ea580c" stroke-width="2"/>
  <text x="345" y="542" text-anchor="middle" font-size="11" font-weight="bold" fill="#9a3412">D3: reports/ &amp; notifications</text>
  <text x="345" y="560" text-anchor="middle" font-size="9.5" fill="#c2410c">PDF Files, Email &amp; AuditLogs</text>

  <!-- Flows -->
  <line x1="180" y1="107" x2="258" y2="107" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="218" y="99" text-anchor="middle" font-size="9.5" fill="#334155">.zip + Meta</text>

  <line x1="180" y1="230" x2="275" y2="132" stroke="#7e22ce" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="215" y="170" text-anchor="middle" font-size="9.5" fill="#7e22ce">Webhook</text>

  <line x1="440" y1="107" x2="528" y2="107" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="710" y1="107" x2="808" y2="107" stroke="#ea580c" stroke-width="1.6" marker-end="url(#arrow)"/>

  <line x1="620" y1="140" x2="395" y2="243" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="530" y="188" text-anchor="middle" font-size="9.5" fill="#334155">Source Files</text>

  <line x1="450" y1="277" x2="538" y2="277" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="494" y="269" text-anchor="middle" font-size="9.5" fill="#334155">Issues</text>

  <line x1="355" y1="310" x2="355" y2="408" stroke="#ea580c" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="590" y1="310" x2="430" y2="408" stroke="#ea580c" stroke-width="1.6" marker-end="url(#arrow)"/>

  <line x1="635" y1="310" x2="635" y2="383" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="730" y1="417" x2="908" y2="367" stroke="#b45309" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="820" y="382" text-anchor="middle" font-size="9.5" fill="#b45309">Redacted Prompt</text>

  <line x1="635" y1="450" x2="635" y2="513" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="540" y1="547" x2="452" y2="547" stroke="#ea580c" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="730" y1="547" x2="908" y2="547" stroke="#b91c1c" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="820" y="539" text-anchor="middle" font-size="9.5" fill="#b91c1c">PDF Attachment</text>
</svg>`;

// 4. Figure 4: System Workflow Flowchart
const fig4 = `
<svg xmlns="http://www.w3.org/2000/svg" width="1050" height="720" viewBox="0 0 1050 720" font-family="Arial, Helvetica, sans-serif">
  ${defs}
  <rect width="1050" height="720" fill="#ffffff"/>
  <text x="525" y="28" text-anchor="middle" font-size="18" font-weight="bold" fill="#0f172a">CodePulse Automated Scan &amp; Quality Gate Flowchart</text>

  <!-- Start -->
  <rect x="405" y="48" width="240" height="38" rx="19" fill="#1e293b"/>
  <text x="525" y="72" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">START: Project Archive Upload</text>
  <line x1="525" y1="86" x2="525" y2="112" stroke="#334155" stroke-width="2" marker-end="url(#arrow)"/>

  <!-- Decision 1: Auth & Valid ZIP -->
  <polygon points="525,114 685,152 525,190 365,152" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="525" y="149" text-anchor="middle" font-size="11" font-weight="bold" fill="#78350f">Valid JWT &amp; .zip</text>
  <text x="525" y="164" text-anchor="middle" font-size="10" fill="#78350f">Extension (&lt;= 50MB)?</text>

  <line x1="685" y1="152" x2="795" y2="152" stroke="#dc2626" stroke-width="2" marker-end="url(#arrow-red)"/>
  <text x="738" y="144" text-anchor="middle" font-size="10" font-weight="bold" fill="#dc2626">NO</text>
  <rect x="798" y="130" width="215" height="44" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="905" y="149" text-anchor="middle" font-size="11" font-weight="bold" fill="#991b1b">Return HTTP 400 / 401</text>
  <text x="905" y="164" text-anchor="middle" font-size="9.5" fill="#991b1b">Reject Invalid Request</text>

  <line x1="525" y1="190" x2="525" y2="218" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)"/>
  <text x="542" y="208" font-size="10" font-weight="bold" fill="#16a34a">YES</text>

  <!-- Step 2: Enqueue -->
  <rect x="345" y="220" width="360" height="44" rx="6" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="525" y="239" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e3a8a">Persist Project &amp; ReviewJob (Status: QUEUED)</text>
  <text x="525" y="255" text-anchor="middle" font-size="10" fill="#1d4ed8">Submit to AnalysisQueueManager Worker Thread</text>
  <line x1="525" y1="264" x2="525" y2="290" stroke="#334155" stroke-width="2" marker-end="url(#arrow)"/>

  <!-- Decision 2: Zip Slip / Zip Bomb -->
  <polygon points="525,292 705,332 525,372 345,332" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="525" y="328" text-anchor="middle" font-size="11" font-weight="bold" fill="#78350f">Canonical Path Safe &amp;</text>
  <text x="525" y="344" text-anchor="middle" font-size="10" fill="#78350f">Entries &lt;= 5000, Size &lt;= 200MB?</text>

  <line x1="705" y1="332" x2="795" y2="332" stroke="#dc2626" stroke-width="2" marker-end="url(#arrow-red)"/>
  <text x="748" y="324" text-anchor="middle" font-size="10" font-weight="bold" fill="#dc2626">NO</text>
  <rect x="798" y="308" width="215" height="48" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="905" y="328" text-anchor="middle" font-size="11" font-weight="bold" fill="#991b1b">Abort: Security Exception</text>
  <text x="905" y="344" text-anchor="middle" font-size="9.5" fill="#991b1b">Status=FAILED, Cleanup Temp</text>

  <line x1="525" y1="372" x2="525" y2="400" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)"/>
  <text x="542" y="390" font-size="10" font-weight="bold" fill="#16a34a">YES</text>

  <!-- Step 3: Filter & Scan -->
  <rect x="330" y="402" width="390" height="48" rx="6" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.5"/>
  <text x="525" y="422" text-anchor="middle" font-size="11" font-weight="bold" fill="#14532d">Discover Valid Code &amp; Execute 18 Static Rules</text>
  <text x="525" y="438" text-anchor="middle" font-size="10" fill="#166534">Exclude node_modules/.git/target | Extract Snippets &amp; CWEs</text>
  <line x1="525" y1="450" x2="525" y2="476" stroke="#334155" stroke-width="2" marker-end="url(#arrow)"/>

  <!-- Step 4: Scoring -->
  <rect x="330" y="478" width="390" height="44" rx="6" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="525" y="497" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e3a8a">Compute 7 Quality Dimension Scores &amp; Tech Debt</text>
  <text x="525" y="513" text-anchor="middle" font-size="10" fill="#1d4ed8">Evaluate Default QualityGateConfig Thresholds</text>
  <line x1="525" y1="522" x2="525" y2="548" stroke="#334155" stroke-width="2" marker-end="url(#arrow)"/>

  <!-- Step 5: AI & PDF -->
  <rect x="330" y="550" width="390" height="48" rx="6" fill="#faf5ff" stroke="#9333ea" stroke-width="1.5"/>
  <text x="525" y="570" text-anchor="middle" font-size="11" font-weight="bold" fill="#581c87">Redact Secrets -&gt; AI Remediation -&gt; OpenPDF Report</text>
  <text x="525" y="586" text-anchor="middle" font-size="10" fill="#6b21a8">Dispatch SMTP Email Attachment &amp; In-App Notification</text>
  <line x1="525" y1="598" x2="525" y2="624" stroke="#334155" stroke-width="2" marker-end="url(#arrow)"/>

  <!-- Step 6: Cleanup & End -->
  <rect x="355" y="626" width="340" height="40" rx="6" fill="#f1f5f9" stroke="#475569" stroke-width="1.5"/>
  <text x="525" y="644" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">Purge Extracted Temp Workspace (cleanupTempFiles)</text>
  <text x="525" y="658" text-anchor="middle" font-size="10" fill="#475569">Update Job Status: COMPLETED (100%)</text>
  <line x1="525" y1="666" x2="525" y2="684" stroke="#334155" stroke-width="2" marker-end="url(#arrow)"/>
  <rect x="425" y="684" width="200" height="28" rx="14" fill="#16a34a"/>
  <text x="525" y="703" text-anchor="middle" font-size="11" font-weight="bold" fill="#ffffff">END: Audit Available</text>
</svg>`;

// 5. Figure 5: ER Database Schema Diagram
const fig5 = `
<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="660" viewBox="0 0 1100 660" font-family="Arial, Helvetica, sans-serif">
  ${defs}
  <rect width="1100" height="660" fill="#ffffff"/>
  <text x="550" y="28" text-anchor="middle" font-size="18" font-weight="bold" fill="#0f172a">CodePulse Relational Database Schema (12 Verified Tables)</text>

  <!-- Users -->
  <rect x="40" y="60" width="200" height="125" rx="5" fill="#eff6ff" stroke="#2563eb" stroke-width="1.8"/>
  <rect x="40" y="60" width="200" height="26" rx="5" fill="#2563eb"/>
  <text x="140" y="77" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">users</text>
  <text x="50" y="102" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="50" y="118" font-size="10" fill="#1e293b">name, email (UNIQUE)</text>
  <text x="50" y="134" font-size="10" fill="#1e293b">password (BCrypt)</text>
  <text x="50" y="150" font-size="10" fill="#1e293b">role (ADMIN|PM|DEV)</text>
  <text x="50" y="166" font-size="10" fill="#475569">created_at</text>

  <!-- Projects -->
  <rect x="330" y="60" width="220" height="145" rx="5" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.8"/>
  <rect x="330" y="60" width="220" height="26" rx="5" fill="#16a34a"/>
  <text x="440" y="77" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">projects</text>
  <text x="340" y="102" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="340" y="118" font-size="10" fill="#1e293b">FK user_id -&gt; users(id)</text>
  <text x="340" y="134" font-size="10" fill="#1e293b">project_name, language</text>
  <text x="340" y="150" font-size="10" fill="#1e293b">status, quality_gate_status</text>
  <text x="340" y="166" font-size="10" fill="#1e293b">file_path, file_size, version</text>
  <text x="340" y="182" font-size="10" fill="#475569">git_url, branch, commit_hash</text>

  <!-- Analysis -->
  <rect x="640" y="60" width="215" height="150" rx="5" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
  <rect x="640" y="60" width="215" height="26" rx="5" fill="#d97706"/>
  <text x="747" y="77" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">analysis</text>
  <text x="650" y="102" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="650" y="118" font-size="10" fill="#1e293b">FK project_id (UNIQUE)</text>
  <text x="650" y="134" font-size="10" fill="#1e293b">overall_score, security</text>
  <text x="650" y="150" font-size="10" fill="#1e293b">maintainability, reliability</text>
  <text x="650" y="166" font-size="10" fill="#1e293b">performance, readability</text>
  <text x="650" y="182" font-size="10" fill="#1e293b">complexity, tech_debt_mins</text>
  <text x="650" y="198" font-size="10" fill="#475569">quality_gate_passed, loc</text>

  <!-- Quality Gate Configs -->
  <rect x="890" y="60" width="180" height="145" rx="5" fill="#faf5ff" stroke="#9333ea" stroke-width="1.8"/>
  <rect x="890" y="60" width="180" height="26" rx="5" fill="#9333ea"/>
  <text x="980" y="77" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">quality_gate_configs</text>
  <text x="900" y="102" font-size="10" fill="#1e293b">PK id, name (UNIQUE)</text>
  <text x="900" y="118" font-size="10" fill="#1e293b">max_critical_issues</text>
  <text x="900" y="134" font-size="10" fill="#1e293b">max_high_issues</text>
  <text x="900" y="150" font-size="10" fill="#1e293b">min_overall_score</text>
  <text x="900" y="166" font-size="10" fill="#1e293b">min_security_score</text>
  <text x="900" y="182" font-size="10" fill="#475569">is_default (BOOLEAN)</text>

  <!-- Review Jobs -->
  <rect x="330" y="255" width="220" height="145" rx="5" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.8"/>
  <rect x="330" y="255" width="220" height="26" rx="5" fill="#16a34a"/>
  <text x="440" y="272" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">review_jobs</text>
  <text x="340" y="297" font-size="10" fill="#1e293b">PK id, job_id (UUID)</text>
  <text x="340" y="313" font-size="10" fill="#1e293b">FK project_id -&gt; projects(id)</text>
  <text x="340" y="329" font-size="10" fill="#1e293b">FK developer_id -&gt; users(id)</text>
  <text x="340" y="345" font-size="10" fill="#1e293b">status, queue_position</text>
  <text x="340" y="361" font-size="10" fill="#1e293b">progress_percentage</text>
  <text x="340" y="377" font-size="10" fill="#475569">started_at, completed_at</text>

  <!-- Issues -->
  <rect x="640" y="255" width="215" height="150" rx="5" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8"/>
  <rect x="640" y="255" width="215" height="26" rx="5" fill="#dc2626"/>
  <text x="747" y="272" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">issues</text>
  <text x="650" y="297" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="650" y="313" font-size="10" fill="#1e293b">FK analysis_id -&gt; analysis</text>
  <text x="650" y="329" font-size="10" fill="#1e293b">FK assigned_to_id -&gt; users</text>
  <text x="650" y="345" font-size="10" fill="#1e293b">issue_type, severity, status</text>
  <text x="650" y="361" font-size="10" fill="#1e293b">file_name, line_number</text>
  <text x="650" y="377" font-size="10" fill="#1e293b">cwe_id, rule_category</text>
  <text x="650" y="393" font-size="10" fill="#475569">code_snippet, solution</text>

  <!-- Issue Comments -->
  <rect x="890" y="255" width="180" height="110" rx="5" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
  <rect x="890" y="255" width="180" height="26" rx="5" fill="#ef4444"/>
  <text x="980" y="272" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">issue_comments</text>
  <text x="900" y="297" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="900" y="313" font-size="10" fill="#1e293b">FK issue_id -&gt; issues(id)</text>
  <text x="900" y="329" font-size="10" fill="#1e293b">FK user_id -&gt; users(id)</text>
  <text x="900" y="345" font-size="10" fill="#475569">comment (TEXT), created_at</text>

  <!-- Notifications & Audit Logs -->
  <rect x="40" y="255" width="215" height="120" rx="5" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <rect x="40" y="255" width="215" height="26" rx="5" fill="#3b82f6"/>
  <text x="147" y="272" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">notifications</text>
  <text x="50" y="297" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="50" y="313" font-size="10" fill="#1e293b">FK user_id -&gt; users(id)</text>
  <text x="50" y="329" font-size="10" fill="#1e293b">message, type, project_id</text>
  <text x="50" y="345" font-size="10" fill="#475569">quality_score, is_read</text>

  <rect x="40" y="425" width="215" height="115" rx="5" fill="#f1f5f9" stroke="#475569" stroke-width="1.5"/>
  <rect x="40" y="425" width="215" height="26" rx="5" fill="#475569"/>
  <text x="147" y="442" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">audit_logs</text>
  <text x="50" y="467" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="50" y="483" font-size="10" fill="#1e293b">FK user_id (SET NULL)</text>
  <text x="50" y="499" font-size="10" fill="#1e293b">action, details (TEXT)</text>
  <text x="50" y="515" font-size="10" fill="#475569">ip_address, timestamp</text>

  <!-- Reports & Code Review Reports & Email Deliveries -->
  <rect x="330" y="465" width="220" height="135" rx="5" fill="#fff7ed" stroke="#ea580c" stroke-width="1.8"/>
  <rect x="330" y="465" width="220" height="26" rx="5" fill="#ea580c"/>
  <text x="440" y="482" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">code_review_reports</text>
  <text x="340" y="507" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="340" y="523" font-size="10" fill="#1e293b">FK review_job_id (UNIQUE)</text>
  <text x="340" y="539" font-size="10" fill="#1e293b">overall, security, maint</text>
  <text x="340" y="555" font-size="10" fill="#1e293b">critical, high, medium, low</text>
  <text x="340" y="571" font-size="10" fill="#475569">pdf_path, generated_at</text>

  <rect x="640" y="465" width="215" height="125" rx="5" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
  <rect x="640" y="465" width="215" height="26" rx="5" fill="#f97316"/>
  <text x="747" y="482" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">email_deliveries</text>
  <text x="650" y="507" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="650" y="523" font-size="10" fill="#1e293b">FK review_job_id (UNIQUE)</text>
  <text x="650" y="539" font-size="10" fill="#1e293b">developer_email, email_status</text>
  <text x="650" y="555" font-size="10" fill="#475569">sent_at, failure_reason, retry</text>

  <rect x="890" y="465" width="180" height="100" rx="5" fill="#f1f5f9" stroke="#64748b" stroke-width="1.5"/>
  <rect x="890" y="465" width="180" height="26" rx="5" fill="#64748b"/>
  <text x="980" y="482" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffffff">reports (Legacy)</text>
  <text x="900" y="507" font-size="10" fill="#1e293b">PK id (BIGINT)</text>
  <text x="900" y="523" font-size="10" fill="#1e293b">FK project_id (UNIQUE)</text>
  <text x="900" y="539" font-size="10" fill="#475569">report_path, generated_date</text>

  <!-- Relationship Lines -->
  <line x1="240" y1="115" x2="328" y2="115" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="284" y="108" text-anchor="middle" font-size="9" fill="#334155">1 : N</text>

  <line x1="550" y1="115" x2="638" y2="115" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="594" y="108" text-anchor="middle" font-size="9" fill="#334155">1 : 1</text>

  <line x1="440" y1="205" x2="440" y2="253" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="456" y="232" font-size="9" fill="#334155">1 : N</text>

  <line x1="747" y1="210" x2="747" y2="253" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="765" y="235" font-size="9" fill="#334155">1 : N</text>

  <line x1="855" y1="305" x2="888" y2="305" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="140" y1="185" x2="140" y2="253" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="440" y1="400" x2="440" y2="463" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="550" y1="370" x2="638" y2="495" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>

  <text x="550" y="638" text-anchor="middle" font-size="10.5" fill="#475569">Note: ON DELETE CASCADE enforced on Project/Analysis/Job hierarchies; ON DELETE SET NULL on assigned_to_id and audit_logs.user_id.</text>
</svg>`;

// 6. Figure 6: Empirical Results Charts (vulnerable-ecommerce.zip)
const fig6 = `
<svg xmlns="http://www.w3.org/2000/svg" width="1050" height="440" viewBox="0 0 1050 440" font-family="Arial, Helvetica, sans-serif">
  <rect width="1050" height="440" fill="#ffffff"/>
  <text x="525" y="28" text-anchor="middle" font-size="16" font-weight="bold" fill="#0f172a">Empirical Audit Metrics: sample-projects/vulnerable-ecommerce.zip (11 Verified Findings)</text>

  <!-- Left Panel: 7 Quality Dimension Scores -->
  <rect x="25" y="50" width="560" height="365" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="305" y="75" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e293b">Computed Quality Dimension Scores (0–100 Scale)</text>

  <!-- Y Axis & Grid -->
  <line x1="90" y1="100" x2="90" y2="335" stroke="#64748b" stroke-width="1.5"/>
  <line x1="90" y1="335" x2="555" y2="335" stroke="#64748b" stroke-width="1.5"/>
  <!-- Threshold line at 75 -->
  <line x1="90" y1="158.75" x2="555" y2="158.75" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="5,4"/>
  <text x="280" y="152" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#dc2626">Gate Threshold (75)</text>

  <text x="82" y="338" text-anchor="end" font-size="10" fill="#475569">0</text>
  <text x="82" y="279" text-anchor="end" font-size="10" fill="#475569">25</text>
  <text x="82" y="220" text-anchor="end" font-size="10" fill="#475569">50</text>
  <text x="82" y="162" text-anchor="end" font-size="10" fill="#475569">75</text>
  <text x="82" y="104" text-anchor="end" font-size="10" fill="#475569">100</text>

  <!-- Bars: 100 scale = 235px height (y=100 to 335). 1 unit = 2.35px -->
  <!-- Overall: 30 (h=70.5, y=264.5) -->
  <rect x="110" y="264.5" width="42" height="70.5" fill="#ef4444"/>
  <text x="131" y="258" text-anchor="middle" font-size="10" font-weight="bold" fill="#991b1b">30</text>
  <text x="131" y="352" text-anchor="middle" font-size="9.5" fill="#1e293b">Overall</text>

  <!-- Security: 25 (h=58.75, y=276.25) -->
  <rect x="174" y="276.25" width="42" height="58.75" fill="#dc2626"/>
  <text x="195" y="270" text-anchor="middle" font-size="10" font-weight="bold" fill="#991b1b">25</text>
  <text x="195" y="352" text-anchor="middle" font-size="9.5" fill="#1e293b">Security</text>

  <!-- Reliability: 30 (h=70.5, y=264.5) -->
  <rect x="238" y="264.5" width="42" height="70.5" fill="#f97316"/>
  <text x="259" y="258" text-anchor="middle" font-size="10" font-weight="bold" fill="#9a3412">30</text>
  <text x="259" y="352" text-anchor="middle" font-size="9.5" fill="#1e293b">Reliab.</text>

  <!-- Performance: 45 (h=105.75, y=229.25) -->
  <rect x="302" y="229.25" width="42" height="105.75" fill="#f59e0b"/>
  <text x="323" y="223" text-anchor="middle" font-size="10" font-weight="bold" fill="#92400e">45</text>
  <text x="323" y="352" text-anchor="middle" font-size="9.5" fill="#1e293b">Perf.</text>

  <!-- Maintainability: 65 (100 - (2*10 + 3*5) = 65; h=152.75, y=182.25) -->
  <rect x="366" y="182.25" width="42" height="152.75" fill="#eab308"/>
  <text x="387" y="176" text-anchor="middle" font-size="10" font-weight="bold" fill="#854d0e">65</text>
  <text x="387" y="352" text-anchor="middle" font-size="9.5" fill="#1e293b">Maint.</text>

  <!-- Complexity: 72 (100 - (2*8 + 3*4) = 72; h=169.2, y=165.8) -->
  <rect x="430" y="165.8" width="42" height="169.2" fill="#3b82f6"/>
  <text x="451" y="159" text-anchor="middle" font-size="10" font-weight="bold" fill="#1e40af">72</text>
  <text x="451" y="352" text-anchor="middle" font-size="9.5" fill="#1e293b">Complex.</text>

  <!-- Readability: 84 (100 - (3*4 + 2*2) = 84; h=197.4, y=137.6) -->
  <rect x="494" y="137.6" width="42" height="197.4" fill="#22c55e"/>
  <text x="515" y="131" text-anchor="middle" font-size="10" font-weight="bold" fill="#166534">84</text>
  <text x="515" y="352" text-anchor="middle" font-size="9.5" fill="#1e293b">Readab.</text>

  <text x="305" y="395" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#dc2626">Quality Gate: FAILED (4 Critical &gt; 0 Max | Overall 30 &lt; 75 | Security 25 &lt; 80)</text>

  <!-- Right Panel: Findings Distribution & Tech Debt -->
  <rect x="605" y="50" width="420" height="365" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="815" y="75" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e293b">Finding Severity &amp; Technical Debt Breakdown</text>

  <!-- Horizontal Bars -->
  <text x="630" y="125" font-size="11" font-weight="bold" fill="#991b1b">CRITICAL (4)</text>
  <rect x="730" y="110" width="210" height="22" rx="4" fill="#dc2626"/>
  <text x="948" y="125" font-size="10" font-weight="bold" fill="#991b1b">960 mins</text>

  <text x="630" y="175" font-size="11" font-weight="bold" fill="#9a3412">HIGH (2)</text>
  <rect x="730" y="160" width="105" height="22" rx="4" fill="#ea580c"/>
  <text x="843" y="175" font-size="10" font-weight="bold" fill="#9a3412">240 mins</text>

  <text x="630" y="225" font-size="11" font-weight="bold" fill="#854d0e">MEDIUM (3)</text>
  <rect x="730" y="210" width="157" height="22" rx="4" fill="#eab308"/>
  <text x="895" y="225" font-size="10" font-weight="bold" fill="#854d0e">135 mins</text>

  <text x="630" y="275" font-size="11" font-weight="bold" fill="#1e40af">LOW (2)</text>
  <rect x="730" y="260" width="105" height="22" rx="4" fill="#3b82f6"/>
  <text x="843" y="275" font-size="10" font-weight="bold" fill="#1e40af">30 mins</text>

  <!-- Summary Box -->
  <rect x="630" y="310" width="370" height="82" rx="6" fill="#ffffff" stroke="#94a3b8" stroke-width="1"/>
  <text x="815" y="332" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#0f172a">Scanned: 2 Files (73 LOC) | 11 Total Findings</text>
  <text x="815" y="352" text-anchor="middle" font-size="11" fill="#334155">Estimated Technical Debt: 1,365 mins (22h 45m)</text>
  <text x="815" y="372" text-anchor="middle" font-size="9.5" fill="#475569">Executed directly via CodeAnalyzerService.analyzeSingleFile()</text>
</svg>`;

renderSvg('fig1_system_architecture.png', fig1, 1600);
renderSvg('fig2_use_case.png', fig2, 1600);
renderSvg('fig3_data_flow.png', fig3, 1600);
renderSvg('fig4_workflow.png', fig4, 1600);
renderSvg('fig5_er_diagram.png', fig5, 1600);
renderSvg('fig6_empirical_results.png', fig6, 1600);
