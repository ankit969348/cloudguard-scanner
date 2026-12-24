function scanPage() {
  const path = window.location.pathname;
  if (!/\.(env|tf|yaml|yml|json|py|ini)$/i.test(path)) return;

  const text = document.body ? document.body.innerText : "";
  const findings = [];

  if (/(AKIA|ASIA)[0-9A-Z]{16}/.test(text)) findings.push("Hardcoded AWS Access Key");
  if (/0\.0\.0\.0\/0/.test(text)) findings.push("Open CIDR (0.0.0.0/0)");
  if (/public-read/i.test(text)) findings.push("Public S3 ACL (public-read)");
  if (/DEBUG\s*=\s*True/i.test(text)) findings.push("Debug Mode Enabled (DEBUG=True)");
  if (/DB_PASSWORD\s*=\s*["']?[^"'\s]+/i.test(text)) findings.push("Hardcoded Database Password");

  const existing = document.getElementById("cloudguard-alert-banner");
  if (findings.length === 0) {
    if (existing) existing.remove();
    return;
  }

  const banner = existing || document.createElement("div");
  banner.id = "cloudguard-alert-banner";
  banner.style.cssText =
    "position:fixed;bottom:20px;right:20px;z-index:999999;background:#0f172a;color:#f8fafc;" +
    "border:1px solid #ef4444;border-left:5px solid #ef4444;border-radius:8px;padding:14px 16px;" +
    "box-shadow:0 10px 25px rgba(0,0,0,0.4);font-family:system-ui,sans-serif;max-width:340px;font-size:13px;";
  banner.innerHTML =
    `<div style="font-weight:700;color:#fca5a5;margin-bottom:6px;">CloudGuard Alert (${findings.length} issues)</div>` +
    `<ul style="margin:0;padding-left:16px;line-height:1.5;">${findings.map(f => `<li>${f}</li>`).join("")}</ul>`;

  if (!existing) document.body.appendChild(banner);
}

scanPage();
let lastUrl = location.href;
new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    setTimeout(scanPage, 600);
  }
}).observe(document, { subtree: true, childList: true });
setTimeout(scanPage, 1000);
