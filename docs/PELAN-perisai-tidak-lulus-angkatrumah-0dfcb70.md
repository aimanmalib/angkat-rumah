# PELAN — Perisai TIDAK LULUS: angkatrumah `0dfcb70-202611071828` (autopilot #1767)

## Matlamat (bahasa pemilik)
Pengimbas keselamatan (Perisai) menandakan laman pementasan game **angkatrumah.cdcd.my** TIDAK LULUS. Puncanya bukan kod game:
pelayan web kecil (nginx) yang melayan game itu memakai imej `nginx:1.27-alpine` berumur 19 bulan, dan pustaka sistem di dalamnya
(openssl, curl, libexpat, zlib, musl…) ada 15 kelemahan Kritikal/Tinggi yang sudah dibaiki di hulu. Pembaikan = tukar ke imej nginx
semasa, deploy semula, dan buktikan Perisai LULUS. Game, URL rahsia pementasan dan tingkah laku laman tidak berubah.

## Fakta diukur (perancang, 10 Nov 2026)
- `bin/perisai gerbang angkatrumah` = `TIDAK LULUS · 0dfcb70-202611071828 · 20261110T124938Z-angkatrumah`, sekat 15 ID:
  Kritikal AR-B07 (brotli-libs), AR-B12 (libcrypto3), AR-B16 (libssl3); Tinggi AR-B10 (c-ares), AR-B11 (curl), AR-B13 (libcurl),
  AR-B14 (libexpat), AR-B15 (libpng), AR-B17 (libxml2), AR-B19/B20 (musl, musl-utils), AR-B21 (nghttp2-libs), AR-B22 (pcre2),
  AR-B24 (tiff), AR-B26 (zlib). **Semua = pakej OS imej `nginx:1.27-alpine`** (`deploy/compose.yaml`); tiada penemuan SAST/rahsia/probe K/T.
- `nginx:1.30.6-alpine` sudah di hos dan dipakai `cerita-bm` yang Perisai LULUS (`profil: statik`, imbasan 10 Nov 2026).
- `nginx -t` dengan `deploy/nginx.conf.template` (token rekaan) + `kepala.inc` atas `nginx:1.30.6-alpine` = **syntax ok / successful**.
- **Perangkap deploy.sh:** bila `default.conf` tidak berubah dan kontena wujud, `deploy.sh` hanya `nginx -s reload` — imej baharu dalam
  `compose.yaml` TIDAK PERNAH dipakai. Ubah imej sahaja = deploy "berjaya" tetapi kontena kekal 1.27 → Perisai kekal TIDAK LULUS.
- Kod game sejak `0dfcb70` hingga HEAD `326907b` tidak berubah (`src/ public/ levels/ index.html` sama; `package.json` + skrip `shots` sahaja):
  deploy HEAD tidak mengubah apa yang pemilik sedang main.

## Skop
- `deploy/compose.yaml`: `image:` → `nginx:1.30.6-alpine` (versi DIPIN, bukan `alpine`/`stable`/`latest`; naik taraf akan datang = satu baris).
- `deploy/deploy.sh`: imej yang berubah mesti mencipta semula kontena (lihat Keputusan 2).
- `docs/02-DECISIONS.md`: satu baris D-xx (keputusan + jalan undur). `NEXT.md`: satu baris keadaan.
- Deploy pementasan + imbasan Perisai semula + bukti.

## Bukan skop
- Kod game, i18n, config, level, seni, `nginx.conf.template`, `kepala.inc`, laluan traefik, DNS, token pementasan.
- Triase Perisai (`~/perisai/config/triase/angkatrumah.yaml`) — pembaikan mesti dalam imej, BUKAN menerima risiko.
- `~/perisai/config/targets.yaml` dan apa-apa dalam `~/perisai`.
- Projek `game-off-2026-angkat-rumah` (#1439) dan PELAN-nya (`docs/PELAN-game-off-2026.md`) — jangan sunting.

## Keputusan (teknikal, diambil perancang)
1. **Imej = `nginx:1.30.6-alpine`** (dipin). Sebab: hulu rasmi, sudah di hos, terbukti LULUS Perisai pada laman statik lain, config
   lulus `nginx -t`. Alternatif `nginx:alpine-slim` ditolak (beza imej + tiada bukti). Bina imej sendiri ditolak (tiada keperluan).
2. **deploy.sh**: cabang "config sama" mesti juga menjalankan `$DC up -d web` (TANPA `--force-recreate`; compose mencipta semula hanya
   bila imej/spesifikasi berubah, no-op bila sama) SEBELUM `nginx -s reload`. Cabang "config berubah" kekal `up -d --force-recreate`.
   Ini membaiki KELAS masalah (setiap naik taraf imej akan datang), bukan kejadian ini sahaja.
3. Undur: `git revert` komit P1 + `deploy/deploy.sh` (imej lama kembali). `deploy.sh --rollback` hanya menukar keluaran `dist/`, BUKAN imej.

## Rujukan (langkah 1b)
Tiada yang sesuai untuk "dibina": pembaikan = menaik taraf imej rasmi hulu `nginx` (Docker Official Image, lesen BSD-2 nginx). Tiada kod baharu.

## ⭐ MULA DI SINI — keadaan
✅ SELESAI (10 Nov 2026). P1 + P2 siap: pementasan `1b50cec-202611101329` berjalan atas `nginx:1.30.6-alpine` (healthy,
`permainan 200 · akar 404`); `bin/perisai gerbang angkatrumah` = `LULUS · 1b50cec-202611101329 · 20261110T132931Z-angkatrumah · sekat: -`.
Tiada potongan lagi. Naik taraf imej akan datang = satu baris `image:` dalam `deploy/compose.yaml` + `deploy/deploy.sh` (D-42).

## Kemajuan

| # | Potongan | Siapa | Bukti untuk SIAP | Status |
|---|----------|-------|------------------|--------|
| P1 | `deploy/compose.yaml` image → `nginx:1.30.6-alpine`; `deploy/deploy.sh` cabang config-sama menjalankan `$DC up -d web` sebelum reload (Keputusan 2); D-xx dalam `docs/02-DECISIONS.md`; `bash -n deploy/deploy.sh`; komit + push | agen | gerbang §3–§4 lulus; `git log` menunjukkan komit dalam `origin/main` | ✅ 10 Nov 2026: `bash -n` OK; `nginx -t` atas 1.30.6 (token rekaan, `mktemp -d` dibuang) = `syntax is ok` / `test is successful`; `compose config` = `image: nginx:1.30.6-alpine`; D-42 |
| P2 | [hos] `df -h /` (≥ 20 GB kosong) → `deploy/deploy.sh` (dari tree bersih) → `docker inspect -f '{{.Config.Image}}' angkat-rumah` = `nginx:1.30.6-alpine` → `cd ~/perisai && bin/perisai imbas angkatrumah` → `bin/perisai gerbang angkatrumah` = `LULUS · <tag baharu>`; rekod tag + larian dalam D-xx + NEXT.md; komit + push | agen | `deploy.sh --status` = `permainan 200 · akar 404`; Perisai `LULUS` atas tag `<sha HEAD>-<masa>` (bukan larian `20261110T124938Z-angkatrumah`); `perisai status` baris angkatrumah LULUS; triase angkatrumah tidak diubah | ✅ 10 Nov 2026: `df` 93 GB kosong; deploy `1b50cec-202611101329` (Recreate → Started); `docker inspect` = `nginx:1.30.6-alpine healthy`; `--status` = `permainan 200 · akar 404`; gerbang `LULUS · 1b50cec-202611101329 · 20261110T132931Z-angkatrumah · sekat: -`; `perisai status` angkatrumah LULUS; triase tidak disentuh |

## Perlu pemilik
Tiada. (Pementasan kekal di URL rahsia yang sama; tiada notifikasi kepada pemilik diperlukan.)

## Jika gagal
- Perisai masih menyekat ID dalam imej 1.30.6 (CVE baharu sejak 10 Nov) → naikkan ke tag `nginx:1.30.x-alpine` terkini yang Trivy bersih
  (ulang `nginx -t`), rekod D-xx. JANGAN triase-terima.
- Kontena tidak sihat selepas deploy → `git revert` P1 + `deploy/deploy.sh`, pulangkan TERSEKAT dengan log `docker logs angkat-rumah | tail -30`.
