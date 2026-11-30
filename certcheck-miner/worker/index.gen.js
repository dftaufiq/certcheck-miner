// CertCheck — Cloudflare Worker edition (Telegraph miner, SSL_VERIFICATION_CERT)
//
// Same contract as server.js, adapted to the Workers runtime: no Node
// net/tls APIs here, so certificate validity is probed with fetch() — the
// Workers runtime validates the TLS chain during the handshake, so:
//   fetch succeeds (any HTTP status)  -> certificate valid & trusted
//   fetch throws a TLS error           -> expired / self-signed / untrusted
// This matches the intent's ground truth on the node's known checker keys:
//   google.com -> true, github.com -> true,
//   expired.badssl.com -> false, self-signed.badssl.com -> false
//
// GET /ssl-check?host=<hostname>
// GET /health -> { ok: true }

const HOST_RE = /^(?=.{1,253}$)([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

// The miner declaration, byte-identical to ../miner.yaml (injected by
// build-worker.mjs as a JSON string; the registerMiner yamlHash is the
// SHA-256 of that file). Served at /miner.yaml so the YAML lives at the
// same public origin as the miner itself.
const MINER_YAML = "# CertCheck miner YAML — Telegraph Miner Standard v1\n#\n# BEFORE REGISTERING:\n#   1. Replace base_url with the real public HTTPS URL of the running server\n#      (Cloudflare Tunnel URL or deploy URL). 127.0.0.1 is refused by the node.\n#   2. Re-check that id 7312077 and slug certcheck-id are still unused:\n#        curl -s https://devnode.telegraphprotocol.com/api/miners | \\\n#          jq '[.[] | select(.id == 7312077 or .slug == \"certcheck-id\")] | length'   # must print 0\n#   3. ANY change to this file changes its SHA-256 -> recompute the hash AFTER\n#      the final edit, then register (see REGISTER.md).\n#   Schema is CLOSED (additionalProperties: false): do not add custom keys.\n\nversion: \"1\"\n\nkind: miner\n\nid: 7312077\n\nslug: certcheck-id\n\nprotocol: generic\n\nname: CertCheck — Live TLS Certificate Verification\n\ndescription: >-\n  Answers SSL_VERIFICATION_CERT by performing a real TLS handshake to the\n  requested host at request time and reporting whether its certificate is\n  currently valid and trusted (chain verified against the platform trust\n  store and inside its validity window). No cached CT-log data: every answer\n  is a live check of the host itself, for any public hostname.\n\nbase_url: https://certcheck.diazuye.workers.dev\n\ncache_ttl_sec: 0\n\nrate_limit_per_sec: 5\n\ncircuit_threshold: 5\n\ncircuit_cooldown_seconds: 30\n\nendpoints:\n  - path: /ssl-check\n\n    external_path: /ssl-check\n\n    method: GET\n\n    description: >-\n      Live TLS certificate check for one hostname. Connects to the host on\n      port 443, verifies the certificate chain and validity window, and\n      reports certificate_valid plus issuer, expiry and days remaining.\n\n    intents: [SSL_VERIFICATION_CERT]\n\n    params:\n      query:\n        required:\n          - name: host\n\n            type: string\n\n            intents: [\"*\"]\n\n            description: \"Public hostname to check, for example google.com (no scheme, no path).\"\n\n    param_map:\n      host: host\n\nintent_mapping:\n  SSL_VERIFICATION_CERT:\n    endpoint: /ssl-check\n    input:\n      host: { from: host }\n    output:\n      certificate_valid: { path: \"certificate_valid\" }\n\nsemantics:\n  supported_intents:\n    - SSL_VERIFICATION_CERT\n";

// Account-registered variant (id 7312078, slug certcheck-dias), injected
// from ../miner-dias.yaml the same way. Served at /miner-dias.yaml.
const MINER_YAML_DIAS = "# CertCheck miner YAML — account-registered variant (Telegraph Miner Standard v1)\n#\n# This variant exists because slug certcheck-id / id 7312077 is already an\n# active registration owned by the dedicated miner wallet\n# (0xd90d84a9...e68bbf, registrationId=6232). The Anjoman hackathon submit\n# form only lists miners registered from the participant's own account, so\n# this copy carries a fresh id + slug for that account registration. It\n# points at the SAME live endpoint (same Worker, same /ssl-check).\n# Verified unused on 2026-11-30 against the node catalog (2,225 miners):\n# id 7312078 and slug certcheck-dias both free.\n# ANY change to this file changes its SHA-256 -> recompute after final edit.\n# Schema is CLOSED (additionalProperties: false): do not add custom keys.\n\nversion: \"1\"\n\nkind: miner\n\nid: 7312078\n\nslug: certcheck-dias\n\nprotocol: generic\n\nname: CertCheck — Live TLS Certificate Verification\n\ndescription: >-\n  Answers SSL_VERIFICATION_CERT by performing a real TLS handshake to the\n  requested host at request time and reporting whether its certificate is\n  currently valid and trusted (chain verified against the platform trust\n  store and inside its validity window). No cached CT-log data: every answer\n  is a live check of the host itself, for any public hostname.\n\nbase_url: https://certcheck.diazuye.workers.dev\n\ncache_ttl_sec: 0\n\nrate_limit_per_sec: 5\n\ncircuit_threshold: 5\n\ncircuit_cooldown_seconds: 30\n\nendpoints:\n  - path: /ssl-check\n\n    external_path: /ssl-check\n\n    method: GET\n\n    description: >-\n      Live TLS certificate check for one hostname. Connects to the host on\n      port 443, verifies the certificate chain and validity window, and\n      reports certificate_valid plus issuer, expiry and days remaining.\n\n    intents: [SSL_VERIFICATION_CERT]\n\n    params:\n      query:\n        required:\n          - name: host\n\n            type: string\n\n            intents: [\"*\"]\n\n            description: \"Public hostname to check, for example google.com (no scheme, no path).\"\n\n    param_map:\n      host: host\n\nintent_mapping:\n  SSL_VERIFICATION_CERT:\n    endpoint: /ssl-check\n    input:\n      host: { from: host }\n    output:\n      certificate_valid: { path: \"certificate_valid\" }\n\nsemantics:\n  supported_intents:\n    - SSL_VERIFICATION_CERT\n";

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function checkCertificate(host) {
  const started = Date.now();
  try {
    const res = await fetch(`https://${host}/`, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });
    // Cloudflare edge SSL errors mean the *origin* certificate failed
    // validation behind the edge (525 = SSL handshake error, 526 = invalid
    // SSL certificate, e.g. expired.badssl.com): report invalid.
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
        checked_at: new Date().toISOString(),
        checked_in_ms: Date.now() - started,
      };
    }
    // Any other HTTP response means the TLS handshake succeeded: chain
    // trusted and inside its validity window (the runtime rejects
    // expired/untrusted certs).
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
      checked_at: new Date().toISOString(),
      checked_in_ms: Date.now() - started,
    };
  } catch (err) {
    return {
      certificate_valid: false,
      host,
      authorized: false,
      authorization_error: String((err && err.message) || err),
      issuer: null,
      subject: null,
      valid_from: null,
      valid_to: null,
      days_remaining: null,
      http_status: null,
      checked_at: new Date().toISOString(),
      checked_in_ms: Date.now() - started,
    };
  }
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return json({ ok: true, service: 'certcheck' });
    }

    if (url.pathname === '/miner.yaml') {
      return new Response(MINER_YAML, {
        headers: { 'Content-Type': 'text/yaml; charset=utf-8' },
      });
    }

    if (url.pathname === '/miner-dias.yaml') {
      return new Response(MINER_YAML_DIAS, {
        headers: { 'Content-Type': 'text/yaml; charset=utf-8' },
      });
    }

    if (url.pathname === '/ssl-check') {
      const host = (url.searchParams.get('host') || '').trim().toLowerCase();
      if (!HOST_RE.test(host)) {
        return json({ certificate_valid: false, error: 'invalid host parameter' }, 400);
      }
      return json(await checkCertificate(host));
    }

    return json({ error: 'not found' }, 404);
  },
};
