export default function DocsSection() {
  return (
    <div style={{ marginTop: "20px", display: "grid", gap: "16px" }}>
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "20px" }}>
        <h3 style={{ margin: "0 0 8px", color: "#0f172a" }}>1. Data Processing & Privacy Policy</h3>
        <ul style={{ margin: 0, paddingLeft: "20px", color: "#475569", lineHeight: "1.7" }}>
          <li><strong>Local Parsing:</strong> All configuration files (.env, .tf, .yaml, .json, .py, .ini) are scanned inside browser memory. Raw files and secrets are not uploaded to any backend server.</li>
          <li><strong>Privacy-First Mode:</strong> Works without mandatory sign-up, tracking cookies, or personal data collection.</li>
          <li><strong>Data Retention:</strong> Users control their own session records and can permanently remove them using <strong>Clear History</strong>.</li>
        </ul>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "20px" }}>
        <h3 style={{ margin: "0 0 8px", color: "#0f172a" }}>2. Scan History Policy (Device-Isolated)</h3>
        <ul style={{ margin: 0, paddingLeft: "20px", color: "#475569", lineHeight: "1.7" }}>
          <li><strong>Browser Storage:</strong> History logs are saved strictly in the current browser's <code>localStorage</code> and are not visible on other laptops or devices.</li>
          <li><strong>Metadata Only:</strong> Only Timestamp, File Name, Total Findings, High Severity Count, and Risk Score are stored. Actual keys or code snippets are never saved.</li>
          <li><strong>Optional Cloud Sync (Roadmap):</strong> Multi-device history requires user authentication and encrypted metadata storage in a future release.</li>
        </ul>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "20px" }}>
        <h3 style={{ margin: "0 0 8px", color: "#0f172a" }}>3. Security Rules & Three-Layer Protection</h3>
        <ul style={{ margin: 0, paddingLeft: "20px", color: "#475569", lineHeight: "1.7" }}>
          <li><strong>Core Rules:</strong> Detects hardcoded AWS keys (AKIA/ASIA), plaintext passwords, public S3 ACLs (<code>public-read</code>), open CIDRs (<code>0.0.0.0/0</code>), <code>DEBUG=True</code>, and unencrypted HTTP endpoints.</li>
          <li><strong>Web Console:</strong> Pre-deployment manual checks with risk scoring and JSON report export.</li>
          <li><strong>Chrome Extension (MV3):</strong> Real-time alerts while viewing config files on GitHub.</li>
          <li><strong>CI/CD Gate (GitHub Actions):</strong> Automated <code>scan.yml</code> checks on every push and pull request.</li>
        </ul>
      </div>
    </div>
  );
}
