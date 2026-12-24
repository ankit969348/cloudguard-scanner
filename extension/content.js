(function () {
  const path = window.location.pathname.toLowerCase();
  if (!/\.(env|tf|yaml|yml|json|py|ini)$/.test(path)) return;

  const text = document.body.innerText;
  const checks = [
    { label: "AWS Access Key", re: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/ },
    { label: "Open CIDR 0.0.0.0/0", re: /0\.0\.0\.0\/0/ },
    { label: "Public Bucket ACL", re: /public-read/i },
    { label: "Debug Enabled", re: /\bDEBUG\s*[:=]\s*(true|True|1)\b/ }
  ];

  const hits = checks.filter((c) => c.re.test(text)).map((c) => c.label);
  if (hits.length === 0) return;

  const banner = document.createElement("div");
  banner.style.cssText =
    "position:fixed;bottom:16px;right:16px;background:#0f172a;color:#f8fafc;" +
    "border-left:4px solid #dc2626;padding:10px 14px;font-family:system-ui,sans-serif;" +
    "font-size:12px;border-radius:4px;z-index:99999;box-shadow:0 2px 8px rgba(0,0,0,0.25);";
  banner.textContent = "CloudGuard Alert: " + hits.join(", ");
  document.body.appendChild(banner);
})();
