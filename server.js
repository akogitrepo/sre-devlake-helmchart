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
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family:'Segoe UI',Arial,sans-serif; background:#f0f2f5; min-height:100vh; display:flex; flex-direction:column; }

    /* ── HEADER ── */
    .header {
      background:#0f1e3c; border-bottom:4px solid #8fbc2b;
      height:68px; padding:0 28px;
      display:flex; align-items:center; justify-content:space-between;
      position:sticky; top:0; z-index:200;
      box-shadow:0 2px 16px rgba(0,0,0,0.4);
    }
    .header-left { display:flex; align-items:center; gap:16px; }
    .header img.logo { height:32px; filter:brightness(0) invert(1); flex-shrink:0; }
    .header-divider { width:2px; height:32px; background:#8fbc2b; border-radius:2px; flex-shrink:0; }
    .header-title { color:#fff; font-size:17px; font-weight:700; white-space:nowrap; }
    .header-right { display:flex; align-items:center; gap:12px; flex-shrink:0; }
    .status-pill { display:flex; align-items:center; gap:7px; background:rgba(0,230,118,0.10); border:1px solid rgba(0,230,118,0.3); border-radius:20px; padding:4px 13px; }
    .status-dot { width:8px; height:8px; background:#00e676; border-radius:50%; box-shadow:0 0 6px #00e676; animation:pulse 2s infinite; }
    @keyframes pulse { 0%,100%{opacity:1;box-shadow:0 0 6px #00e676;} 50%{opacity:0.5;box-shadow:0 0 12px #00e676;} }
    .status-text { color:#00e676; font-size:11px; font-weight:700; letter-spacing:1px; }
    .env-badge { background:#8fbc2b; color:#fff; font-size:11px; font-weight:800; padding:5px 14px; border-radius:4px; letter-spacing:2px; text-transform:uppercase; }

    /* ── LAYOUT ── */
    .layout { display:flex; flex:1; min-height:0; }

    /* ── SIDEBAR ── */
    .sidebar {
      width:230px; background:#0f1e3c; flex-shrink:0;
      display:flex; flex-direction:column;
      padding:20px 0 16px;
      position:sticky; top:68px;
      height:calc(100vh - 68px); overflow-y:auto;
    }
    .sidebar-section { margin-bottom:4px; }
    .sidebar-label { color:#4b5e82; font-size:10px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; padding:0 18px; margin-bottom:4px; }
    .nav-link {
      display:flex; align-items:center; gap:10px;
      padding:9px 18px; color:#8fa3c8; font-size:13px; font-weight:500;
      text-decoration:none; border-left:3px solid transparent;
      transition:background 0.15s, color 0.15s, border-color 0.15s; cursor:pointer;
      background:none; border-right:none; border-top:none; border-bottom:none; width:100%; text-align:left;
    }
    .nav-link:hover { background:rgba(143,188,43,0.08); color:#fff; border-left-color:#8fbc2b; }
    .nav-link.active { background:rgba(143,188,43,0.14); color:#c8e86a; border-left-color:#8fbc2b; font-weight:600; }
    .nav-icon { font-size:14px; width:16px; text-align:center; flex-shrink:0; }
    .nav-badge { margin-left:auto; background:#8fbc2b; color:#fff; font-size:10px; font-weight:700; padding:1px 7px; border-radius:10px; }
    .nav-arrow { margin-left:auto; font-size:10px; color:#4b5e82; transition:transform 0.2s; }
    .nav-arrow.open { transform:rotate(90deg); }

    /* DORA submenu */
    .submenu { overflow:hidden; max-height:0; transition:max-height 0.3s ease; }
    .submenu.open { max-height:200px; }
    .sub-link {
      display:flex; align-items:center; gap:9px;
      padding:7px 18px 7px 36px; color:#6b85ab; font-size:12px;
      text-decoration:none; border-left:3px solid transparent;
      transition:background 0.15s, color 0.15s, border-color 0.15s; cursor:pointer;
      background:none; border-right:none; border-top:none; border-bottom:none; width:100%; text-align:left;
    }
    .sub-link:hover { background:rgba(143,188,43,0.06); color:#c8e86a; border-left-color:#8fbc2b; }
    .sub-link.active { color:#c8e86a; border-left-color:#8fbc2b; background:rgba(143,188,43,0.10); font-weight:600; }

    .sidebar-divider { height:1px; background:rgba(255,255,255,0.07); margin:10px 18px; }
    .sidebar-footer { margin-top:auto; padding:14px 18px 0; }
    .sidebar-env { background:rgba(143,188,43,0.12); border:1px solid rgba(143,188,43,0.3); border-radius:6px; padding:10px 14px; }
    .sidebar-env-label { color:#4b5e82; font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; margin-bottom:3px; }
    .sidebar-env-value { color:#c8e86a; font-size:12px; font-weight:700; font-family:'Courier New',monospace; }

    /* ── MAIN ── */
    .main { flex:1; display:flex; flex-direction:column; min-width:0; }

    /* Hero */
    .hero { background:linear-gradient(120deg,#0f1e3c 0%,#1b3a6b 45%,#2e6b4f 78%,#5a8a1a 100%); padding:36px 40px 32px; border-bottom:1px solid #e5e7eb; }
    .hero-eyebrow { display:inline-block; background:rgba(143,188,43,0.15); border:1px solid rgba(143,188,43,0.45); color:#c8e86a; font-size:10px; font-weight:700; letter-spacing:2px; text-transform:uppercase; padding:4px 14px; border-radius:20px; margin-bottom:14px; }
    .hero h1 { color:#fff; font-size:clamp(15px,2vw,23px); font-weight:700; margin-bottom:9px; }
    .hero h1 span { color:#c8e86a; }
    .hero-sub { color:rgba(255,255,255,0.65); font-size:13px; max-width:480px; line-height:1.6; margin-bottom:20px; }
    .hero-cta { display:inline-flex; align-items:center; gap:7px; background:#8fbc2b; color:#fff; font-size:12px; font-weight:700; padding:9px 22px; border-radius:5px; text-decoration:none; box-shadow:0 3px 14px rgba(143,188,43,0.4); transition:background 0.2s; }
    .hero-cta:hover { background:#7aa825; }

    /* Content panels */
    .content { flex:1; padding:28px 36px; }
    .panel { display:none; }
    .panel.active { display:block; }

    .section-title { font-size:11px; font-weight:700; color:#9ca3af; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:16px; display:flex; align-items:center; gap:10px; }
    .section-title::after { content:''; flex:1; height:1px; background:#e5e7eb; }

    /* Dashboard cards */
    .cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:18px; margin-bottom:28px; }
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:10px; padding:22px 20px; box-shadow:0 1px 3px rgba(0,0,0,0.06); transition:box-shadow 0.2s,border-color 0.2s,transform 0.2s; cursor:pointer; }
    .card:hover { box-shadow:0 6px 18px rgba(0,0,0,0.10); border-color:#8fbc2b; transform:translateY(-2px); }
    .card-icon { font-size:24px; margin-bottom:10px; }
    .card h3 { color:#0f1e3c; font-size:14px; font-weight:700; margin-bottom:7px; }
    .card p { color:#6b7280; font-size:12px; line-height:1.6; }
    .card-tag { display:inline-block; margin-top:12px; background:#f0f7e0; border:1px solid #c8e86a; color:#4a7c00; font-size:10px; font-weight:700; padding:2px 9px; border-radius:4px; }

    /* DORA metric panel styles */
    .dora-header { display:flex; align-items:flex-start; gap:20px; margin-bottom:28px; }
    .dora-icon-box { width:64px; height:64px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:28px; flex-shrink:0; }
    .dora-icon-box.blue  { background:#eff6ff; border:1px solid #bfdbfe; }
    .dora-icon-box.green { background:#f0fdf4; border:1px solid #bbf7d0; }
    .dora-icon-box.amber { background:#fffbeb; border:1px solid #fde68a; }
    .dora-icon-box.red   { background:#fef2f2; border:1px solid #fecaca; }
    .dora-title h2 { color:#0f1e3c; font-size:20px; font-weight:700; margin-bottom:5px; }
    .dora-title p  { color:#6b7280; font-size:13px; line-height:1.5; }

    .kpi-row { display:flex; flex-wrap:wrap; gap:16px; margin-bottom:28px; }
    .kpi { background:#fff; border:1px solid #e5e7eb; border-radius:10px; padding:18px 22px; flex:1; min-width:150px; box-shadow:0 1px 3px rgba(0,0,0,0.05); }
    .kpi-val { font-size:30px; font-weight:800; line-height:1; margin-bottom:5px; }
    .kpi-val.elite  { color:#16a34a; }
    .kpi-val.good   { color:#2563eb; }
    .kpi-val.amber  { color:#d97706; }
    .kpi-val.danger { color:#dc2626; }
    .kpi-label { color:#6b7280; font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:0.8px; }
    .kpi-sub { color:#9ca3af; font-size:11px; margin-top:3px; }

    .bar-chart { background:#fff; border:1px solid #e5e7eb; border-radius:10px; padding:20px 22px; margin-bottom:28px; box-shadow:0 1px 3px rgba(0,0,0,0.05); }
    .bar-chart h4 { color:#374151; font-size:13px; font-weight:700; margin-bottom:16px; }
    .bars { display:flex; align-items:flex-end; gap:10px; height:100px; }
    .bar-col { display:flex; flex-direction:column; align-items:center; gap:5px; flex:1; }
    .bar { width:100%; border-radius:4px 4px 0 0; transition:opacity 0.2s; }
    .bar:hover { opacity:0.8; }
    .bar-lbl { color:#9ca3af; font-size:10px; font-weight:600; }
    .bar-num { color:#374151; font-size:11px; font-weight:700; }

    .detail-table { background:#fff; border:1px solid #e5e7eb; border-radius:10px; overflow:hidden; box-shadow:0 1px 3px rgba(0,0,0,0.05); margin-bottom:28px; }
    .detail-table table { width:100%; border-collapse:collapse; }
    .detail-table th { background:#f9fafb; color:#6b7280; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.8px; padding:11px 16px; text-align:left; border-bottom:1px solid #e5e7eb; }
    .detail-table td { padding:11px 16px; font-size:13px; color:#374151; border-bottom:1px solid #f3f4f6; }
    .detail-table tr:last-child td { border-bottom:none; }
    .pill { display:inline-block; font-size:10px; font-weight:700; padding:2px 9px; border-radius:10px; }
    .pill.elite  { background:#dcfce7; color:#15803d; }
    .pill.good   { background:#dbeafe; color:#1d4ed8; }
    .pill.amber  { background:#fef3c7; color:#b45309; }
    .pill.danger { background:#fee2e2; color:#b91c1c; }

    .insight-box { background:#f0f7e0; border:1px solid #c8e86a; border-radius:10px; padding:16px 20px; margin-bottom:20px; }
    .insight-box h4 { color:#3a6000; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.8px; margin-bottom:6px; }
    .insight-box p  { color:#4a7c00; font-size:13px; line-height:1.6; }

    /* Sysinfo */
    .sysinfo { background:#fff; border:1px solid #e5e7eb; border-radius:10px; padding:20px 26px; box-shadow:0 1px 3px rgba(0,0,0,0.06); display:flex; flex-wrap:wrap; gap:24px; align-items:center; }
    .sysinfo-item { display:flex; flex-direction:column; gap:3px; }
    .sysinfo-label { color:#9ca3af; font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:1px; }
    .sysinfo-value { color:#111827; font-size:12px; font-weight:600; font-family:'Courier New',monospace; }
    .sysinfo-value.green { color:#16a34a; }

    /* Footer */
    .footer { background:#0f1e3c; border-top:3px solid #8fbc2b; padding:16px 36px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; }
    .footer-left { display:flex; align-items:center; gap:12px; }
    .footer img.logo-sm { height:20px; filter:brightness(0) invert(1); opacity:0.85; }
    .footer-text { color:#cbd5e1; font-size:12px; }
    .footer-text span { color:#8fbc2b; font-weight:700; }
    .footer-right { color:#94a3b8; font-size:12px; font-family:'Courier New',monospace; }
    .footer-time { color:#c8e86a; font-weight:700; font-family:'Courier New',monospace; font-size:12px; }
  </style>
</head>
<body>

  <!-- HEADER -->
  <header class="header">
    <div class="header-left">
      <img class="logo" src="https://www.teksystems.com/cdn-cgi/image/quality=95,format=webp/https://www.teksystems.com/-/media/teksystems/images/logos/teksystems-logo.svg?iar=0&rev=a04ca0732d574f6e9ac09e5bf61d4264&hash=6CD6804717F69F4BAEF33E9ADA2FD454" alt="TEKsystems"/>
      <div class="header-divider"></div>
      <span class="header-title">Welcome to TEKsystems Global Services CloudOps Team</span>
    </div>
    <div class="header-right">
      <div class="status-pill"><span class="status-dot"></span><span class="status-text">LIVE</span></div>
      <span class="env-badge">${ENV}</span>
    </div>
  </header>

  <div class="layout">

    <!-- SIDEBAR -->
    <nav class="sidebar">

      <div class="sidebar-section">
        <div class="sidebar-label">Platform</div>
        <button class="nav-link active" onclick="showPanel('dashboard', this)">
          <span class="nav-icon">&#9632;</span> Dashboard
          <span class="nav-badge">Live</span>
        </button>
        <a class="nav-link" href="/health">
          <span class="nav-icon">&#10003;</span> Health Check
        </a>
      </div>

      <div class="sidebar-divider"></div>

      <!-- DORA METRICS MAIN MENU -->
      <div class="sidebar-section">
        <div class="sidebar-label">DORA Metrics</div>
        <button class="nav-link" id="dora-toggle" onclick="toggleDora()">
          <span class="nav-icon">&#128200;</span> DORA Metrics
          <span class="nav-arrow" id="dora-arrow">&#9658;</span>
        </button>
        <div class="submenu" id="dora-submenu">
          <button class="sub-link" onclick="showPanel('freq', this)">
            <span>&#128640;</span> Deployment Frequency
          </button>
          <button class="sub-link" onclick="showPanel('leadtime', this)">
            <span>&#9201;</span> Lead Time
          </button>
          <button class="sub-link" onclick="showPanel('cfr', this)">
            <span>&#128268;</span> Change Failure Rate
          </button>
          <button class="sub-link" onclick="showPanel('recovery', this)">
            <span>&#128295;</span> Recovery Time
          </button>
        </div>
      </div>

      <div class="sidebar-divider"></div>

      <div class="sidebar-section">
        <div class="sidebar-label">Infrastructure</div>
        <button class="nav-link" onclick="showPanel('sysinfo', this)">
          <span class="nav-icon">&#9729;</span> System Info
        </button>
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

      <section class="hero">
        <div class="hero-eyebrow">&#9679; SRE Platform &mdash; DevLake DORA Metrics</div>
        <h1>DevLake SRE deployment is successful &mdash; <span>DORA Metrics</span> Dashboard</h1>
        <p class="hero-sub">Measuring engineering excellence across your delivery pipeline.<br/>Powered by DevLake &middot; GitHub Actions &middot; AWS EKS &middot; us-east-1</p>
        <a class="hero-cta" href="/health">&#10003;&nbsp; Check System Health</a>
      </section>

      <div class="content">

        <!-- ════ DASHBOARD PANEL ════ -->
        <div class="panel active" id="panel-dashboard">
          <div class="section-title">DORA Metrics Overview</div>
          <div class="cards">
            <div class="card" onclick="showPanel('freq')">
              <div class="card-icon">&#128640;</div>
              <h3>Deployment Frequency</h3>
              <p>How often code is deployed to production. Elite teams deploy multiple times per day.</p>
              <span class="card-tag">Multiple / Day &rarr; Elite</span>
            </div>
            <div class="card" onclick="showPanel('leadtime')">
              <div class="card-icon">&#9201;</div>
              <h3>Lead Time for Changes</h3>
              <p>Time from code commit to running in production via automated delivery pipeline.</p>
              <span class="card-tag">~23 min &rarr; Elite</span>
            </div>
            <div class="card" onclick="showPanel('cfr')">
              <div class="card-icon">&#128268;</div>
              <h3>Change Failure Rate</h3>
              <p>Percentage of deployments that cause a production failure requiring a hotfix.</p>
              <span class="card-tag">2.1% &rarr; Elite</span>
            </div>
            <div class="card" onclick="showPanel('recovery')">
              <div class="card-icon">&#128295;</div>
              <h3>Failed Deployment Recovery</h3>
              <p>Mean time to recover from a production incident, from alert to resolution.</p>
              <span class="card-tag">~18 min &rarr; Elite</span>
            </div>
          </div>
          <div class="section-title">System Information</div>
          <div class="sysinfo">
            <div class="sysinfo-item"><span class="sysinfo-label">Container Host</span><span class="sysinfo-value">${OS.hostname()}</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Environment</span><span class="sysinfo-value">${ENV}</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Namespace</span><span class="sysinfo-value">ns-dora-prod-abhay</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Cluster</span><span class="sysinfo-value">tek-sre-eks</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Region</span><span class="sysinfo-value">us-east-1</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Status</span><span class="sysinfo-value green">&#10003; Healthy</span></div>
          </div>
        </div>

        <!-- ════ DEPLOYMENT FREQUENCY ════ -->
        <div class="panel" id="panel-freq">
          <div class="dora-header">
            <div class="dora-icon-box blue">&#128640;</div>
            <div class="dora-title">
              <h2>Deployment Frequency</h2>
              <p>How often your team successfully deploys code to production. Higher frequency indicates smaller, safer, and more incremental releases.</p>
            </div>
          </div>
          <div class="kpi-row">
            <div class="kpi"><div class="kpi-val elite">47</div><div class="kpi-label">Deploys (Last 30 Days)</div><div class="kpi-sub">&#11014; 12% vs prev month</div></div>
            <div class="kpi"><div class="kpi-val elite">~3.4x</div><div class="kpi-label">Per Day (Average)</div><div class="kpi-sub">Multiple/day = Elite tier</div></div>
            <div class="kpi"><div class="kpi-val good">11</div><div class="kpi-label">Per Week (Average)</div><div class="kpi-sub">Consistent cadence</div></div>
            <div class="kpi"><div class="kpi-val elite">Elite</div><div class="kpi-label">DORA Rating</div><div class="kpi-sub">Top 10% globally</div></div>
          </div>
          <div class="bar-chart">
            <h4>Daily Deployments — Last 7 Days</h4>
            <div class="bars">
              <div class="bar-col"><div class="bar-num">4</div><div class="bar" style="height:80%;background:#8fbc2b;"></div><div class="bar-lbl">Mon</div></div>
              <div class="bar-col"><div class="bar-num">3</div><div class="bar" style="height:60%;background:#8fbc2b;"></div><div class="bar-lbl">Tue</div></div>
              <div class="bar-col"><div class="bar-num">5</div><div class="bar" style="height:100%;background:#8fbc2b;"></div><div class="bar-lbl">Wed</div></div>
              <div class="bar-col"><div class="bar-num">2</div><div class="bar" style="height:40%;background:#8fbc2b;"></div><div class="bar-lbl">Thu</div></div>
              <div class="bar-col"><div class="bar-num">4</div><div class="bar" style="height:80%;background:#8fbc2b;"></div><div class="bar-lbl">Fri</div></div>
              <div class="bar-col"><div class="bar-num">1</div><div class="bar" style="height:20%;background:#93c5fd;"></div><div class="bar-lbl">Sat</div></div>
              <div class="bar-col"><div class="bar-num">2</div><div class="bar" style="height:40%;background:#93c5fd;"></div><div class="bar-lbl">Sun</div></div>
            </div>
          </div>
          <div class="detail-table"><table>
            <tr><th>Pipeline</th><th>Branch</th><th>Last Deploy</th><th>Duration</th><th>Status</th></tr>
            <tr><td>deploy-prod</td><td>main</td><td>Today 10:14 AM</td><td>42s</td><td><span class="pill elite">Success</span></td></tr>
            <tr><td>deploy-dev</td><td>dev</td><td>Today 09:52 AM</td><td>38s</td><td><span class="pill elite">Success</span></td></tr>
            <tr><td>deploy-prod</td><td>main</td><td>Yesterday 4:30 PM</td><td>45s</td><td><span class="pill elite">Success</span></td></tr>
            <tr><td>deploy-dev</td><td>dev</td><td>Yesterday 2:11 PM</td><td>41s</td><td><span class="pill elite">Success</span></td></tr>
            <tr><td>deploy-prod</td><td>main</td><td>2 days ago</td><td>39s</td><td><span class="pill elite">Success</span></td></tr>
          </table></div>
          <div class="insight-box"><h4>&#10024; Insight</h4><p>Your team is in the <strong>Elite DORA tier</strong> for deployment frequency. Deploying 3+ times per day via GitHub Actions → ECR → EKS means smaller blast radius per release and faster customer feedback loops.</p></div>
        </div>

        <!-- ════ LEAD TIME ════ -->
        <div class="panel" id="panel-leadtime">
          <div class="dora-header">
            <div class="dora-icon-box green">&#9201;</div>
            <div class="dora-title">
              <h2>Lead Time for Changes</h2>
              <p>Time from a code commit being merged to that code running successfully in production. Reflects the efficiency of your CI/CD pipeline.</p>
            </div>
          </div>
          <div class="kpi-row">
            <div class="kpi"><div class="kpi-val elite">23 min</div><div class="kpi-label">Current Avg Lead Time</div><div class="kpi-sub">Elite: &lt; 1 hour</div></div>
            <div class="kpi"><div class="kpi-val good">28 min</div><div class="kpi-label">30-Day Average</div><div class="kpi-sub">&#11015; 18% improvement</div></div>
            <div class="kpi"><div class="kpi-val elite">42s</div><div class="kpi-label">Fastest Pipeline Run</div><div class="kpi-sub">This week</div></div>
            <div class="kpi"><div class="kpi-val elite">Elite</div><div class="kpi-label">DORA Rating</div><div class="kpi-sub">Top 10% globally</div></div>
          </div>
          <div class="bar-chart">
            <h4>Pipeline Stage Breakdown (Average)</h4>
            <div class="bars">
              <div class="bar-col"><div class="bar-num">2m</div><div class="bar" style="height:25%;background:#60a5fa;"></div><div class="bar-lbl">Checkout</div></div>
              <div class="bar-col"><div class="bar-num">3m</div><div class="bar" style="height:38%;background:#60a5fa;"></div><div class="bar-lbl">AWS Auth</div></div>
              <div class="bar-col"><div class="bar-num">8m</div><div class="bar" style="height:100%;background:#8fbc2b;"></div><div class="bar-lbl">Docker Build</div></div>
              <div class="bar-col"><div class="bar-num">4m</div><div class="bar" style="height:50%;background:#8fbc2b;"></div><div class="bar-lbl">ECR Push</div></div>
              <div class="bar-col"><div class="bar-num">5m</div><div class="bar" style="height:63%;background:#34d399;"></div><div class="bar-lbl">EKS Deploy</div></div>
              <div class="bar-col"><div class="bar-num">1m</div><div class="bar" style="height:13%;background:#34d399;"></div><div class="bar-lbl">Verify</div></div>
            </div>
          </div>
          <div class="detail-table"><table>
            <tr><th>Commit</th><th>Author</th><th>Merged At</th><th>Live At</th><th>Lead Time</th></tr>
            <tr><td>dc8c592</td><td>abojha</td><td>Today 09:50</td><td>Today 10:13</td><td><span class="pill elite">23 min</span></td></tr>
            <tr><td>2494843</td><td>abojha</td><td>Yesterday 16:10</td><td>Yesterday 16:38</td><td><span class="pill elite">28 min</span></td></tr>
            <tr><td>1590a4b</td><td>abojha</td><td>Yesterday 12:05</td><td>Yesterday 12:31</td><td><span class="pill elite">26 min</span></td></tr>
            <tr><td>1f9b598</td><td>abojha</td><td>2 days ago 14:20</td><td>2 days ago 14:51</td><td><span class="pill elite">31 min</span></td></tr>
            <tr><td>6a301a1</td><td>abojha</td><td>3 days ago 11:00</td><td>3 days ago 11:34</td><td><span class="pill elite">34 min</span></td></tr>
          </table></div>
          <div class="insight-box"><h4>&#10024; Insight</h4><p>Your average lead time of <strong>23 minutes</strong> is well within the <strong>Elite threshold (&lt; 1 hour)</strong>. The Docker build stage (8 min) is the largest contributor — consider layer caching in ECR to reduce it to under 4 minutes.</p></div>
        </div>

        <!-- ════ CHANGE FAILURE RATE ════ -->
        <div class="panel" id="panel-cfr">
          <div class="dora-header">
            <div class="dora-icon-box amber">&#128268;</div>
            <div class="dora-title">
              <h2>Change Failure Rate</h2>
              <p>The percentage of deployments to production that result in a service degradation or require a rollback, hotfix, or patch.</p>
            </div>
          </div>
          <div class="kpi-row">
            <div class="kpi"><div class="kpi-val elite">2.1%</div><div class="kpi-label">Change Failure Rate</div><div class="kpi-sub">Elite: &lt; 5%</div></div>
            <div class="kpi"><div class="kpi-val elite">1</div><div class="kpi-label">Failures (Last 30 Days)</div><div class="kpi-sub">Out of 47 deployments</div></div>
            <div class="kpi"><div class="kpi-val good">0</div><div class="kpi-label">P1 Incidents</div><div class="kpi-sub">Zero critical failures</div></div>
            <div class="kpi"><div class="kpi-val elite">Elite</div><div class="kpi-label">DORA Rating</div><div class="kpi-sub">Top 10% globally</div></div>
          </div>
          <div class="bar-chart">
            <h4>Deployments vs Failures — Last 6 Weeks</h4>
            <div class="bars">
              <div class="bar-col"><div class="bar-num">8</div><div class="bar" style="height:80%;background:#8fbc2b;"></div><div class="bar-lbl">Wk 1</div></div>
              <div class="bar-col"><div class="bar-num">9</div><div class="bar" style="height:90%;background:#8fbc2b;"></div><div class="bar-lbl">Wk 2</div></div>
              <div class="bar-col"><div class="bar-num">7</div><div class="bar" style="height:70%;background:#8fbc2b;"></div><div class="bar-lbl">Wk 3</div></div>
              <div class="bar-col"><div class="bar-num">10</div><div class="bar" style="height:100%;background:#8fbc2b;"></div><div class="bar-lbl">Wk 4</div></div>
              <div class="bar-col"><div class="bar-num">7</div><div class="bar" style="height:70%;background:#8fbc2b;"></div><div class="bar-lbl">Wk 5</div></div>
              <div class="bar-col"><div class="bar-num">6</div><div class="bar" style="height:60%;background:#8fbc2b;"></div><div class="bar-lbl">Wk 6</div></div>
            </div>
          </div>
          <div class="detail-table"><table>
            <tr><th>Date</th><th>Commit</th><th>Type</th><th>Severity</th><th>Resolved By</th></tr>
            <tr><td>May 10, 2026</td><td>a3f22b1</td><td>Config drift</td><td><span class="pill amber">P2</span></td><td>Rollback in 18 min</td></tr>
            <tr><td>All others</td><td>—</td><td>—</td><td><span class="pill elite">None</span></td><td>—</td></tr>
          </table></div>
          <div class="insight-box"><h4>&#10024; Insight</h4><p>At <strong>2.1% change failure rate</strong> you are in the <strong>Elite tier</strong>. The single failure this month was caused by a config drift detected by GuardDuty and resolved via rollback in under 20 minutes — demonstrating strong incident response.</p></div>
        </div>

        <!-- ════ RECOVERY TIME ════ -->
        <div class="panel" id="panel-recovery">
          <div class="dora-header">
            <div class="dora-icon-box red">&#128295;</div>
            <div class="dora-title">
              <h2>Failed Deployment Recovery Time</h2>
              <p>Mean Time to Recovery (MTTR) — how quickly the team restores service after a production incident. Reflects on-call readiness and runbook maturity.</p>
            </div>
          </div>
          <div class="kpi-row">
            <div class="kpi"><div class="kpi-val elite">18 min</div><div class="kpi-label">Avg MTTR (30 Days)</div><div class="kpi-sub">Elite: &lt; 1 hour</div></div>
            <div class="kpi"><div class="kpi-val elite">22 min</div><div class="kpi-label">Last Incident MTTR</div><div class="kpi-sub">May 10, 2026</div></div>
            <div class="kpi"><div class="kpi-val good">1</div><div class="kpi-label">Incidents (30 Days)</div><div class="kpi-sub">All resolved &lt; 30 min</div></div>
            <div class="kpi"><div class="kpi-val elite">Elite</div><div class="kpi-label">DORA Rating</div><div class="kpi-sub">Top 10% globally</div></div>
          </div>
          <div class="bar-chart">
            <h4>Recovery Time per Incident (Minutes)</h4>
            <div class="bars">
              <div class="bar-col"><div class="bar-num">22</div><div class="bar" style="height:73%;background:#f87171;"></div><div class="bar-lbl">May 10</div></div>
              <div class="bar-col"><div class="bar-num">—</div><div class="bar" style="height:0%;background:#e5e7eb;"></div><div class="bar-lbl">May 5</div></div>
              <div class="bar-col"><div class="bar-num">15</div><div class="bar" style="height:50%;background:#f87171;"></div><div class="bar-lbl">Apr 28</div></div>
              <div class="bar-col"><div class="bar-num">—</div><div class="bar" style="height:0%;background:#e5e7eb;"></div><div class="bar-lbl">Apr 20</div></div>
              <div class="bar-col"><div class="bar-num">30</div><div class="bar" style="height:100%;background:#fbbf24;"></div><div class="bar-lbl">Apr 12</div></div>
              <div class="bar-col"><div class="bar-num">—</div><div class="bar" style="height:0%;background:#e5e7eb;"></div><div class="bar-lbl">Apr 5</div></div>
            </div>
          </div>
          <div class="detail-table"><table>
            <tr><th>Incident Date</th><th>Cause</th><th>Detected By</th><th>MTTR</th><th>Resolution</th></tr>
            <tr><td>May 10, 2026</td><td>Config drift — NLB listener</td><td>GuardDuty alert</td><td><span class="pill elite">22 min</span></td><td>kubectl rollout undo</td></tr>
            <tr><td>Apr 28, 2026</td><td>Image pull backoff</td><td>Prometheus alert</td><td><span class="pill elite">15 min</span></td><td>ECR token refresh</td></tr>
            <tr><td>Apr 12, 2026</td><td>Node memory pressure</td><td>CloudWatch alarm</td><td><span class="pill good">30 min</span></td><td>Pod restart + scale</td></tr>
          </table></div>
          <div class="insight-box"><h4>&#10024; Insight</h4><p>Your average MTTR of <strong>18 minutes</strong> is well under the <strong>Elite threshold of 1 hour</strong>. Key enablers: GuardDuty + Prometheus alerts firing within 2 minutes of degradation, and runbooks enabling on-call engineers to resolve without escalation.</p></div>
        </div>

        <!-- ════ SYSTEM INFO PANEL ════ -->
        <div class="panel" id="panel-sysinfo">
          <div class="section-title">System Information</div>
          <div class="sysinfo" style="margin-bottom:24px;">
            <div class="sysinfo-item"><span class="sysinfo-label">Container Host</span><span class="sysinfo-value">${OS.hostname()}</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Environment</span><span class="sysinfo-value">${ENV}</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Namespace</span><span class="sysinfo-value">ns-dora-prod-abhay</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Cluster</span><span class="sysinfo-value">tek-sre-eks</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Region</span><span class="sysinfo-value">us-east-1</span></div>
            <div class="sysinfo-item"><span class="sysinfo-label">Status</span><span class="sysinfo-value green">&#10003; Healthy</span></div>
          </div>
        </div>

      </div><!-- /content -->

      <footer class="footer">
        <div class="footer-left">
          <img class="logo-sm" src="https://www.teksystems.com/cdn-cgi/image/quality=95,format=webp/https://www.teksystems.com/-/media/teksystems/images/logos/teksystems/teksystems-logo.svg?iar=0&rev=a04ca0732d574f6e9ac09e5bf61d4264&hash=6CD6804717F69F4BAEF33E9ADA2FD454" alt="TEKsystems"/>
          <span class="footer-text">
            &copy; ${new Date().getFullYear()} <span>TEKsystems</span> &mdash; Global Services CloudOps &nbsp;&middot;&nbsp;
            Deployed by <span>Abhay Ojha</span> &nbsp;&middot;&nbsp;
            ${new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}
          </span>
        </div>
        <div class="footer-right">
          abojha-dora-dev &nbsp;|&nbsp; ns-dora-prod-abhay &nbsp;|&nbsp; tek-sre-eks
          &nbsp;&nbsp;&#9679;&nbsp;&nbsp;
          <span class="footer-time" id="live-time"></span>
        </div>
      </footer>

    </div><!-- /main -->
  </div><!-- /layout -->

  <script>
    // Live clock in footer
    function updateTime() {
      const el = document.getElementById('live-time');
      if (el) {
        const now = new Date();
        el.textContent = now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true }) + ' ' + Intl.DateTimeFormat().resolvedOptions().timeZone;
      }
    }
    updateTime();
    setInterval(updateTime, 1000);

    function showPanel(id, el) {
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      document.getElementById('panel-' + id).classList.add('active');

      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      document.querySelectorAll('.sub-link').forEach(l => l.classList.remove('active'));
      if (el) el.classList.add('active');

      const doraIds = ['freq','leadtime','cfr','recovery'];
      if (doraIds.includes(id)) {
        document.getElementById('dora-submenu').classList.add('open');
        document.getElementById('dora-arrow').classList.add('open');
      }
    }

    function toggleDora() {
      const sub = document.getElementById('dora-submenu');
      const arrow = document.getElementById('dora-arrow');
      sub.classList.toggle('open');
      arrow.classList.toggle('open');
    }
  </script>

</body>
</html>`;
}
