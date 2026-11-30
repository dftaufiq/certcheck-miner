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
const MINER_YAML = __MINER_YAML__;

// Account-registered variant (id 7312078, slug certcheck-dias), injected
// from ../miner-dias.yaml the same way. Served at /miner-dias.yaml.
const MINER_YAML_DIAS = __MINER_YAML_DIAS__;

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
