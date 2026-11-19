# PELAN — naik taraf imej nginx pementasan angkatrumah 1.30.6 → 1.30.7 (autopilot `angkatrumah-nginx-1307`, kerja #3003)

Sumber: ayat sesi rumah `sesi-pembina:perisai-nginx-18nov` (dicetus oleh `~/perisai` PELAN-amaran-kritikal-…-2971 P3, D184).

## Matlamat (bahasa pemilik)

Pada 18 Nov pembekal nginx menerbitkan kelemahan baharu (3 Kritikal, 3 Tinggi). Laman pementasan rahsia game "Angkat Rumah" berjalan
atas `nginx:1.30.6-alpine` yang terkena. Pembaikan sudah keluar dalam `nginx:1.30.7-alpine`. Kita tukar satu baris imej, deploy
pementasan seperti biasa, dan imbas semula dengan Perisai supaya laman itu disahkan LULUS atas imej baharu. Game itu sendiri tidak disentuh.

## Fakta (diukur perancang 19 Nov 2026 ~22:00 UTC)

- `deploy/compose.yaml` `image: nginx:1.30.6-alpine`; kontena `angkat-rumah` = `nginx:1.30.6-alpine healthy`; keluaran semasa
  `1b50cec-202611101329`; Perisai `angkatrumah` LULUS atas larian `20261110T132931Z-angkatrumah` (imbasan SEBELUM CVE 18 Nov).
- Docker Hub `nginx:1.30.7-alpine` wujud (dikemas kini 2026-11-18T19:52Z, digest `sha256:bef15473…`).
- Trivy (`--scanners vuln --pkg-types os --severity CRITICAL,HIGH`): `nginx:1.30.6-alpine` = **9** (nginx `1.30.6-r1`: CVE-2026-121810,
  -123007, -123633 KRITIKAL; -113425, -118899, -123634 TINGGI; libxslt `1.1.43-r3` ×3 TINGGI), semua berpembaikan;
  `nginx:1.30.7-alpine` = **0**.
- `deploy/deploy.sh` sudah mencipta semula kontena bila imej compose berubah walaupun config nginx sama (D-42) — tiada perubahan skrip diperlukan.
- `gilap fasa ~/angkat-rumah` rc 0 (entri Game Off belum dihantar; tidak beku). Projek game `game-off-2026-angkat-rumah` (#1439) menunggu masa,
  berkongsi repo → komit ikut laluan.

## Skop / bukan skop

- **Skop:** satu baris `image:` dalam `deploy/compose.yaml` (`nginx:1.30.6-alpine` → `nginx:1.30.7-alpine`, varian `-alpine` yang sama,
  dipin); semakan `nginx -t` atas imej baharu; deploy pementasan melalui `deploy/deploy.sh`; imbasan Perisai `angkatrumah`; rekod D-43,
  baris NEXT, PELAN ini.
- **Bukan skop:** kod/aset game, `deploy/deploy.sh`, `nginx.conf.template`, `kepala.inc`, traefik; triase Perisai; laman lain yang masih 1.30.6
  (kerja masing-masing, D184 `~/perisai`); itch/repo awam.

## Keputusan

1. **Tag `nginx:1.30.7-alpine` (patch tepat), bukan `1.30-alpine`/`stable-alpine`** — rumah memin tag patch (D-42); varian sama `-alpine` (bukan `-slim`)
   kerana healthcheck memakai `wget` dan config sama dengan imej sedia ada.
2. **Bukti pembaikan = Trivy atas imej**, bukan dakwaan: gerbang mengulang ukuran 9 → 0 sekali bila P1 baru ✅.
3. **Undur** = `git revert <komit P1>` + `deploy/deploy.sh` (`--rollback` hanya menukar folder keluaran, BUKAN imej).
4. Penyekat Perisai yang tinggal selepas deploy → tag 1.30.x lebih baharu bila ada; tiada pembaikan hulu → TERSEKAT (bukan triase dari projek ini).

## Rujukan

Tiada pembinaan: "penyelesaian sedia ada" = imej rasmi Docker Hub `nginx:1.30.7-alpine` (BSD-2, diguna terus) + alat rumah sedia ada
(`deploy/deploy.sh` D-42, Trivy, `~/perisai`). Preseden kerja yang sama: D-42 / projek `perisai-angkatrumah-0dfcb70` (#1767) dan
`ogog-laman-nginx-1307` (19 Nov).

## ⭐ MULA DI SINI — keadaan

PELAN SELESAI (19 Nov 2026). Pementasan `2367f29-202611192204` berjalan atas `nginx:1.30.7-alpine` (healthy, `permainan 200 · akar 404`);
Perisai `gerbang angkatrumah` = LULUS (larian `20261119T220648Z-angkatrumah`, sekat: -). Rekod: D-43. Tiada potongan tinggal.

## Kemajuan

| # | Potongan | Siapa | Bukti untuk SIAP | Gagal → | Status |
|---|----------|-------|------------------|---------|--------|
| P1 | Pasang PELAN ini ke `docs/`. `deploy/compose.yaml`: `image: nginx:1.30.7-alpine` (hanya baris itu). Sahkan config: folder `mktemp -d` dengan `default.conf` = `deploy/nginx.conf.template` dengan `@TOKEN@` diganti token REKAAN (24 aksara) + `kepala.inc`; `docker run --rm --tmpfs /var/cache/nginx --tmpfs /var/run -v <folder>:/etc/nginx/conf.d:ro nginx:1.30.7-alpine nginx -t`; buang folder. Cipta D-43 (keputusan, sebab = jadual Trivy di atas, undur). Baris NEXT. Ganti ⭐. | agen | petikan `nginx -t` "syntax is ok / test is successful" + `nginx -v` = 1.30.7 dalam D-43; gerbang (Trivy BASE 9 → HEAD 0) LULUS | `nginx -t` gagal atas 1.30.7 → TERSEKAT dengan 10 baris ralat (jangan ubah template) | ✅ 19 Nov 2026: `nginx version: nginx/1.30.7`; "syntax is ok" + "test is successful" (token rekaan, folder dibuang); D-43 |
| P2 | [hos] `df -h /` (≥ 20 GB kosong, jika tidak berhenti GAGAL `cakera`). Deploy = `cd ~/angkat-rumah/deploy && ./deploy.sh` (tree bersih). Sahkan: `./deploy.sh --status` = `permainan 200 · akar 404` (URL/token TIDAK dicetak dalam log/komit), `docker inspect -f '{{.Config.Image}} {{.State.Health.Status}}' angkat-rumah` = `nginx:1.30.7-alpine healthy`, `docker exec angkat-rumah nginx -v` = 1.30.7. Imbas: `cd ~/perisai && bin/perisai imbas angkatrumah` lalu `bin/perisai gerbang angkatrumah` = `LULUS · <readlink ~/ops/angkat-rumah/keluaran/semasa> · <larian ≠ 20261110T132931Z-angkatrumah>`. Lengkapkan D-43 (tag keluaran + larian Perisai), NEXT, ⭐ = pelan SELESAI. | agen | 3 baris di atas dipetik dalam D-43 + baris `perisai status` angkatrumah | kontena tidak sihat / pementasan bukan 200·404 → `git revert` P1 + `./deploy.sh`, TERSEKAT dengan `docker logs angkat-rumah \| tail -30`; Perisai masih menyekat → Keputusan 4 (tag lebih baharu atau TERSEKAT dengan ID penemuan) | ✅ 19 Nov 2026: keluaran `2367f29-202611192204`; `permainan 200 · akar 404`; `nginx:1.30.7-alpine healthy`; `nginx/1.30.7`; Perisai `LULUS · 2367f29-202611192204 · 20261119T220648Z-angkatrumah`; D-43 |

## Perlu pemilik

Tiada. Semua keputusan teknikal (tag, deploy pementasan rahsia, imbasan) diambil mengikut peraturan repo — diam = pelan berjalan seperti tertulis.
Pementasan ini tidak awam (noindex, laluan token); tiada teks awam, tiada itch.
