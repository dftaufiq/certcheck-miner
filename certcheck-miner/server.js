// CertCheck — Telegraph miner service for intent SSL_VERIFICATION_CERT
// Zero dependencies: Node.js built-ins only (node:http, node:tls).
//
// GET /ssl-check?host=<hostname>
//   Performs a REAL TLS handshake to <hostname>:443 and answers whether the
//   certificate is currently valid AND trusted:
//     certificate_valid = (chain authorized by Node's trust store)
//                         && (now within the certificate's validity window)
//   This matches the intent's ground truth on the node's known checker keys:
//     google.com -> true, github.com -> true,
//     expired.badssl.com -> false, self-signed.badssl.com -> false
//
// GET /health -> { ok: true }

const http = require('node:http');
const net = require('node:net');
const tls = require('node:tls');

const PORT = process.env.PORT || 8787;
const TIMEOUT_MS = 15000;

// Only plain public hostnames: no IP literals, no localhost, no URL parts.
const HOST_RE = /^(?=.{1,253}$)([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

// Raw outbound :443 is intercepted in some sandboxes (this VM's egress proxy
// answers plain HTTP, which breaks direct tls.connect with "wrong version
// number"). When an HTTP(S) proxy is configured we open a CONNECT tunnel
// first; the TLS handshake then still runs END-TO-END with the real host
// (the proxy only forwards bytes), so certificate validation is genuine.
// On a normal host/deploy without a proxy env, we connect directly.
function openTcp(host, port) {
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.ALL_PROXY || process.env.all_proxy;
  if (!proxy) return Promise.resolve(net.connect({ host, port }));

  const u = new URL(proxy);
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: u.hostname,
      port: u.port || 3128,
      method: 'CONNECT',
      path: `${host}:${port}`,
      headers: u.username
        ? { 'Proxy-Authorization': 'Basic ' + Buffer.from(`${decodeURIComponent(u.username)}:${decodeURIComponent(u.password || '')}`).toString('base64') }
        : {},
    });
    req.once('connect', (res, socket) => {
      if (res.statusCode === 200) resolve(socket);
      else reject(new Error(`proxy CONNECT failed: ${res.statusCode}`));
    });
    req.once('error', reject);
    req.end();
  });
}

function checkCertificate(host) {
  return new Promise(async (resolve) => {
    let raw;
    try {
      raw = await openTcp(host, 443);
    } catch (err) {
      return resolve({
        certificate_valid: false,
        host,
        authorized: false,
        authorization_error: `connect failed: ${err.message}`,
        checked_at: new Date().toISOString(),
      });
    }

    const socket = tls.connect({
      socket: raw,
      servername: host, // SNI
      rejectUnauthorized: false, // we inspect the result ourselves
    });
    socket.setTimeout(TIMEOUT_MS);

    let settled = false;
    const done = (obj) => {
      if (settled) return;
      settled = true;
      try { socket.destroy(); } catch (_) {}
      resolve(obj);
    };

    socket.once('secureConnect', () => {
      const cert = socket.getPeerCertificate();
      const authorized = socket.authorized === true;
      const authError = socket.authorizationError
        ? String(socket.authorizationError.message || socket.authorizationError)
        : null;

      if (!cert || !cert.valid_from) {
        return done({
          certificate_valid: false,
          host,
          authorized: false,
          authorization_error: authError || 'no peer certificate',
          checked_at: new Date().toISOString(),
        });
      }

      const now = Date.now();
      const from = new Date(cert.valid_from).getTime();
      const to = new Date(cert.valid_to).getTime();
      const withinWindow = now >= from && now <= to;

      done({
        certificate_valid: authorized && withinWindow,
        host,
        authorized,
        authorization_error: authError,
        issuer: cert.issuer && cert.issuer.O ? cert.issuer.O : null,
        subject: cert.subject && cert.subject.CN ? cert.subject.CN : null,
        valid_from: new Date(from).toISOString(),
        valid_to: new Date(to).toISOString(),
        days_remaining: Math.floor((to - now) / 86400000),
        checked_at: new Date().toISOString(),
      });
    });

    socket.once('timeout', () =>
      done({
        certificate_valid: false,
        host,
        authorized: false,
        authorization_error: 'tls handshake timeout',
        checked_at: new Date().toISOString(),
      })
    );

    socket.once('error', (err) =>
      done({
        certificate_valid: false,
        host,
        authorized: false,
        authorization_error: String(err && err.message ? err.message : err),
        checked_at: new Date().toISOString(),
      })
    );
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, service: 'certcheck' }));
  }

  if (url.pathname === '/ssl-check') {
    const host = (url.searchParams.get('host') || '').trim().toLowerCase();
    if (!HOST_RE.test(host)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ certificate_valid: false, error: 'invalid host parameter' }));
    }
    const result = await checkCertificate(host);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(result));
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not found' }));
});

server.listen(PORT, () => {
  console.log(`certcheck listening on :${PORT}`);
});
