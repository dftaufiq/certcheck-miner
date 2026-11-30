# CertCheck — Telegraph Miner for `SSL_VERIFICATION_CERT`

Miner for the Telegraph Protocol intent `SSL_VERIFICATION_CERT` that answers
by performing a **real, live TLS handshake** to the requested host at request
time — no cached CT-log or scanner data. It reports whether the certificate is
currently valid and trusted, for any public hostname.

Built for **Telegraph Hackathon Season II — Miners/Providers track**.

## Live deployment (29 Nov 2026)

- **Miner ID:** 7312077, slug `certcheck-id`, status **active**
- **Base URL:** https://certcheck.diazuye.workers.dev
- **miner.yaml:** https://certcheck.diazuye.workers.dev/miner.yaml
  (SHA-256 `cfd1d652b6c24b9b78a476e64c703fd44a3a8b7ec9f1ff019c1ec1028e4e3907`)
- **Min price:** 10000 (= $0.01 per ask)
- **Paid asks (escrow, verified):** google.com → `certificate_valid: true`
  (signal `0xcc3489…ba64`); expired.badssl.com → `certificate_valid: false`
  (signal `0xdf2232…1d8316e2`). Receipts in `evidence/`.
- **registerMiner tx:** `0x7a3a4e74470e34f43048215df297a0bfc8eaf522696385ff90edb644341dcedd`
  (block 12236748, Sepolia)

## Contents

- `certcheck-miner/` — the miner: worker source, `miner.yaml`, server,
  registration guide (`REGISTER.md`)
- `evidence/` — paid-ask receipts (google.com valid, expired.badssl.com invalid)
- `rencana.md` — research & plan (Bahasa Indonesia)
- `SUBMISSION.md` — submission package: values to paste into the H2 form
