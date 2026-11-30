# Telegraph Hackathon Season II — Paket Submit CertCheck (siap tempel)

Disusun 30 Nov 2026 dari `status-eksekusi.md` §8–§9 + `evidence/*.json` (terverifikasi).
Form H2 diisi Dias **1 Des 2026 sebelum 18:00 WIB** (deadline keras 2 Des 06:59 WIB).

## Nilai siap tempel

- **Project Name:** CertCheck
- **Project Description (2–3 kalimat):** Miner for the SSL_VERIFICATION_CERT intent that
  answers by performing a real live TLS handshake to the requested host at request
  time — no cached CT-log or scanner data. It reports whether the certificate is
  currently valid and trusted, for any public hostname.
- **Intent:** SSL_VERIFICATION_CERT
- **Miner ID:** 7312077
- **Slug:** certcheck-id
- **Base URL (live):** https://certcheck.diazuye.workers.dev
- **miner.yaml:** https://certcheck.diazuye.workers.dev/miner.yaml
- **SHA-256 miner.yaml:** cfd1d652b6c24b9b78a476e64c703fd44a3a8b7ec9f1ff019c1ec1028e4e3907
- **Activation status:** active (sejak 29 Nov ~19:40 WIB)
- **Min price:** 10000 (= $0,01 per ask)
- **Tech Stack:** Node.js (built-ins only, no dependencies), Cloudflare Worker, Sepolia testnet
- **GitHub Repo:** ISI SETELAH repo publik dibuat (form mengizinkan update belakangan)
- **Star repo wajib:** telegraphprotocol/bounties — SUDAH (26 Nov, terkonfirmasi)

## Bukti on-chain + paid ask (lampirkan / cantumkan link)

- **registerMiner tx:** 0x7a3a4e74470e34f43048215df297a0bfc8eaf522696385ff90edb644341dcedd
  (block 12236748, Diamond 0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b, bond 1 USDC)
- **Approve (bond) tx:** 0xeefc59bbb23abde1e031ef57ef0fff4ab9118455e342ed11b93daf0e9a448137
- **Escrow approve tx:** 0x066e70853c65226be5416e67a73178d0eedbfa9890776137d291f75a2eca9ffc
- **Escrow deposit (1 USDC) tx:** 0x7efb8fe09cff4f88d9aec29e991d6678c2ad1fa238c38d20708c0c51122c887f
- **Paid ask #1 — google.com:** HTTP 200, certificate_valid TRUE, cost $0,01,
  signal_hash 0xcc34890301fb398ecc2aefdd1407c70761fcfc1009ca55fe71f969989813ba64
  (terverifikasi via GET /engine/v1/signal/<hash>, status success)
- **Paid ask #2 — expired.badssl.com:** HTTP 200, certificate_valid FALSE, cost $0,01,
  signal_hash 0xdf22329ff16759a9ec0270934d3b0f4630ffe1508cd3aca69f65f85d1d8316e2
- **File evidence:** `evidence/ask-test-google.com.json`,
  `evidence/ask-test-expired.badssl.com.json`

## Yang masih tersisa (sisi jon, 30 Nov)

1. Repo GitHub publik `dftaufiq/certcheck-miner` (isi: `certcheck-miner/` + README +
   evidence) — dicek 30 Nov 07:xx WIB via `gh`, gagal jaringan (stream error),
   status repo BELUM terverifikasi; buat/push lalu isi ke form.
2. Bahan video demo 2–5 menit.
3. JANGAN tekan Deploy di editor web Cloudflare Worker `certcheck` (isi editor HP
   yang berantakan akan menimpa kode bagus hasil upload API 29 Nov).

## Checklist Dias (1 Des)

- [ ] Buka form H2, tempel nilai di atas
- [ ] Isi GitHub Repo setelah jon memberi link repo publik
- [ ] Submit sebelum 18:00 WIB
