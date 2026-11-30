# CertCheck — a Telegraph miner for SSL_VERIFICATION_CERT

CertCheck is a tiny, zero-dependency Node.js service that serves the
Telegraph Protocol intent `SSL_VERIFICATION_CERT` by performing a **real,
live TLS handshake** to the requested host and reporting whether its
certificate is currently valid and trusted.

Most existing miners for this intent wrap certificate-transparency or
scanner-cache APIs — several are registered for a single fixed domain and
cannot answer for an arbitrary host. CertCheck checks the host itself, at
request time, for any public hostname.

Built for **Telegraph Hackathon Season II — Miners/Providers track**.
Full research & plan (Bahasa Indonesia): `../rencana.md`.

## Live deployment (29 Nov 2026)

- **Miner ID:** 7312077, slug `certcheck-id`, status **active**
- **Base URL:** https://certcheck.diazuye.workers.dev
- **miner.yaml SHA-256:** `cfd1d652b6c24b9b78a476e64c703fd44a3a8b7ec9f1ff019c1ec1028e4e3907`
- **Paid asks (escrow, $0.01 each):** google.com → `certificate_valid: true`
  (signal `0xcc3489…ba64`); expired.badssl.com → `certificate_valid: false`
  (signal `0xdf2232…1d8316e2`). Receipts in `../evidence/`.
- **registerMiner tx:** `0x7a3a4e74470e34f43048215df297a0bfc8eaf522696385ff90edb644341dcedd`
  (block 12236748, Sepolia Diamond `0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b`).

## How it answers

`GET /ssl-check?host=google.com`

```json
{
  "certificate_valid": true,
  "host": "google.com",
  "authorized": true,
  "authorization_error": null,
  "issuer": "Google Trust Services",
  "subject": "google.com",
  "valid_from": "2026-…Z",
  "valid_to": "2026-…Z",
  "days_remaining": 41,
  "checked_at": "2026-…Z"
}
```

`certificate_valid` is `true` only when the chain verifies against the
platform trust store (`authorized`) **and** the current time is inside the
certificate's validity window. Ground truth on the node's checker keys:
google.com → true, github.com → true, expired.badssl.com → false,
self-signed.badssl.com → false.

## Run it

```bash
node server.js            # listens on $PORT (default 8787), no npm install needed
bash test-local.sh        # checks the four known checker hosts
```

The node must reach the service at a public HTTPS URL (a tunnel or a
deploy); `miner.yaml`'s `base_url` must point there before registering.

## Register on Telegraph (testnet)

See `REGISTER.md` — throwaway Sepolia wallet, mintable test USDC bond,
`registerMiner` on the current Diamond
`0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b`, or the web flow at
anjoman.ai/dashboard/earn.

## Files

- `server.js` — the miner service (Node built-ins only)
- `miner.yaml` — Telegraph Miner Standard declaration (closed schema;
  read its header comments before editing)
- `REGISTER.md` — step-by-step registration runbook
- `test-local.sh` — local verification against known checker keys
