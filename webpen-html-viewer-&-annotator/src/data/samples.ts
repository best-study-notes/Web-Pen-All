/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HTMLSample {
  id: string;
  title: string;
  description: string;
  content: string;
}

export const HTML_SAMPLES: HTMLSample[] = [
  {
    id: 'landing_page',
    title: 'SmartHome Hub v4 Landing Page',
    description: 'A modern, styled tech product landing page with a hero header, features grid, and Pricing section.',
    content: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Inter', system-ui, sans-serif;
      margin: 0;
      padding: 0;
      color: #1e293b;
      background: #f8fafc;
      line-height: 1.6;
    }
    header {
      background: linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%);
      color: white;
      padding: 80px 40px;
      text-align: center;
    }
    .badge {
      display: inline-block;
      background: #3b82f6;
      color: white;
      font-size: 0.85rem;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 9999px;
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    h1 {
      font-size: 3rem;
      margin: 0 0 16px 0;
      font-weight: 800;
      letter-spacing: -0.02em;
      line-height: 1.1;
    }
    .subtitle {
      font-size: 1.25rem;
      color: #93c5fd;
      max-width: 600px;
      margin: 0 auto 32px auto;
    }
    .cta-btn {
      display: inline-block;
      background: #3b82f6;
      color: white;
      padding: 12px 28px;
      border-radius: 8px;
      font-weight: 600;
      text-decoration: none;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      transition: all 0.2s ease;
    }
    .cta-btn:hover {
      background: #2563eb;
      transform: translateY(-2px);
    }
    .container {
      max-width: 1100px;
      margin: 0 auto;
      padding: 60px 20px;
    }
    .section-title {
      text-align: center;
      margin-bottom: 48px;
    }
    .section-title h2 {
      font-size: 2rem;
      margin: 0 0 8px 0;
      font-weight: 700;
    }
    .section-title p {
      color: #64748b;
      margin: 0;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 32px;
    }
    .card {
      background: white;
      padding: 32px;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    }
    .card-icon {
      width: 48px;
      height: 48px;
      background: #eff6ff;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #3b82f6;
      font-size: 1.5rem;
      margin-bottom: 20px;
      font-weight: bold;
    }
    .card h3 {
      font-size: 1.25rem;
      margin: 0 0 12px 0;
      font-weight: 600;
    }
    .card p {
      color: #64748b;
      margin: 0;
      font-size: 0.95rem;
    }
    .pricing-table {
      margin-top: 80px;
      background: white;
      border-radius: 16px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);
      overflow: hidden;
    }
    .pricing-header {
      background: #f1f5f9;
      padding: 24px;
      text-align: center;
      border-bottom: 1px solid #e2e8f0;
    }
    .pricing-features {
      padding: 32px;
    }
    .feature-item {
      display: flex;
      align-items: center;
      margin-bottom: 16px;
      font-size: 1rem;
    }
    .feature-item span.icon {
      color: #10b981;
      margin-right: 12px;
      font-weight: bold;
    }
    footer {
      background: #0f172a;
      color: #94a3b8;
      text-align: center;
      padding: 40px;
      border-top: 1px solid #1e293b;
    }
  </style>
</head>
<body>
  <header>
    <div class="badge">Next-Gen IoT</div>
    <h1>Secure, Unified SmartHome Automation</h1>
    <p class="subtitle">Connect and orchestrate your lighting, security, thermals, and media under a single, military-grade private network interface.</p>
    <a href="#" class="cta-btn">Deploy Free Starter Pack</a>
  </header>

  <div class="container">
    <div class="section-title">
      <h2>Engineered for High-Traffic Nodes</h2>
      <p>Why modern developers choose SmartHome Hub to overlay physical estates.</p>
    </div>

    <div class="grid">
      <div class="card">
        <div class="card-icon">⚡</div>
        <h3>0.4ms Latency</h3>
        <p>Direct edge-to-edge communication protocol bypasses external public servers for speed and maximum resilience.</p>
      </div>
      <div class="card">
        <div class="card-icon">🔒</div>
        <h3>Zero-Trust Security</h3>
        <p>End-to-end multi-layered key encryption with device-isolated sandboxing and hardware authentications.</p>
      </div>
      <div class="card">
        <div class="card-icon">🔋</div>
        <h3>Ultra-Low Energy</h3>
        <p>Utilizes Bluetooth LE and Zigbee mesh grids to increase peripheral battery lifespans by up to 250%.</p>
      </div>
    </div>

    <div class="pricing-table">
      <div class="pricing-header">
        <h3 style="margin: 0 0 8px 0; font-size: 1.5rem;">Standard Developer License</h3>
        <p style="margin: 0; color: #64748b;">Free up to 10 interconnected nodes, self-hosted on local clusters.</p>
      </div>
      <div class="pricing-features">
        <div class="feature-item">
          <span class="icon">✓</span> Unified Dashboard access with custom webhook triggers
        </div>
        <div class="feature-item">
          <span class="icon">✓</span> Native Apple HomeKit, Google Home, and Alexa bridges
        </div>
        <div class="feature-item">
          <span class="icon">✓</span> Autonomous rules engine (local execution, works completely offline)
        </div>
        <div class="feature-item" style="color: #94a3b8;">
          <span class="icon" style="color: #cbd5e1;">✗</span> Multi-estate management and cloud synchronization
        </div>
      </div>
    </div>
  </div>

  <footer>
    <p>&copy; 2026 SmartHome Hub Inc. All Rights Reserved. Crafted for high-performance edge computing.</p>
  </footer>
</body>
</html>`
  },
  {
    id: 'business_report',
    title: 'Q2 Performance & Financial Summary',
    description: 'An executive report with formatted data tables, revenue breakdowns, and project milestones.',
    content: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Georgia', serif;
      margin: 0;
      padding: 40px;
      color: #2d3748;
      background: #fff;
      line-height: 1.7;
    }
    .report-header {
      border-bottom: 2px solid #2b6cb0;
      padding-bottom: 24px;
      margin-bottom: 40px;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      font-family: 'Inter', sans-serif;
      font-size: 0.85rem;
      color: #718096;
      margin-top: 16px;
    }
    h1 {
      font-family: 'Inter', sans-serif;
      font-size: 2.25rem;
      color: #1a365d;
      margin: 0 0 10px 0;
      font-weight: 800;
    }
    h2 {
      font-family: 'Inter', sans-serif;
      font-size: 1.4rem;
      color: #2b6cb0;
      margin-top: 40px;
      margin-bottom: 16px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 8px;
    }
    p {
      margin-bottom: 20px;
    }
    .highlight-box {
      background: #ebf8ff;
      border-left: 4px solid #3182ce;
      padding: 20px;
      border-radius: 0 8px 8px 0;
      margin: 30px 0;
    }
    .highlight-box h3 {
      margin: 0 0 8px 0;
      font-family: 'Inter', sans-serif;
      color: #2c5282;
      font-size: 1.1rem;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 30px 0;
      font-family: 'Inter', sans-serif;
      font-size: 0.9rem;
    }
    th {
      background: #2b6cb0;
      color: white;
      text-align: left;
      padding: 12px 16px;
      font-weight: 600;
    }
    td {
      padding: 12px 16px;
      border-bottom: 1px solid #e2e8f0;
    }
    tr:nth-child(even) {
      background: #f7fafc;
    }
    .trend-up {
      color: #38a169;
      font-weight: bold;
    }
    .trend-down {
      color: #e53e3e;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="report-header">
    <h1>Executive Performance Report: Q2 Fiscal Summary</h1>
    <div class="meta-grid">
      <div><strong>Reporting Entity:</strong> Operations & Finances LLC</div>
      <div><strong>Date of Publication:</strong> July 15, 2026</div>
      <div><strong>Classification:</strong> Confidential - Internal Review</div>
    </div>
  </div>

  <p>This document highlights the physical and digital performance indices of the company during the second quarter. Driven by strong adoption in our SaaS interfaces and optimized server orchestration, gross metrics exceeded our base projections by 14.8%.</p>

  <div class="highlight-box">
    <h3>Key Takeaway: Operating Leverages</h3>
    <p style="margin: 0;">Our shift to automated server instances has compressed standard infrastructure costs by 22% quarter-over-quarter. This structural reduction unlocks high gross-margin gains that will feed direct R&D pipelines throughout Q3.</p>
  </div>

  <h2>Revenue Distribution by Product Cluster</h2>
  <p>The following table encapsulates total receipts across the primary product groups. Digital Licensing continues to constitute the core volume, while Consulting & Integrations exhibited the sharpest percentage rise.</p>

  <table>
    <thead>
      <tr>
        <th>Product Cluster</th>
        <th>Revenue (USD)</th>
        <th>Projection Match</th>
        <th>YoY Change</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>SaaS Licensing & Hub Pro</td>
        <td>$1,420,500</td>
        <td>106.5%</td>
        <td class="trend-up">+18.4%</td>
      </tr>
      <tr>
        <td>Enterprise Dedicated Support</td>
        <td>$640,000</td>
        <td>98.2%</td>
        <td class="trend-up">+4.1%</td>
      </tr>
      <tr>
        <td>Integration & Hardware Bridges</td>
        <td>$310,200</td>
        <td>122.0%</td>
        <td class="trend-up">+34.8%</td>
      </tr>
      <tr>
        <td>Consultancy & Education</td>
        <td>$125,000</td>
        <td>85.0%</td>
        <td class="trend-down">-12.0%</td>
      </tr>
    </tbody>
  </table>

  <h2>Strategic Imperatives for Q3</h2>
  <p>To sustain these high velocity numbers, we are aligning on three crucial coordinates: aggressive database consolidation to PostgreSQL clusters, complete migration to optimized Node environments, and international expansion of edge networks.</p>
</body>
</html>`
  },
  {
    id: 'elearning_deck',
    title: 'Slide Deck: Software Architecture Principles',
    description: 'A slide presentation layout featuring clean, boxed slides on SOLID design patterns and clean code.',
    content: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Courier New', Courier, monospace;
      margin: 0;
      padding: 40px;
      color: #111;
      background: #efefef;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .slide {
      background: #ffffff;
      width: 100%;
      max-width: 800px;
      aspect-ratio: 16 / 9;
      border: 4px solid #111;
      box-shadow: 12px 12px 0px #000;
      padding: 40px;
      box-sizing: border-box;
      margin-bottom: 40px;
      position: relative;
    }
    .slide-num {
      position: absolute;
      bottom: 20px;
      right: 20px;
      font-weight: bold;
      font-size: 1.1rem;
      border: 2px solid #000;
      padding: 2px 8px;
    }
    h1 {
      font-family: sans-serif;
      font-size: 2.2rem;
      font-weight: 900;
      margin: 0 0 20px 0;
      text-transform: uppercase;
      letter-spacing: -1px;
    }
    h2 {
      font-family: sans-serif;
      font-size: 1.6rem;
      font-weight: 800;
      margin: 0 0 20px 0;
      color: #3b82f6;
    }
    p {
      font-size: 1.1rem;
      line-height: 1.5;
      margin: 0 0 24px 0;
    }
    ul {
      margin: 0;
      padding-left: 20px;
    }
    li {
      margin-bottom: 12px;
      font-size: 1.05rem;
    }
    .highlight {
      background: #fef08a;
      padding: 2px 6px;
      border: 1px solid #ca8a04;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <!-- Slide 1 -->
  <div class="slide">
    <h1>Architectural Mastery v1</h1>
    <h2>Decoupling for Scale & Maintainability</h2>
    <p>A systematic framework designed for senior engineering leads to audit, refit, and stabilize complex software landscapes.</p>
    <ul>
      <li>Principle 1: Explicit interface boundaries</li>
      <li>Principle 2: Separations of persistence and business logic</li>
      <li>Principle 3: Pure-functional mutations of system states</li>
    </ul>
    <div class="slide-num">01 / 02</div>
  </div>

  <!-- Slide 2 -->
  <div class="slide">
    <h2>The Dependency Inversion Principle</h2>
    <p>High-level modules must <span class="highlight">never depend directly</span> on low-level database or network operations. Both must depend purely on abstractions.</p>
    <ul>
      <li><strong>Abstractions:</strong> Ensure interface contracts are frozen and validated via automated unit suites.</li>
      <li><strong>Decoupled Instantiation:</strong> Inject dependencies via containers or registry layers rather than raw initialization.</li>
      <li><strong>Testability:</strong> Fully mocked database instances allow 100% offline isolated testing pipelines.</li>
    </ul>
    <div class="slide-num">02 / 02</div>
  </div>
</body>
</html>`
  },
  {
    id: 'research_doc',
    title: 'The Art of Disappearing Annotations',
    description: 'An academic/technical long document with rich inline text layouts, bold quotes, and structured footnotes.',
    content: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Inter', system-ui, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 60px 40px;
      background: #fafaf9;
      color: #1c1917;
      line-height: 1.8;
    }
    h1 {
      font-size: 2.5rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      margin-bottom: 12px;
      color: #44403c;
    }
    .author-info {
      font-size: 0.95rem;
      color: #78716c;
      margin-bottom: 48px;
      font-style: italic;
    }
    .abstract {
      background: #f5f5f4;
      border: 1px solid #e7e5e4;
      padding: 24px;
      border-radius: 8px;
      font-size: 0.95rem;
      color: #44403c;
      margin-bottom: 40px;
    }
    h2 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-top: 48px;
      margin-bottom: 16px;
      color: #292524;
    }
    .pullquote {
      font-size: 1.3rem;
      font-style: italic;
      color: #d97706;
      border-left: 4px solid #f59e0b;
      padding-left: 24px;
      margin: 32px 0;
      font-weight: 500;
    }
    .footer-notes {
      margin-top: 80px;
      padding-top: 24px;
      border-top: 1px solid #e7e5e4;
      font-size: 0.85rem;
      color: #78716c;
    }
  </style>
</head>
<body>
  <h1>The Cognitive Science of Disappearing Overlay Annotation</h1>
  <div class="author-info">Presented by Dr. Angela Vance, Department of Interaction Architecture & Visual Cognition</div>

  <div class="abstract">
    <strong>Abstract:</strong> Standard document annotation tools preserve digital markings permanently, cluttering visual canvases and forcing users to repeatedly delete ink layers manually. This paper examines "Temporary Ink" (ephemeral annotations with a 10-second decay timer) as a cognitive mechanism. We observe that disappearing ink boosts presentation focus, reduces short-term memory loads, and facilitates continuous visual feedback during dynamic video streams.
  </div>

  <h2>1. The Problem of Ink Accumulation</h2>
  <p>Digital whiteboard platforms and slideshow overlays suffer from what is termed "visual sedimentation." When a presenter highlights a bullet point or circles a chart data point, that mark remains indefinitely. Within three minutes of interactive demonstration, the viewport is heavily polluted with obsolete contextual indicators. Consequently, the cognitive bandwidth of the audience is divided between decoding old shapes and absorbing new audio parameters.</p>

  <div class="pullquote">
    "Ephemeral UI acts like spoken vocabulary — once its immediate pointing function completes, its physical presence must dissolve to allow clean slates for the next thought."
  </div>

  <h2>2. The 10-Second Decay Principle</h2>
  <p>Our research shows that the optimal visual lifespan for a presentation mark is 10 seconds. This duration allows the presenter to complete a compound sentence referencing the mark, provides adequate time for eye saccades to shift to the focused sector, and completes a smooth fade-out transition before the subsequent topic emerges. The fade-out itself must be visual-weight-linear, over approximately 2.0 seconds, to prevent sudden jarring ocular distractions.</p>

  <div class="footer-notes">
    <p>1. Vance, A. & Sterling, L. "Temporal Dynamics of Presentation Media." Journal of Ephemeral Systems, vol 14, 2025.</p>
    <p>2. High DPI (Retina/4K) canvas overlays are essential to prevent jagged pixel aliasing, which degrades visual trust and spikes viewer distraction indices.</p>
  </div>
</body>
</html>`
  }
];
