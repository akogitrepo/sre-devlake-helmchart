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
      background: linear-gradient(135deg, #1b3a6b 0%, #1e5080 25%, #2e7d6e 55%, #6b9a2a 80%, #8fbc2b 100%);
      background-attachment: fixed;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    /* ── Top Nav Bar ── */
    .navbar {
      background: rgba(15, 30, 60, 0.92);
      backdrop-filter: blur(10px);
      border-bottom: 3px solid #8fbc2b;
      padding: 14px 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 20px rgba(0,0,0,0.4);
    }
    .navbar-left {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .navbar img.logo {
      height: 38px;
      filter: brightness(0) invert(1);
    }
    .navbar-divider {
      width: 2px;
      height: 32px;
      background: #cc0000;
      border-radius: 2px;
    }
    .navbar-title {
      color: #ffffff;
      font-size: 15px;
      font-weight: 600;
      letter-spacing: 0.5px;
    }
    .navbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .env-badge {
      background: #8fbc2b;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 20px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
    }
    .status-dot {
      width: 10px; height: 10px;
      background: #00e676;
      border-radius: 50%;
      display: inline-block;
      box-shadow: 0 0 8px #00e676;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; box-shadow: 0 0 8px #00e676; }
      50%       { opacity: 0.6; box-shadow: 0 0 16px #00e676; }
    }

    /* ── Hero Section ── */
    .hero {
      background: rgba(0, 0, 0, 0.30);
      backdrop-filter: blur(4px);
      padding: 70px 40px 60px;
      text-align: center;
      position: relative;
      overflow: hidden;
      border-bottom: 1px solid rgba(255,255,255,0.12);
    }
    .hero::before {
      content: '';
      position: absolute;
      top: -50%; left: -50%;
      width: 200%; height: 200%;
      background: radial-gradient(ellipse at center, rgba(143,188,43,0.10) 0%, transparent 60%);
      pointer-events: none;
    }
    .hero-tag {
      display: inline-block;
      background: rgba(143,188,43,0.20);
      border: 1px solid rgba(143,188,43,0.5);
      color: #c8e86a;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 6px 18px;
      border-radius: 20px;
      margin-bottom: 24px;
    }
    .hero h1 {
      color: #ffffff;
      font-size: clamp(22px, 3.5vw, 42px);
      font-weight: 700;
      line-height: 1.3;
      max-width: 820px;
      margin: 0 auto 16px;
    }
    .hero h1 span {
      color: #c8e86a;
    }
    .hero-sub {
      color: rgba(255,255,255,0.75);
      font-size: 16px;
      max-width: 600px;
      margin: 0 auto 32px;
      line-height: 1.6;
    }
    .hero-cta {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: #8fbc2b;
      color: #fff;
      font-size: 14px;
      font-weight: 600;
      padding: 12px 28px;
      border-radius: 6px;
      text-decoration: none;
      letter-spacing: 0.5px;
      box-shadow: 0 4px 20px rgba(143,188,43,0.4);
      transition: background 0.2s;
    }
    .hero-cta:hover { background: #7aa825; }

    /* ── Stats Strip ── */
    .stats-strip {
      background: rgba(15, 30, 55, 0.75);
      backdrop-filter: blur(8px);
      border-top: 1px solid rgba(255,255,255,0.08);
      border-bottom: 1px solid rgba(255,255,255,0.08);
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 0;
    }
    .stat {
      flex: 1;
      min-width: 160px;
      max-width: 220px;
      padding: 28px 24px;
      text-align: center;
      border-right: 1px solid rgba(255,255,255,0.07);
    }
    .stat:last-child { border-right: none; }
    .stat-value {
      font-size: 32px;
      font-weight: 800;
      color: #8fbc2b;
      line-height: 1;
      margin-bottom: 8px;
    }
    .stat-label {
      color: #888;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    /* ── Cards Grid ── */
    .cards-section {
      padding: 50px 40px;
      background: rgba(0,0,0,0.25);
      backdrop-filter: blur(6px);
      flex: 1;
    }
    .cards-section h2 {
      color: #fff;
      font-size: 20px;
      font-weight: 700;
      margin-bottom: 28px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .cards-section h2::after {
      content: '';
      flex: 1;
      height: 1px;
      background: linear-gradient(to right, #333, transparent);
    }
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }
    .card {
      background: rgba(255,255,255,0.07);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 10px;
      padding: 28px 24px;
      transition: border-color 0.2s, transform 0.2s;
    }
    .card:hover {
      border-color: #8fbc2b;
      transform: translateY(-3px);
    }
    .card-icon {
      font-size: 28px;
      margin-bottom: 14px;
    }
    .card h3 {
      color: #ffffff;
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 10px;
    }
    .card p {
      color: #888;
      font-size: 13px;
      line-height: 1.6;
    }
    .card .metric {
      display: inline-block;
      margin-top: 14px;
      background: rgba(143,188,43,0.12);
      border: 1px solid rgba(143,188,43,0.35);
      color: #c8e86a;
      font-size: 12px;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 4px;
    }

    /* ── System Info ── */
    .sysinfo {
      background: rgba(10, 25, 50, 0.70);
      backdrop-filter: blur(8px);
      border-top: 1px solid rgba(255,255,255,0.08);
      padding: 28px 40px;
      display: flex;
      flex-wrap: wrap;
      gap: 32px;
      align-items: center;
      justify-content: space-between;
    }
    .sysinfo-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .sysinfo-label {
      color: #555;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .sysinfo-value {
      color: #cccccc;
      font-size: 14px;
      font-weight: 600;
      font-family: 'Courier New', monospace;
    }
    .sysinfo-value.green { color: #00e676; }

    /* ── Footer ── */
    .footer {
      background: rgba(15, 30, 60, 0.90);
      backdrop-filter: blur(10px);
      border-top: 3px solid #8fbc2b;
      padding: 18px 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    .footer-left {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .footer img.logo-sm {
      height: 22px;
      filter: brightness(0) invert(1);
      opacity: 0.7;
    }
    .footer-text {
      color: #666;
      font-size: 12px;
    }
    .footer-text span { color: #8fbc2b; font-weight: 600; }
    .footer-right {
      color: #555;
      font-size: 12px;
      font-family: 'Courier New', monospace;
    }
  </style>
</head>
<body>

  <!-- NAV BAR -->
  <nav class="navbar">
    <div class="navbar-left">
      <img class="logo"
        src="https://www.teksystems.com/cdn-cgi/image/quality=95,format=webp/https://www.teksystems.com/-/media/teksystems/images/logos/teksystems-logo.svg?iar=0&rev=a04ca0732d574f6e9ac09e5bf61d4264&hash=6CD6804717F69F4BAEF33E9ADA2FD454"
        alt="TEKsystems Logo"/>
      <div class="navbar-divider"></div>
      <span class="navbar-title">Global Services &mdash; CloudOps Platform</span>
    </div>
    <div class="navbar-right">
      <span class="status-dot"></span>
      <span style="color:#00e676;font-size:12px;font-weight:600;">LIVE</span>
      <span class="env-badge">${ENV}</span>
    </div>
  </nav>

  <!-- HERO -->
  <section class="hero">
    <div class="hero-tag">&#9679; TEKsystems CloudOps &mdash; SRE Platform</div>
    <h1>Welcome to <span>TEKsystems</span> Global Services<br/>CloudOps Team</h1>
    <p class="hero-sub">
      DevLake SRE testing deployment is successful.<br/>
      Welcome to <strong style="color:#c8e86a;">DORA Metrics</strong> &mdash; measuring engineering excellence across your delivery pipeline.
    </p>
    <a class="hero-cta" href="/health">
      &#10003; &nbsp;Check System Health
    </a>
  </section>

  <!-- STATS STRIP -->
  <div class="stats-strip">
    <div class="stat">
      <div class="stat-value">4</div>
      <div class="stat-label">DORA Metrics</div>
    </div>
    <div class="stat">
      <div class="stat-value">&#10003;</div>
      <div class="stat-label">Deployment Active</div>
    </div>
    <div class="stat">
      <div class="stat-value">NLB</div>
      <div class="stat-label">Load Balancer</div>
    </div>
    <div class="stat">
      <div class="stat-value">EKS</div>
      <div class="stat-label">Kubernetes Cluster</div>
    </div>
    <div class="stat">
      <div class="stat-value">TLS</div>
      <div class="stat-label">1.3 Secured</div>
    </div>
  </div>

  <!-- DORA CARDS -->
  <section class="cards-section">
    <h2>DORA Metrics Overview</h2>
    <div class="cards">
      <div class="card">
        <div class="card-icon">&#128640;</div>
        <h3>Deployment Frequency</h3>
        <p>How often code is deployed to production. Elite teams deploy multiple times per day via automated CI/CD pipelines.</p>
        <span class="metric">CI/CD via GitHub Actions</span>
      </div>
      <div class="card">
        <div class="card-icon">&#9201;</div>
        <h3>Lead Time for Changes</h3>
        <p>Time from code commit to running in production. Shorter lead times indicate a mature, automated delivery pipeline.</p>
        <span class="metric">ECR &rarr; EKS Rolling Deploy</span>
      </div>
      <div class="card">
        <div class="card-icon">&#128268;</div>
        <h3>Change Failure Rate</h3>
        <p>Percentage of deployments causing a production failure. Tracked via DevLake integrations with Jira and GitHub.</p>
        <span class="metric">Monitored via DevLake</span>
      </div>
      <div class="card">
        <div class="card-icon">&#128295;</div>
        <h3>Failed Deployment Recovery</h3>
        <p>How quickly a team recovers from a production incident. Measured from incident open to resolution.</p>
        <span class="metric">GuardDuty + Prometheus</span>
      </div>
    </div>
  </section>

  <!-- SYSTEM INFO -->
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

  <!-- FOOTER -->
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

</body>
</html>`;
}
