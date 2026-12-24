import { useState, useEffect } from "react";
import { CLOUD_RULES, SAMPLE_CONFIG, scanConfigText, calculateRiskScore } from "./rules";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("scanner");
  const [code, setCode] = useState("");
  const [fileName, setFileName] = useState("config.env");
  const [findings, setFindings] = useState(null);
  const [enabledRules, setEnabledRules] = useState(CLOUD_RULES.map((r) => r.id));
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cloudguard_history") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cloudguard_history", JSON.stringify(history));
  }, [history]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => setCode(String(ev.target?.result || ""));
    reader.readAsText(file);
  };

  const handleScan = () => {
    if (!code.trim()) return;
    const results = scanConfigText(code, enabledRules);
    const score = calculateRiskScore(results);
    setFindings(results);

    const entry = {
      id: Date.now(),
      time: new Date().toLocaleString(),
      fileName,
      total: results.length,
      high: results.filter((f) => f.severity === "HIGH").length,
      score
    };
    setHistory((prev) => [entry, ...prev].slice(0, 15));
  };

  const handleDownloadReport = () => {
    if (!findings) return;
    const payload = {
      tool: "CloudGuard Security Scanner v1.0",
      scannedAt: new Date().toISOString(),
      fileName,
      riskScore: calculateRiskScore(findings),
      findings
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cloudguard-security-report.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleRule = (id) => {
    setEnabledRules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const highCount = findings ? findings.filter((f) => f.severity === "HIGH").length : 0;
  const medCount = findings ? findings.filter((f) => f.severity === "MEDIUM").length : 0;
  const lowCount = findings ? findings.filter((f) => f.severity === "LOW").length : 0;
  const riskScore = findings ? calculateRiskScore(findings) : 0;
  const gaugeClass = riskScore >= 60 ? "danger" : riskScore >= 25 ? "warning" : "safe";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">CG</div>
          <div className="brand-text">
            <h1>CloudGuard</h1>
            <span>Cloud Security Scanner</span>
          </div>
        </div>

        <div className="nav-section-label">Workspace</div>
        <nav className="nav-menu">
          <button
            className={`nav-item ${activeTab === "scanner" ? "active" : ""}`}
            onClick={() => setActiveTab("scanner")}
          >
            <span>Scanner Console</span>
            {findings && <span className="nav-badge">{findings.length}</span>}
          </button>
          <button
            className={`nav-item ${activeTab === "rules" ? "active" : ""}`}
            onClick={() => setActiveTab("rules")}
          >
            <span>Rules & Protocols</span>
            <span className="nav-badge">{enabledRules.length}</span>
          </button>
          <button
            className={`nav-item ${activeTab === "history" ? "active" : ""}`}
            onClick={() => setActiveTab("history")}
          >
            <span>Scan History</span>
            <span className="nav-badge">{history.length}</span>
          </button>
          <button
            className={`nav-item ${activeTab === "privacy" ? "active" : ""}`}
            onClick={() => setActiveTab("privacy")}
          >
            <span>Privacy & Architecture</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div><span className="status-dot"></span>Client-Side Engine Ready</div>
          <div style={{ marginTop: "0.35rem", color: "#94a3b8" }}>
            Zero data leaves your browser.
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <h2>
              {activeTab === "scanner" && "Cloud Misconfiguration & Secret Scanner"}
              {activeTab === "rules" && "Security Rules & Protocols"}
              {activeTab === "history" && "Local Scan History"}
              {activeTab === "privacy" && "Privacy & System Architecture"}
            </h2>
            <p>Pre-deployment security inspection for AWS, Terraform, YAML, JSON, and .env files.</p>
          </div>
          <div className="privacy-pill">
            <span>●</span> Local Browser Processing
          </div>
        </header>

        <main className="content">
          {activeTab === "scanner" && (
            <>
              <div className="hero-strip">
                <div>
                  <h3>Shift-Left Cloud Security Check</h3>
                  <p>
                    Inspect configuration files before pushing to GitHub or deploying to AWS, Render, or Vercel.
                    Detects leaked keys, open CIDRs, public storage ACLs, and insecure defaults.
                  </p>
                </div>
                <div className="hero-tags">
                  <span className="hero-tag">AWS IAM</span>
                  <span className="hero-tag">S3 ACLs</span>
                  <span className="hero-tag">Terraform</span>
                  <span className="hero-tag">CI/CD Ready</span>
                </div>
              </div>

              <section className="card">
                <div className="card-header">
                  <div>
                    <h3>Configuration Input</h3>
                    <p>Upload a file from your system or paste raw config directly into the editor.</p>
                  </div>
                  <div className="btn-group">
                    <label className="btn">
                      Upload File
                      <input
                        type="file"
                        hidden
                        accept=".env,.tf,.yaml,.yml,.json,.py,.js,.ini,.txt"
                        onChange={handleFileUpload}
                      />
                    </label>
                    <button
                      className="btn"
                      onClick={() => {
                        setFileName("sample-vulnerable.tf");
                        setCode(SAMPLE_CONFIG);
                      }}
                    >
                      Load Sample Config
                    </button>
                    <button
                      className="btn btn-danger-ghost"
                      onClick={() => {
                        setCode("");
                        setFindings(null);
                      }}
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="editor-wrap">
                  <div className="editor-bar">
                    <span>{fileName}</span>
                    <span>{code ? `${code.split("\n").length} lines` : "Empty"}</span>
                  </div>
                  <textarea
                    className="code-editor"
                    placeholder="Paste your .env, Terraform (.tf), YAML, JSON, or settings.py file here..."
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </div>

                <div className="btn-group">
                  <button className="btn btn-primary" onClick={handleScan}>
                    Run Security Scan
                  </button>
                  {findings && (
                    <button className="btn" onClick={handleDownloadReport}>
                      Download JSON Report
                    </button>
                  )}
                </div>
              </section>

              {findings && (
                <>
                  <section className="results-top">
                    <div className="gauge-card">
                      <div className={`gauge-circle ${gaugeClass}`}>
                        <span className="gauge-score">{riskScore}</span>
                        <span className="gauge-sub">/ 100 RISK</span>
                      </div>
                      <strong style={{ fontSize: "0.86rem" }}>
                        {riskScore >= 60 ? "Critical Exposure" : riskScore >= 25 ? "Moderate Risk" : "Low Risk"}
                      </strong>
                    </div>

                    <div className="metrics-grid">
                      <div className="metric-card">
                        <div>
                          <div className="metric-label">Total Findings</div>
                          <div className="metric-value">{findings.length}</div>
                        </div>
                        <span className="metric-pill" style={{ background: "#eff6ff", color: "#2563eb" }}>Scanned</span>
                      </div>
                      <div className="metric-card">
                        <div>
                          <div className="metric-label">High Severity</div>
                          <div className="metric-value" style={{ color: "var(--high)" }}>{highCount}</div>
                        </div>
                        <span className="metric-pill" style={{ background: "var(--high-bg)", color: "var(--high)" }}>Critical</span>
                      </div>
                      <div className="metric-card">
                        <div>
                          <div className="metric-label">Medium Severity</div>
                          <div className="metric-value" style={{ color: "var(--medium)" }}>{medCount}</div>
                        </div>
                        <span className="metric-pill" style={{ background: "var(--medium-bg)", color: "var(--medium)" }}>Warning</span>
                      </div>
                      <div className="metric-card">
                        <div>
                          <div className="metric-label">Low Severity</div>
                          <div className="metric-value" style={{ color: "var(--low)" }}>{lowCount}</div>
                        </div>
                        <span className="metric-pill" style={{ background: "var(--low-bg)", color: "var(--low)" }}>Info</span>
                      </div>
                    </div>
                  </section>

                  <section className="card">
                    <div className="card-header">
                      <div>
                        <h3>Detected Issues ({findings.length})</h3>
                        <p>Source file: {fileName}</p>
                      </div>
                    </div>

                    {findings.length === 0 ? (
                      <p style={{ color: "var(--safe)", fontWeight: 600 }}>
                        No security misconfigurations found for the active rule set.
                      </p>
                    ) : (
                      findings.map((f, idx) => (
                        <div key={idx} className={`finding-card ${f.severity}`}>
                          <div className="finding-head">
                            <span className="finding-title">{f.ruleId} — {f.name}</span>
                            <div className="btn-group">
                              <span className={`badge ${f.severity}`}>{f.severity}</span>
                              <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>
                                Line {f.line} • {f.cwe}
                              </span>
                            </div>
                          </div>
                          <div className="snippet-box">{f.snippet}</div>
                          <div className="remediation-box">
                            <strong>Recommended Fix:</strong> {f.fix}
                          </div>
                        </div>
                      ))
                    )}
                  </section>
                </>
              )}
            </>
          )}

          {activeTab === "rules" && (
            <section className="card">
              <div className="card-header">
                <div>
                  <h3>Active Detection Rulebook</h3>
                  <p>Enable or disable individual cloud security checks.</p>
                </div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Enabled</th>
                      <th>Rule ID</th>
                      <th>Check Name</th>
                      <th>Severity</th>
                      <th>CWE</th>
                      <th>Remediation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CLOUD_RULES.map((rule) => (
                      <tr key={rule.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={enabledRules.includes(rule.id)}
                            onChange={() => toggleRule(rule.id)}
                          />
                        </td>
                        <td><strong>{rule.id}</strong></td>
                        <td>{rule.name}</td>
                        <td><span className={`badge ${rule.severity}`}>{rule.severity}</span></td>
                        <td>{rule.cwe}</td>
                        <td>{rule.fix}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "history" && (
            <section className="card">
              <div className="card-header">
                <div>
                  <h3>Local Session Scan History</h3>
                  <p>Saved exclusively in browser localStorage. No records are sent to any server.</p>
                </div>
                <button className="btn btn-danger-ghost" onClick={() => setHistory([])}>Clear History</button>
              </div>
              {history.length === 0 ? (
                <p style={{ color: "var(--text-muted)" }}>No scans recorded yet. Run a scan from the Scanner Console.</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Timestamp</th>
                        <th>File Name</th>
                        <th>Findings</th>
                        <th>High</th>
                        <th>Risk Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((h) => (
                        <tr key={h.id}>
                          <td>{h.time}</td>
                          <td><strong>{h.fileName}</strong></td>
                          <td>{h.total}</td>
                          <td style={{ color: h.high > 0 ? "var(--high)" : "inherit", fontWeight: 600 }}>{h.high}</td>
                          <td><strong>{h.score}/100</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === "privacy" && (
            <section className="card">
              <div className="card-header">
                <div>
                  <h3>Privacy & Three-Layer Architecture</h3>
                  <p>Designed for zero-data exposure across local, browser, and CI/CD workflows.</p>
                </div>
              </div>
              <div className="info-grid">
                <div className="info-box">
                  <h4>1. Web Scanner (React + Vite)</h4>
                  <p>All regex parsing and risk scoring run directly inside browser memory. Uploaded files and pasted secrets never leave the device.</p>
                </div>
                <div className="info-box">
                  <h4>2. Browser Extension (Chrome MV3)</h4>
                  <p>Passively inspects .env, .tf, .yaml, and .json pages on GitHub to alert developers about exposed keys or open CIDRs in real time.</p>
                </div>
                <div className="info-box">
                  <h4>3. CI/CD Gate (GitHub Actions)</h4>
                  <p>Runs automatically on every git push and pull request using scan.yml to block misconfigurations before deployment.</p>
                </div>
              </div>
            </section>
          )}
        </main>

        <footer className="footer">
          CloudGuard v1.0 • Client-Side Cloud Security Scanner • No Backend Required
        </footer>
      </div>
    </div>
  );
}

export default App;
