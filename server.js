'use strict';

const express = require('express');
const OS = require('os');

const PORT = 8080;
const HOST = '0.0.0.0';
const ENV = process.env.ENV || 'DEV';

const app = express();

// Redirect HTTP to HTTPS (X-Forwarded-Proto set by NLB)
app.use((req, res, next) => {
  if (req.headers['x-forwarded-proto'] === 'http') {
    return res.redirect(301, `https://${req.headers.host}${req.url}`);
  }
  next();
});

// Security headers
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.get('/', (req, res) => {
  res.statusCode = 200;
  res.send(getPage());
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', host: OS.hostname(), env: ENV });
});

app.listen(PORT, HOST);
console.log(`Running on http://${HOST}:${PORT}`);
console.log(`Deployed by Abhay : ${new Date().toLocaleDateString()}`);

function getPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>TEKsystems CloudOps — DevLake SRE</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      background: #f0f2f5;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    /* ══════════════════════════════
       TOP HEADER BAR
    ══════════════════════════════ */
    .header {
      background: #0f1e3c;
      border-bottom: 4px solid #8fbc2b;
      height: 68px;
      padding: 0 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: sticky;
      top: 0;
      z-index: 200;
      box-shadow: 0 2px 16px rgba(0,0,0,0.4);
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .header img.logo {
      height: 32px;
      filter: brightness(0) invert(1);
      flex-shrink: 0;
    }
    .header-divider {
      width: 2px;
      height: 32px;
      background: #8fbc2b;
      border-radius: 2px;
      flex-shrink: 0;
    }
    .header-title {
      color: #ffffff;
      font-size: 17px;
      font-weight: 700;
      white-space: nowrap;
      letter-spacing: 0.2px;
    }
    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    .status-pill {
      display: flex;
      align-items: center;
      gap: 7px;
      background: rgba(0,230,118,0.10);
      border: 1px solid rgba(0,230,118,0.3);
      border-radius: 20px;
      padding: 4px 13px;
    }
    .status-dot {
      width: 8px; height: 8px;
      background: #00e676;
      border-radius: 50%;
      box-shadow: 0 0 6px #00e676;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%,100% { opacity:1; box-shadow:0 0 6px #00e676; }
      50%      { opacity:0.5; box-shadow:0 0 12px #00e676; }
    }
    .status-text { color:#00e676; font-size:11px; font-weight:700; letter-spacing:1px; }
    .env-badge {
      background: #8fbc2b;
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      padding: 5px 14px;
      border-radius: 4px;
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    /* ══════════════════════════════
       LAYOUT: SIDEBAR + MAIN
    ══════════════════════════════ */
    .layout {
      display: flex;
      flex: 1;
      min-height: 0;
    }

    /* ══════════════════════════════
       LEFT SIDEBAR
    ══════════════════════════════ */
    .sidebar {
      width: 230px;
      background: #0f1e3c;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      padding: 24px 0 20px;
      min-height: calc(100vh - 68px);
      position: sticky;
      top: 68px;
      height: calc(100vh - 68px);
      overflow-y: auto;
    }
    .sidebar-section {
      margin-bottom: 8px;
    }
    .sidebar-label {
      color: #4b5e82;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      padding: 0 20px;
      margin-bottom: 6px;
    }
    .nav-link {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 10px 20px;
      color: #8fa3c8;
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
      border-left: 3px solid transparent;
      transition: background 0.15s, color 0.15s, border-color 0.15s;
      cursor: pointer;
    }
    .nav-link:hover {
      background: rgba(143,188,43,0.08);
      color: #ffffff;
      border-left-color: #8fbc2b;
    }
    .nav-link.active {
      background: rgba(143,188,43,0.14);
      color: #c8e86a;
      border-left-color: #8fbc2b;
      font-weight: 600;
    }
    .nav-icon { font-size: 15px; width: 18px; text-align: center; flex-shrink: 0; }
    .nav-badge {
      margin-left: auto;
      background: #8fbc2b;
      color: #fff;
      font-size: 10px;
      font-weight: 700;
      padding: 1px 7px;
      border-radius: 10px;
    }
    .sidebar-divider {
      height: 1px;
      background: rgba(255,255,255,0.07);
      margin: 12px 20px;
    }
    .sidebar-footer {
      margin-top: auto;
      padding: 16px 20px 0;
    }
    .sidebar-env {
      background: rgba(143,188,43,0.12);
      border: 1px solid rgba(143,188,43,0.3);
      border-radius: 6px;
      padding: 10px 14px;
    }
    .sidebar-env-label { color: #4b5e82; font-size: 10px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 3px; }
    .sidebar-env-value { color: #c8e86a; font-size: 12px; font-weight: 700; font-family: 'Courier New', monospace; }

    /* ══════════════════════════════
       MAIN CONTENT AREA
    ══════════════════════════════ */
    .main {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    /* Hero Banner */
    .hero {
      background: linear-gradient(120deg, #0f1e3c 0%, #1b3a6b 45%, #2e6b4f 78%, #5a8a1a 100%);
      padding: 40px 40px 36px;
      border-bottom: 1px solid #e5e7eb;
    }
    .hero-eyebrow {
      display: inline-block;
      background: rgba(143,188,43,0.15);
      border: 1px solid rgba(143,188,43,0.45);
      color: #c8e86a;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 4px 14px;
      border-radius: 20px;
      margin-bottom: 16px;
    }
    .hero h1 {
      color: #ffffff;
      font-size: clamp(15px, 2vw, 24px);
      font-weight: 700;
      margin-bottom: 10px;
    }
    .hero h1 span { color: #c8e86a; }
    .hero-sub {
      color: rgba(255,255,255,0.65);
      font-size: 13px;
      max-width: 480px;
      line-height: 1.6;
      margin-bottom: 22px;
    }
    .hero-cta {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: #8fbc2b;
      color: #fff;
      font-size: 12px;
      font-weight: 700;
      padding: 9px 22px;
      border-radius: 5px;
      text-decoration: none;
      letter-spacing: 0.3px;
      box-shadow: 0 3px 14px rgba(143,188,43,0.4);
      transition: background 0.2s;
    }
    .hero-cta:hover { background: #7aa825; }

    /* Content padding */
    .content {
      flex: 1;
      padding: 32px 36px;
    }
    .section-title {
      font-size: 11px;
      font-weight: 700;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .section-title::after {
      content: '';
      flex: 1;
      height: 1px;
      background: #e5e7eb;
    }

    /* DORA Cards */
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 18px;
      margin-bottom: 32px;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 22px 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
      transition: box-shadow 0.2s, border-color 0.2s, transform 0.2s;
    }
    .card:hover {
      box-shadow: 0 6px 18px rgba(0,0,0,0.10);
      border-color: #8fbc2b;
      transform: translateY(-2px);
    }
    .card-icon { font-size: 24px; margin-bottom: 10px; }
    .card h3 { color: #0f1e3c; font-size: 14px; font-weight: 700; margin-bottom: 7px; }
    .card p { color: #6b7280; font-size: 12px; line-height: 1.6; }
    .card-tag {
      display: inline-block;
      margin-top: 12px;
      background: #f0f7e0;
      border: 1px solid #c8e86a;
      color: #4a7c00;
      font-size: 10px;
      font-weight: 700;
      padding: 2px 9px;
      border-radius: 4px;
    }

    /* System Info */
    .sysinfo {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 20px 26px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      align-items: center;
    }
    .sysinfo-item { display: flex; flex-direction: column; gap: 3px; }
    .sysinfo-label { color: #9ca3af; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
    .sysinfo-value { color: #111827; font-size: 12px; font-weight: 600; font-family: 'Courier New', monospace; }
    .sysinfo-value.green { color: #16a34a; }

    /* Footer */
    .footer {
      background: #0f1e3c;
      border-top: 3px solid #8fbc2b;
      padding: 14px 36px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
    .footer-left { display: flex; align-items: center; gap: 10px; }
    .footer img.logo-sm { height: 18px; filter: brightness(0) invert(1); opacity:0.55; }
    .footer-text { color: #4b5563; font-size: 11px; }
    .footer-text span { color: #8fbc2b; font-weight: 600; }
    .footer-right { color: #374151; font-size: 11px; font-family: 'Courier New', monospace; }
  </style>
</head>
<body>

  <!-- TOP HEADER -->
  <header class="header">
    <div class="header-left">
      <img class="logo"
        src="https://www.teksystems.com/cdn-cgi/image/quality=95,format=webp/https://www.teksystems.com/-/media/teksystems/images/logos/teksystems-logo.svg?iar=0&rev=a04ca0732d574f6e9ac09e5bf61d4264&hash=6CD6804717F69F4BAEF33E9ADA2FD454"
        alt="TEKsystems"/>
      <div class="header-divider"></div>
      <span class="header-title">Welcome to TEKsystems Global Services CloudOps Team</span>
    </div>
    <div class="header-right">
      <div class="status-pill">
        <span class="status-dot"></span>
        <span class="status-text">LIVE</span>
      </div>
      <span class="env-badge">${ENV}</span>
    </div>
  </header>

  <!-- SIDEBAR + MAIN LAYOUT -->
  <div class="layout">

    <!-- LEFT SIDEBAR NAV -->
    <nav class="sidebar">

      <div class="sidebar-section">
        <div class="sidebar-label">Platform</div>
        <a class="nav-link active" href="/">
          <span class="nav-icon">&#9632;</span> Dashboard
          <span class="nav-badge">Live</span>
        </a>
        <a class="nav-link" href="/health">
          <span class="nav-icon">&#10003;</span> Health Check
        </a>
      </div>

      <div class="sidebar-divider"></div>

      <div class="sidebar-section">
        <div class="sidebar-label">DORA Metrics</div>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#128640;</span> Deployment Frequency
        </a>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#9201;</span> Lead Time
        </a>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#128268;</span> Change Failure Rate
        </a>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#128295;</span> Recovery Time
        </a>
      </div>

      <div class="sidebar-divider"></div>

      <div class="sidebar-section">
        <div class="sidebar-label">Infrastructure</div>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#9729;</span> EKS Cluster
        </a>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#128203;</span> Namespaces
        </a>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#128228;</span> Load Balancers
        </a>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#128274;</span> Security
        </a>
      </div>

      <div class="sidebar-divider"></div>

      <div class="sidebar-section">
        <div class="sidebar-label">CI / CD</div>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#128257;</span> GitHub Actions
        </a>
        <a class="nav-link" href="#">
          <span class="nav-icon">&#128230;</span> ECR Registry
        </a>
      </div>

      <div class="sidebar-footer">
        <div class="sidebar-env">
          <div class="sidebar-env-label">Active Environment</div>
          <div class="sidebar-env-value">${ENV}</div>
        </div>
      </div>

    </nav>

    <!-- MAIN CONTENT -->
    <div class="main">

      <!-- Hero -->
      <section class="hero">
        <div class="hero-eyebrow">&#9679; SRE Platform &mdash; DevLake DORA Metrics</div>
        <h1>DevLake SRE deployment is successful &mdash; <span>DORA Metrics</span> Dashboard</h1>
        <p class="hero-sub">
          Measuring engineering excellence across your delivery pipeline.<br/>
          Powered by DevLake &middot; GitHub Actions &middot; AWS EKS &middot; us-east-1
        </p>
        <a class="hero-cta" href="/health">&#10003;&nbsp; Check System Health</a>
      </section>

      <!-- Content -->
      <div class="content">

        <div class="section-title">DORA Metrics Overview</div>
        <div class="cards">
          <div class="card">
            <div class="card-icon">&#128640;</div>
            <h3>Deployment Frequency</h3>
            <p>How often code is deployed to production. Elite teams deploy multiple times per day via automated CI/CD pipelines.</p>
            <span class="card-tag">CI/CD via GitHub Actions</span>
          </div>
          <div class="card">
            <div class="card-icon">&#9201;</div>
            <h3>Lead Time for Changes</h3>
            <p>Time from code commit to running in production. Shorter lead times indicate a mature, automated delivery pipeline.</p>
            <span class="card-tag">ECR &rarr; EKS Rolling Deploy</span>
          </div>
          <div class="card">
            <div class="card-icon">&#128268;</div>
            <h3>Change Failure Rate</h3>
            <p>Percentage of deployments causing a production failure. Tracked via DevLake integrations with Jira and GitHub.</p>
            <span class="card-tag">Monitored via DevLake</span>
          </div>
          <div class="card">
            <div class="card-icon">&#128295;</div>
            <h3>Failed Deployment Recovery</h3>
            <p>How quickly a team recovers from a production incident. Measured from incident open to resolution.</p>
            <span class="card-tag">GuardDuty + Prometheus</span>
          </div>
        </div>

        <div class="section-title">System Information</div>
        <div class="sysinfo">
          <div class="sysinfo-item">
            <span class="sysinfo-label">Container Host</span>
            <span class="sysinfo-value">${OS.hostname()}</span>
          </div>
          <div class="sysinfo-item">
            <span class="sysinfo-label">Environment</span>
            <span class="sysinfo-value">${ENV}</span>
          </div>
          <div class="sysinfo-item">
            <span class="sysinfo-label">Namespace</span>
            <span class="sysinfo-value">ns-dora-prod-abhay</span>
          </div>
          <div class="sysinfo-item">
            <span class="sysinfo-label">Cluster</span>
            <span class="sysinfo-value">tek-sre-eks</span>
          </div>
          <div class="sysinfo-item">
            <span class="sysinfo-label">Region</span>
            <span class="sysinfo-value">us-east-1</span>
          </div>
          <div class="sysinfo-item">
            <span class="sysinfo-label">Status</span>
            <span class="sysinfo-value green">&#10003; Healthy</span>
          </div>
        </div>

      </div>

      <!-- Footer -->
      <footer class="footer">
        <div class="footer-left">
          <img class="logo-sm"
            src="https://www.teksystems.com/cdn-cgi/image/quality=95,format=webp/https://www.teksystems.com/-/media/teksystems/images/logos/teksystems/teksystems-logo.svg?iar=0&rev=a04ca0732d574f6e9ac09e5bf61d4264&hash=6CD6804717F69F4BAEF33E9ADA2FD454"
            alt="TEKsystems"/>
          <span class="footer-text">
            &copy; ${new Date().getFullYear()} TEKsystems &mdash; Global Services CloudOps.
            Deployed by <span>Abhay Ojha</span> &middot; ${new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}
          </span>
        </div>
        <div class="footer-right">abojha-dora-dev &nbsp;|&nbsp; ns-dora-prod-abhay &nbsp;|&nbsp; tek-sre-eks</div>
      </footer>

    </div>
  </div>

</body>
</html>`;
}
