# Telegraph Hackathon Season II — Rencana (Versi Ringan)

Riset & rencana disusun 26 Nov 2026. Deadline submission: **1 Des 2026 23:59 UTC = 2 Des 06:59 WIB** (pagi yang sama dengan deadline QoreChain).

## Rekomendasi dalam satu kalimat

Ikut **Track Miners/Providers saja**, dengan SATU miner kecil bernama **CertCheck** yang menyajikan intent deterministik `SSL_VERIFICATION_CERT` lewat pemeriksaan sertifikat TLS sungguhan (handshake langsung, bukan wrapper API pihak ketiga) — ini entry paling ringan yang tetap "real & distinct", bisa dibangun agent dalam ±1 hari kerja efektif, dan tidak butuh modal mainnet sama sekali (semua di testnet Sepolia, test USDC bisa di-mint gratis).

Track Apps & Agents dan Evaluators **tidak direkomendasikan** untuk sisa waktu ini (alasan di §4).

---

## 1. Fakta terverifikasi (dari sumber resmi, dibaca 26 Nov 2026)

### 1.1 Kompetisi & jadwal
- Pool kompetisi utama $7.000: Apps & Agents $3.000, Miners/Providers $2.000, Evaluators $2.000. $3.000 sisanya untuk challenge Desember terpisah. Di luar pool: "verified delivery rewards" + "excellence rewards".
- Submission final lewat situs H2 resmi (hackathon.telegraphprotocol.com) sebelum **1 Des 2026 23:59 UTC**. Penjurian 2–8 Des; hasil provisional dari 9 Des + jendela banding 72 jam.
- Solo boleh; multi-track boleh asal kontribusi berbeda; kode boleh disiapkan/didaur ulang dengan pengungkapan; bukti aktivitas H2 harus dari periode event.
- Sumber: halaman rules resmi (hackathon.telegraphprotocol.com/rules), dibaca penuh.

### 1.2 Syarat submission (dari rules page)
Isi form submission:
- Detail proyek: tim/kontak, track, nama proyek, misi/Intent terpilih, link untuk reviewer, **username GitHub yang sudah men-star repo `github.com/telegraphprotocol/bounties`** (star WAJIB untuk semua track).
- Video demo 2–5 menit.
- Panduan cara menjalankan: prasyarat, contoh request, hasil yang diharapkan, jaringan aktual, batas biaya.
- Evidence: receipt/transaksi, contoh request, accounting, endpoint, hasil test.
- Ringkasan publik singkat + izin showcase.
- Khusus Apps & Agents: tambahan ringkasan komersial 5 pertanyaan + pembelian intelijen yang benar-benar jalan lewat Telegraph (data mock/simulasi = diskualifikasi — dikonfirmasi juga dari repo peserta Season I).

Skor 100 (rubrik Apps & Agents; track lain punya rubrik sendiri di halaman yang sama): Technical quality & mainnet readiness 35 (**minimum 24/35**), Commercial viability 25, Adoption independen 10, Integrasi Telegraph 5, Reproducibility/bukti 5, Organic growth/education/activation 20. Menang butuh **≥70/100 + minimum teknis track**.

Delivery awards: juri memilih 8 grup entrant independen dengan prioritas berurutan: (1) cakupan misi selesai terbanyak, (2) app berbeda terbanyak, (3) misi yang hanya dilayani satu grup, (4) kapabilitas shared mission-critical, (5) kualitas app, (6) kebenaran teknis.

### 1.3 Payout
- Payout dilakukan setelah hasil final + masa banding selesai DAN cek country eligibility / identity / tax tuntas, mengikuti "official prize-payment terms".
- **Daftar negara eligible TIDAK ditemukan di sumber publik yang bisa diakses — eligibility Indonesia BELUM terverifikasi eksplisit.** Ini dicatat sebagai ketidakpastian nyata, bukan diasumsikan aman.

### 1.4 Protokol: jaringan, kontrak, token (dari docs resmi anjoman.ai/docs)
- Node testnet: `https://devnode.telegraphprotocol.com` (engine + daemon). WebSocket: `wss://devnode.telegraphprotocol.com/engine/ws`.
- Registrasi miner di kontrak Diamond **Ethereum Sepolia: `0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b`**. ⚠️ Alamat lama `0x3624EB012B5E998BB57B6bE6C9Cfc9c4bc5eb99b` SUDAH PENSIUN sejak 17 Nov 2026 — registrasi ke alamat lama tidak akan pernah terlihat node.
- Test USDC (untuk bond/escrow): `0xcc194e1a843B658526D0D5C431f670028582Ae17`. **Siapa pun boleh mint sendiri** (`mint(address,uint256)`) — bond tidak tergantung faucet USDC. Faucet Anjoman juga ada (perlu sign-in).
- Sepolia ETH untuk gas tetap perlu dari faucet publik (kebanyakan minta sign-in/captcha/punya ETH mainnet — titik friksi klasik, lihat risiko).
- RPC publik Sepolia: `https://ethereum-sepolia-rpc.publicnode.com`.
- Split pendapatan: 40% miner / 40% evaluator / 20% validator. Epoch 3 jam. Harga dasar ask $0,01 per miner yang jawabannya dipakai.

### 1.5 Menjadi Miner (dari docs "Miner Registration" + "YAML Configuration", dibaca penuh)
- **Permissionless, tanpa approval tim.** Alur: (1) tulis file YAML yang mendeskripsikan API-mu (format deklaratif — node yang memanggil API-mu, bukan sebaliknya); (2) host YAML di URL publik stabil (IPFS/HTTPS); (3) hitung SHA-256; (4) approve test USDC; (5) panggil `registerMiner(yamlUrl, yamlHash, feeAddress, minPriceUsdc, supportedIntents[])` via `cast` (Foundry) ATAU lewat web UI `anjoman.ai/dashboard/earn` (paste YAML → sandbox-test endpoint → pin + register).
- Bond: **1 test USDC untuk intent pertama + 0,10/intent sampai 9 intent, lalu 0,07** — refundable, delay withdraw 2 hari. Karena test USDC bisa di-mint bebas, bond praktis gratis.
- `minPriceUsdc` minimum 10000 (= $0,01).
- Aktivasi ±10–15 menit setelah registrasi. Verifikasi: `GET https://devnode.telegraphprotocol.com/api/miners` dan status per registrasi `GET /api/miners/{registrationId}` (status: active/pending/unreachable/rejected/superseded/deregistered; yang rejected diperbaiki via `updateMiner`, bukan daftar ulang).
- Nama intent harus KANONIS persis (case-sensitive); prefix keluarga (mis. `FX_NOW`, `WEATHER_CHECK`) DITOLAK ("a prefix is not an intent").
- YAML adalah skema tertutup (`additionalProperties: false`) — field di luar referensi = registrasi ditolak. Enam field wajib: `version`, `kind`, `id`, `slug`, `name`, `base_url`. `id` numerik dan `slug` kebab-case harus belum dipakai (cek via `GET /api/miners`).
- `base_url` harus bisa dijangkau node dari internet publik (127.0.0.1 ditolak).
- Node melakukan spot check berkala (±1/intent/jam) ke miner; miner baru dapat "grace period routing share" 5%.
- Katalog live saat riset: **136 intent kanonis active**, 2.197 miner terdaftar. Intent deterministik (dinilai checker bawaan node, bukan LLM): keluarga WEATHER_CHECK, CRYPTO_PRICE, CURRENCY_EXCHANGE, FX_NOW, SSL_VERIFICATION, STOCK_PRICE, URL_SCAN, CVE_LOOKUP, MALWARE_DETECTION, THREAT_INTELLIGENCE, dll. Sisanya ±100 intent judgment (`_GENERAL`).

### 1.6 Intent pilihan: SSL_VERIFICATION_CERT (dari live node, `GET /engine/v1/intents/SSL_VERIFICATION_CERT`)
- Kelas: **deterministic**, dinilai comparator pass/fail (kode 3, toleransi 0).
- Request: satu parameter — `host` (string, wajib).
- Response: satu field ter-skor — `certificate_valid` (bool; nilai benar: true/yes/valid/trusted).
- Kunci soal checker yang diketahui publik dari skema intent: `google.com`, `github.com`, `expired.badssl.com`, `self-signed.badssl.com` — pertanyaan: "Is the TLS certificate of {key} currently valid and trusted?"
- Miner terdaftar saat ini: **24** — tetapi banyak yang cacat bentuk: beberapa hanya membungkus Cert Spotter/SSL Labs untuk SATU domain tertentu (mis. khusus google.com), dan beberapa menunjukkan error kompatibilitas request-builder ("required field host has no canonical param") alias tidak bisa menjawab host arbitrer dengan benar. Miner yang melakukan handshake TLS sungguhan ke host apa pun adalah pembeda yang nyata.
- Perbandingan keramaian intent deterministik lain: WEATHER_CHECK_TEMPERATURE 35 miner, STOCK_PRICE_US_EQUITY 28, FX_NOW_EUR 20, FX_NOW_SEK 20. Tidak ada intent yang sepi — semua sudah dilayani belasan miner. Jadi keunggulan bukan di memilih intent kosong, melainkan di kebenaran + kerapian integrasi.

### 1.7 Konsumsi intelijen / Apps & Agents (dari docs "Start Here")
- Cara beli: `POST /engine/v1/ask` (routed) atau `POST /engine/v1/ask/{minerId}` (miner spesifik). Tanpa pembayaran → respons `402 Payment Required` berisi opsi bayar `exact` (x402) dan `escrow`.
- Harga $0,01 per miner terpakai; `max_budget_usdc` default contoh testnet $0,26/ask.
- Jalur tanpa wallet: akun **Anjoman** + deposit dari website + **API key** (Anjoman yang memilih miner dan membayar). Ada juga MCP resmi `@telegraphprotocol/telegraph-protocol-mcp` dan skill Anjoman (`npx skills add telegraphprotocol/telegraph-mcp --skill anjoman`, env `ANJOMAN_API_KEY`).
- Receipt bisa diverifikasi: `GET /engine/v1/signal/{hash}`.

### 1.8 ⚠️ RISIKO KRITIS: settlement x402 sebagian rusak
- Issue resmi `github.com/telegraphprotocol/bounties/issues/214` (dibaca penuh): sejak **17 Nov 2026 23:54 UTC**, SEMUA ask berbayar x402 lewat rail **Base Sepolia** kembali 402 "settlement failed" (timeout facilitator `facilitator.x402.rs/settle`). Berfungsi normal 13–16 Nov. Reporter (peserta Season II, app Paysheet) menyatakan rail **Ethereum Sepolia dan skema escrow BELUM diuji** olehnya.
- Halaman issue yang ter-fetch tidak menampilkan komentar resolusi/status perbaikan — **status perbaikan per 26 Nov BELUM terkonfirmasi**.
- Bukti pendukung: repo peserta Season I (Truvian) mencatat hal yang sama dan sejak 19 Nov menjadikan **Anjoman API key sebagai jalur pembayaran default** karena x402 gagal sejak 17 Nov.
- Implikasi: untuk bukti "pembelian nyata" (dibutuhkan sebagai evidence miner maupun syarat Apps), gunakan jalur **escrow / Ethereum Sepolia / Anjoman API key**, JANGAN mengandalkan x402 Base Sepolia. Wajib uji 1 ask berbayar segera setelah registrasi miner, jauh sebelum deadline.

### 1.9 Misi & koordinasi GitHub
- 15 misi komersial untuk Apps & Agents; Misi 09 = Personal Agent (issue `bounties#197`). Alur koordinasi GitHub: komentar `/claim` (non-eksklusif), `/progress` tiap 72 jam, `/submit <links>` — tetapi **entry final tetap wajib lewat form resmi H2**. Issue misi adalah koordinasi, BUKAN bounty berdana terpisah.
- Contoh Season I: Morse (bot Telegram) dan Truvian Shield — keduanya menekankan: app wajib mengonsumsi miner live asli.

## 2. Yang BELUM terverifikasi (jangan diklaim pasti)

1. **Eligibility Indonesia untuk payout** — tidak ada daftar negara di sumber publik yang bisa di-fetch; syarat pembayaran hanya dirujuk ke "official prize-payment terms".
2. **Mekanisme persis registrasi akun di situs H2** (email/GitHub/wallet?) — halaman registrasi belum dibuka langsung; didokumentasikan sebagai checklist umum.
3. **Status form submission H2 per 26 Nov** — rules menyebut submission lewat situs H2; catatan lama (15 Nov) menyebut form "opens later". Perlu dicek Dias/agent saat membuka situsnya.
4. **Status perbaikan issue #214** — tidak ada konfirmasi resolusi yang terbaca.
5. **Rubrik skor khusus track Miners** — rules page menampilkan rubrik Apps & Agents secara penuh; rubrik Miners ada di halaman yang sama menurut issue misi, tapi teks persisnya belum terbaca. Syarat entry Provider dari issue #197: registration ID, test cases, measured results, paid request evidence.
6. Bobot/prioritas delivery rewards terhadap pool Miners $2.000 — mekanisme kualitatifnya jelas (cakupan misi/kapabilitas), angka pastinya tidak dipublikasikan.

## 3. Konsep entry: CertCheck (Track Miners/Providers)

**Apa:** Satu miner Telegraph bernama **CertCheck** (slug `certcheck-id`, id `7312077` — keduanya terverifikasi bebas per 26 Nov 13:40 WIB dari `GET /api/miners`, wajib cek ulang saat registrasi) yang menyajikan `SSL_VERIFICATION_CERT`.

**Cara kerja:**
- Server Node.js kecil (tanpa dependensi, built-in `node:tls`) menerima `GET /ssl-check?host=<hostname>`.
- Server melakukan handshake TLS sungguhan ke host:443, lalu menjawab `certificate_valid: true` HANYA jika (a) rantai sertifikat terpercaya (`authorized === true`), dan (b) waktu sekarang di dalam masa berlaku sertifikat. Plus field pendukung: issuer, subject, valid_from, valid_to, days_remaining, authorized, error (jika ada).
- Hasil pada 4 kunci checker: google.com → true, github.com → true, expired.badssl.com → false (expired), self-signed.badssl.com → false (untrusted). Akurasi yang diharapkan 100% pada checker deterministik.
- YAML miner mendeklarasikan endpoint + `intent_mapping` (mapping kode: `host` masuk, `certificate_valid` keluar) supaya node membaca jawaban secara persis, bukan menebak via model. Respons mentah juga sengaja dibuat berbentuk persis skema intent agar tetap terbaca benar bila intent_mapping diabaikan node.
- Server di-host publik. **Temuan terverifikasi saat scaffold (26 Nov): egress VM ini bermasalah untuk TLS mentah** — koneksi :443 langsung diintersep proxy (error "wrong version number"); lewat tunnel CONNECT proxy, handshake tetap end-to-end dan boolean `certificate_valid` BENAR untuk keempat kunci checker (google/github true; expired → CERT_HAS_EXPIRED; self-signed → DEPTH_ZERO_SELF_SIGNED_CERT), TETAPI untuk host populer (google.com, github.com) proxy menyisipkan sertifikat MITM-nya sendiri (issuer "Hatch", masa berlaku 1975–4096) sehingga field metadata (issuer/expiry) tidak asli, dan sebagian host lambat (expired.badssl.com 15–20 detik, kadang timeout — boolean tetap false dengan alasan timeout). Server scaffold sudah sadar-proxy (pakai CONNECT bila env proxy ada, langsung bila tidak). **Keputusan hosting: UTAMA = container PaaS gratis dengan egress langsung (Render/Fly/Koyeb) — di sana tidak ada proxy, sertifikat asli, cepat. FALLBACK = VM + Cloudflare Tunnel (boolean tetap akurat, metadata & latensi dikorbankan).**

**Kenapa ini "distinct":** mayoritas dari 24 miner incumbent adalah wrapper per-domain (Cert Spotter/SSL Labs cache) yang bahkan tidak bisa menerima parameter `host` arbitrer; CertCheck memeriksa sertifikat secara live untuk host apa pun, dengan bukti handshake, bukan data cache CT log.

**Evidence yang dikumpulkan untuk submission:**
- Registration ID + status `active` dari node.
- Hasil spot check node (terlihat di status/riwayat miner).
- Bukti ask berbayar ke miner sendiri lewat jalur escrow/API key (receipt + signal hash yang bisa diverifikasi publik).
- Test lokal 4 host badssl/google/github (script `test-local.sh` di scaffold).
- Repo GitHub publik berisi server, YAML, README cara menjalankan.

**Yang TIDAK dikerjakan (sengaja, demi realistis):** tidak ada app konsumen, tidak ada evaluator, tidak ada intent kedua. Satu intent, dikerjakan benar.

## 4. Penilaian beban integrasi — JUJUR

Sisa waktu efektif: ±4 hari kerja agent yang TERBAGI dengan QoreMeter (build mulai 28 Nov), Concordium (27–28 Nov), Kiroween (mulai 27 Nov), dan deadline QoreChain jatuh di pagi yang sama (2 Des 06:59 WIB).

| Track | Beban nyata | Putusan |
|---|---|---|
| **Miners (CertCheck)** | Server ±80 baris Node tanpa dependensi (1–2 jam), YAML + validasi (1 jam), registrasi on-chain testnet (30 mnt + friksi faucet ETH Sepolia), hosting publik via tunnel (30 mnt), evidence ask berbayar (1 jam, tergantung jalur bayar yang sehat), video + form (1 jam). Total ±5–6 jam kerja agent, bisa disisipkan di sela antrean build lain. | ✅ **AMBIL — satu-satunya yang realistis.** |
| Apps & Agents | Butuh app utuh + pembelian intelijen live yang benar-benar jalan + ringkasan komersial; jalur pembayaran utamanya (x402 Base Sepolia) sedang rusak (#214) sehingga harus bertumpu pada escrow/API key yang belum teruji di tangan kita; rubrik menuntut commercial viability 25 + adoption 10 yang tidak terbangun dalam 4 hari terbagi. | ❌ Lewati untuk Season II ini. |
| Evaluators | Butuh membangun adapter/metode pengukuran + memahami pipeline evaluasi WASM — dokumentasi paling tipis dan kurva belajar paling curam. | ❌ Lewati. |

Catatan kejujuran peluang: dengan 2.197 miner terdaftar dan semua intent deterministik sudah dilayani 20–35 miner, peluang memenangi pool Miners $2.000 itu **kecil** — nilai realistis dari entry ini adalah (a) partisipasi sah dengan bukti kerja nyata, (b) peluang di delivery/excellence rewards bila juri menghargai kebenaran teknis + cakupan, (c) portofolio. Jangan mengharapkan hadiah sebagai rencana utama. Biaya ikut: nol rupiah (semua testnet; test USDC mint gratis; satu-satunya "biaya" adalah waktu agent + ±2 menit persetujuan Dias di beberapa titik).

Partisipasi minimum yang masih sah bila semua jalur teknis gagal: registrasi miner tetap dilakukan + form submission diisi dengan evidence apa adanya (registration ID + test lokal) — tetap entry sah meski lemah. Bila registrasi on-chain pun gagal total (faucet ETH mati semua), fallback terakhir adalah submission Miners dengan YAML + repo + hasil test lokal dan penjelasan transparan — lemah, tapi tidak melanggar aturan apa pun.

## 5. Rencana tanggal (mundur dari deadline 1 Des 23:59 UTC)

- **Kamis 27 Nov:** Agent menyiapkan wallet throwaway Sepolia (agent yang membuat — wallet testnet baru, bukan wallet Dias), berburu Sepolia ETH dari faucet (jalur ini paling rawan macet, mulai paling awal), mint test USDC. Dias: registrasi akun situs H2 + star repo bounties (checklist §6, ±5 menit dari HP).
- **Jumat 28 Nov (di sela QoreMeter):** Agent menyelesaikan server CertCheck + test lokal 4 host (SUDAH teruji saat scaffold — lihat §3); deploy ke PaaS gratis (egress langsung) atau fallback tunnel VM; host YAML (GitHub raw/IPFS via dashboard); validasi YAML di dashboard Earn (sandbox test).
- **Sabtu 29 Nov:** Registrasi miner via cast; tunggu aktivasi ±15 menit; verifikasi status `active` di node; jalankan ask berbayar uji via escrow/API key ke miner sendiri → simpan receipt + signal hash. Nyalakan tunnel publik permanen sampai deadline lewat.
- **Minggu 30 Nov:** Kumpulkan evidence (screenshot status, receipt, hasil spot check bila sudah ada); agent membuat repo GitHub publik + README; naskah + rekam video demo 2–5 menit (agent menyiapkan semua bahan; bila perlu rekaman suara/layar dari Dias, naskahnya dibuat sangat singkat).
- **Senin 1 Des:** Dias mengisi form submission H2 dengan bahan yang sudah disiapkan agent (copy-paste), **target terkirim sebelum 18:00 WIB** — jangan menunggu malam, karena 2 Des 06:59 WIB juga pagi deadline QoreChain.
- **Selasa 2 Des 06:59 WIB:** DEADLINE KERAS. Tidak ada pekerjaan tersisa di hari ini.

## 6. Checklist manual Dias (singkat, dari HP)

1. ☐ Buka hackathon.telegraphprotocol.com → daftar/join Season II (akun sesuai yang diminta situs; laporkan ke jon bila diminta wallet/KYC di luar dugaan).
2. ☐ Buka github.com/telegraphprotocol/bounties → klik **Star** (login GitHub `dftaufiq`). Ini WAJIB untuk submission.
3. ☐ (Hanya bila jon minta) Setujui/login Anjoman (anjoman.ai) bila jalur API key dipakai untuk ask berbayar bukti.
4. ☐ (Hanya bila jon minta) Setujui koneksi GitHub OAuth ke PaaS gratis (Render/Fly) untuk deploy server CertCheck — 1 ketuk persetujuan, tanpa biaya.
5. ☐ 1 Des: buka form submission H2, tempel bahan dari jon, klik submit sebelum 18:00 WIB.
6. ☐ TIDAK ADA langkah wallet utama/uang asli — semua wallet testnet dibuat & dipegang jon. Jangan pernah ada seed phrase yang perlu Dias simpan untuk proyek ini.

## 7. Risiko terbesar (urut)

1. **Faucet Sepolia ETH** — hampir semua faucet publik minta sign-in/captcha/saldo mainnet; ini satu-satunya input yang tidak bisa di-mint sendiri. Mitigasi: mulai 27 Nov, coba banyak faucet; PoW faucet sebagai cadangan.
2. **Jalur pembayaran bukti (escrow/API key) belum teruji di tangan kita**, dan x402 Base Sepolia resmi rusak (#214). Mitigasi: uji ask berbayar 29 Nov, bukan di hari deadline; bila semua jalur bayar gagal, submission tetap jalan dengan evidence registrasi + spot check.
3. **Tabrakan deadline QoreChain** di pagi yang sama — mitigasi: Telegraph dikirim 1 Des sore, bukan 2 Des pagi.
4. **Eligibility payout Indonesia belum terverifikasi** — bila ternyata Indonesia tidak eligible, hadiah tidak bisa dicairkan meski menang. Ini risiko yang diterima sadar; biaya ikut nol sehingga rugi maksimal = waktu.
5. **Uptime & kualitas hosting miner** — node spot-check berkala; server mati = status unreachable. Khusus fallback VM: egress proxy membuat sebagian host lambat (15–20 dtk) dan metadata sertifikat host populer adalah sertifikat proxy, bukan asli (boolean tetap benar — terverifikasi). Mitigasi: hosting utama di PaaS egress langsung; tunnel VM hanya cadangan; cek status berkala sampai 2 Des.
6. **Form submission H2 belum terkonfirmasi sudah dibuka** — cek pertama kali saat Dias registrasi 27 Nov; bila belum dibuka, pantau harian.

## 8. Sumber

- hackathon.telegraphprotocol.com/rules (dibaca penuh, 26 Nov 2026)
- anjoman.ai/docs — Miner Registration; YAML Configuration; Addresses & Parameters; Intents; Start Here (Consume Intelligence)
- Node live: `GET devnode.telegraphprotocol.com/engine/v1/intents`, `GET /engine/v1/intents/SSL_VERIFICATION_CERT`, `GET /api/miners` (26 Nov 2026 ±13:40 WIB)
- github.com/telegraphprotocol/bounties — issue Misi 09 (#197), issue x402 (#214)
- Repo peserta Season I (Truvian) — catatan x402 & jalur API key
