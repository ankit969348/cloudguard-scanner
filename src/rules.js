export const CLOUD_RULES = [
  {
    id: "CG-001",
    name: "AWS Access Key ID",
    severity: "HIGH",
    cwe: "CWE-798",
    regex: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/g,
    fix: "Revoke this key in AWS IAM immediately and switch to IAM Roles or environment variables."
  },
  {
    id: "CG-002",
    name: "Hardcoded Secret or API Token",
    severity: "HIGH",
    cwe: "CWE-798",
    regex: /(password|secret|api_key|token)\s*[:=]\s*["'][^"'\s]{8,}["']/gi,
    fix: "Move credentials to a secret manager (AWS Secrets Manager / Vault) or an untracked .env file."
  },
  {
    id: "CG-003",
    name: "Open Network Access (0.0.0.0/0)",
    severity: "HIGH",
    cwe: "CWE-284",
    regex: /0\.0\.0\.0\/0/g,
    fix: "Restrict CIDR blocks to trusted IP ranges or internal VPC subnets instead of public access."
  },
  {
    id: "CG-004",
    name: "Public Storage ACL (public-read)",
    severity: "HIGH",
    cwe: "CWE-732",
    regex: /public-read(-write)?/gi,
    fix: "Disable public ACLs and enforce S3 Block Public Access policies."
  },
  {
    id: "CG-005",
    name: "Debug Mode Enabled",
    severity: "MEDIUM",
    cwe: "CWE-489",
    regex: /\bDEBUG\s*[:=]\s*(true|True|1)\b/g,
    fix: "Set DEBUG=False in production environments to avoid exposing stack traces and config."
  },
  {
    id: "CG-006",
    name: "Unencrypted HTTP Endpoint",
    severity: "LOW",
    cwe: "CWE-319",
    regex: /http:\/\/(?!localhost|127\.0\.0\.1)[^\s"'`]+/gi,
    fix: "Enforce HTTPS/TLS for all external service and API endpoints."
  }
];

export const SAMPLE_CONFIG = `# Sample AWS / Django Cloud Config (Intentionally Vulnerable)
AWS_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
DB_PASSWORD="SuperSecretPassword123!"
DEBUG=True
API_ENDPOINT="http://api.example-internal.com/v1/data"

# Terraform Security Group & S3
resource "aws_s3_bucket_acl" "example" {
  acl = "public-read"
}

resource "aws_security_group_rule" "allow_ssh" {
  cidr_blocks = ["0.0.0.0/0"]
  from_port   = 22
  to_port     = 22
}`;

export function scanConfigText(text, enabledRuleIds) {
  const lines = text.split("\n");
  const findings = [];

  lines.forEach((line, index) => {
    CLOUD_RULES.forEach((rule) => {
      if (enabledRuleIds && !enabledRuleIds.includes(rule.id)) return;
      rule.regex.lastIndex = 0;
      if (rule.regex.test(line)) {
        findings.push({
          ruleId: rule.id,
          name: rule.name,
          severity: rule.severity,
          cwe: rule.cwe,
          line: index + 1,
          snippet: line.trim().slice(0, 90),
          fix: rule.fix
        });
      }
    });
  });

  return findings;
}

export function calculateRiskScore(findings) {
  const weights = { HIGH: 25, MEDIUM: 12, LOW: 5 };
  const total = findings.reduce((sum, item) => sum + (weights[item.severity] || 0), 0);
  return Math.min(100, total);
}
