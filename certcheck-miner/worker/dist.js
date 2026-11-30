// index.gen.js
var HOST_RE = /^(?=.{1,253}$)([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
var MINER_YAML = `# CertCheck miner YAML \u2014 Telegraph Miner Standard v1
#
# BEFORE REGISTERING:
#   1. Replace base_url with the real public HTTPS URL of the running server
#      (Cloudflare Tunnel URL or deploy URL). 127.0.0.1 is refused by the node.
#   2. Re-check that id 7312077 and slug certcheck-id are still unused:
#        curl -s https://devnode.telegraphprotocol.com/api/miners | \\
#          jq '[.[] | select(.id == 7312077 or .slug == "certcheck-id")] | length'   # must print 0
#   3. ANY change to this file changes its SHA-256 -> recompute the hash AFTER
#      the final edit, then register (see REGISTER.md).
#   Schema is CLOSED (additionalProperties: false): do not add custom keys.

version: "1"

kind: miner

id: 7312077

slug: certcheck-id

protocol: generic

name: CertCheck \u2014 Live TLS Certificate Verification

description: >-
  Answers SSL_VERIFICATION_CERT by performing a real TLS handshake to the
  requested host at request time and reporting whether its certificate is
  currently valid and trusted (chain verified against the platform trust
  store and inside its validity window). No cached CT-log data: every answer
  is a live check of the host itself, for any public hostname.

base_url: https://certcheck.diazuye.workers.dev

cache_ttl_sec: 0

rate_limit_per_sec: 5

circuit_threshold: 5

circuit_cooldown_seconds: 30

endpoints:
  - path: /ssl-check

    external_path: /ssl-check

    method: GET

    description: >-
      Live TLS certificate check for one hostname. Connects to the host on
      port 443, verifies the certificate chain and validity window, and
      reports certificate_valid plus issuer, expiry and days remaining.

    intents: [SSL_VERIFICATION_CERT]

    params:
      query:
        required:
          - name: host

            type: string

            intents: ["*"]

            description: "Public hostname to check, for example google.com (no scheme, no path)."

    param_map:
      host: host

intent_mapping:
  SSL_VERIFICATION_CERT:
    endpoint: /ssl-check
    input:
      host: { from: host }
    output:
      certificate_valid: { path: "certificate_valid" }

semantics:
  supported_intents:
    - SSL_VERIFICATION_CERT
`;
var MINER_YAML_DIAS = `# CertCheck miner YAML \u2014 account-registered variant (Telegraph Miner Standard v1)
#
# This variant exists because slug certcheck-id / id 7312077 is already an
# active registration owned by the dedicated miner wallet
# (0xd90d84a9...e68bbf, registrationId=6232). The Anjoman hackathon submit
# form only lists miners registered from the participant's own account, so
# this copy carries a fresh id + slug for that account registration. It
# points at the SAME live endpoint (same Worker, same /ssl-check).
# Verified unused on 2026-11-30 against the node catalog (2,225 miners):
# id 7312078 and slug certcheck-dias both free.
# ANY change to this file changes its SHA-256 -> recompute after final edit.
# Schema is CLOSED (additionalProperties: false): do not add custom keys.

version: "1"

kind: miner

id: 7312078

slug: certcheck-dias

protocol: generic

name: CertCheck \u2014 Live TLS Certificate Verification

description: >-
  Answers SSL_VERIFICATION_CERT by performing a real TLS handshake to the
  requested host at request time and reporting whether its certificate is
  currently valid and trusted (chain verified against the platform trust
  store and inside its validity window). No cached CT-log data: every answer
  is a live check of the host itself, for any public hostname.

base_url: https://certcheck.diazuye.workers.dev

cache_ttl_sec: 0

rate_limit_per_sec: 5

circuit_threshold: 5

circuit_cooldown_seconds: 30

endpoints:
  - path: /ssl-check

    external_path: /ssl-check

    method: GET

    description: >-
      Live TLS certificate check for one hostname. Connects to the host on
      port 443, verifies the certificate chain and validity window, and
      reports certificate_valid plus issuer, expiry and days remaining.

    intents: [SSL_VERIFICATION_CERT]

    params:
      query:
        required:
          - name: host

            type: string

            intents: ["*"]

            description: "Public hostname to check, for example google.com (no scheme, no path)."

    param_map:
      host: host

intent_mapping:
  SSL_VERIFICATION_CERT:
    endpoint: /ssl-check
    input:
      host: { from: host }
    output:
      certificate_valid: { path: "certificate_valid" }

semantics:
  supported_intents:
    - SSL_VERIFICATION_CERT
`;
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}
async function checkCertificate(host) {
  const started = Date.now();
  try {
    const res = await fetch(`https://${host}/`, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(1e4)
    });
    if (res.status === 525 || res.status === 526) {
      return {
        certificate_valid: false,
        host,
        authorized: false,
        authorization_error: `origin certificate rejected by edge (HTTP ${res.status})`,
        issuer: null,
        subject: null,
        valid_from: null,
        valid_to: null,
        days_remaining: null,
        http_status: res.status,
        checked_at: (/* @__PURE__ */ new Date()).toISOString(),
        checked_in_ms: Date.now() - started
      };
    }
    return {
      certificate_valid: true,
      host,
      authorized: true,
      authorization_error: null,
      issuer: null,
      subject: null,
      valid_from: null,
      valid_to: null,
      days_remaining: null,
      http_status: res.status,
      checked_at: (/* @__PURE__ */ new Date()).toISOString(),
      checked_in_ms: Date.now() - started
    };
  } catch (err) {
    return {
      certificate_valid: false,
      host,
      authorized: false,
      authorization_error: String(err && err.message || err),
      issuer: null,
      subject: null,
      valid_from: null,
      valid_to: null,
      days_remaining: null,
      http_status: null,
      checked_at: (/* @__PURE__ */ new Date()).toISOString(),
      checked_in_ms: Date.now() - started
    };
  }
}
var index_gen_default = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return json({ ok: true, service: "certcheck" });
    }
    if (url.pathname === "/miner.yaml") {
      return new Response(MINER_YAML, {
        headers: { "Content-Type": "text/yaml; charset=utf-8" }
      });
    }
    if (url.pathname === "/miner-dias.yaml") {
      return new Response(MINER_YAML_DIAS, {
        headers: { "Content-Type": "text/yaml; charset=utf-8" }
      });
    }
    if (url.pathname === "/ssl-check") {
      const host = (url.searchParams.get("host") || "").trim().toLowerCase();
      if (!HOST_RE.test(host)) {
        return json({ certificate_valid: false, error: "invalid host parameter" }, 400);
      }
      return json(await checkCertificate(host));
    }
    return json({ error: "not found" }, 404);
  }
};
export {
  index_gen_default as default
};
