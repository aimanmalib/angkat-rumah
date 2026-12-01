# PELAN: Angkat Rumah, entri Game Off 2026 (tema SHIFT)

> Perancang autopilot #1437, 7 Nov 2026. Sumber kebenaran = `docs/PRD-game-off-2026.md` (peringkat 3, diluluskan pemilik
> `sahkan bina`). PELAN ini memecah PRD §9 kepada potongan; **ia tidak mengubah keputusan PRD §5 atau gerbang PRD**. Setiap potongan
> merujuk bahagian PRD. Rujukan luar repo (baca, jangan salin ke repo): `~/PASTE-GAME-OFF-2026-FABLE.md`, `~/PASTE-GAME-OFF-2026-FAKTA.md`,
> `~/hackathon/entri/2026-game-off-2026-github-tema-shift/`.
>
> **Pindaan perancang #3936 (25 Nov 2026):** baris J1 hingga J9 (pembaikan pra-hantar v1.0.1) ditambah SELEPAS P11 dan SEBELUM P12,
> dari `~/PASTE-GAME-OFF-2026-PRAHANTAR.md` §5.2 dan §6 (juri bebas peringkat 4). Nombor P kekal. Butiran setiap J = bahagian
> "Pindaan pra-hantar v1.0.1" di bawah. PRD D15 kekal: pembetulan dan teks sahaja.

## Matlamat (bahasa pemilik)

Satu game teka-teki dalam pelayar: seluruh kampung mengangkat rumah panggung dan pemain memandunya ke tapak baharu, petak demi petak.
10 level, 8 hingga 10 minit, BM dan EN, semua seni dilukis kod. Dihantar ke Game Off 2026 di itch sebelum **2 Dis 2026 05:37 MYT**
(sasaran hantar 28 hingga 29 Nov). Pemilik main di iPhone pada URL pementasan rahsia, memutuskan rupa (P3) dan "seronok atau tidak" (P7),
menjadikan repo awam (P11) dan menekan hantar di itch (P12). Autopilot membina semua yang lain.

## Skop / bukan skop

Skop = PRD §3 (1 hingga 8) dan spesifikasi PRD §4. Bukan skop = senarai PRD §3 "Bukan skop" (tiada editor level, tiada rangkaian/analitik/LLM
semasa runtime, tiada imej AI, tiada lebih 10 level, tiada muat naik itch atau repo awam oleh agen, tiada ciri baharu selepas beku 26 Nov).

## ⭐ MULA DI SINI — keadaan

(Pembina: GANTI blok ini setiap potongan; jangan tambah blok bertarikh.)

- **P0 hingga P11 ✅, J1 hingga J9 ✅ (J3 dilangkau, J5 separa; D-48 hingga D-51), PJ1 ✅ (kerbau tidur, D-53), v1.2.x ✅ (D-54, D-55).**
- **DIHANTAR 2 Dis 2026 01:05 MYT:** halaman game https://aimanmalib.itch.io/angkat-rumah (Public), entri jam
  https://itch.io/jam/game-off-2026/rate/5486852. Embed itch = **v1.3.7** (upload 20999854 sejak 2 Dis 01:47 MYT; v1.3.5 upload
  20990675 disorok); «Automatically start» hidup (PL-127). Selepas hantar: post Community jam (topik 7584202) + LinkedIn (sesi utama).
- **v1.3.7 (D-64) = tag `d351ce4`, Release IMMUTABLE + Latest, zip 102,468 bait sha256 `2b3db1f2…`** (dua binaan sama, zip:semak 16/16)
  di FILE DROP; Pages = v1.3.7 (gh-pages `074fbb2`). Game sama: `EnjinAudio.mintaSesi()` meminta `navigator.audioSession.type` =
  config `audio.sesi` («playback») sebelum AudioContext pertama — suis senyap iPhone tidak lagi membisukan Web Audio (tidak boleh diuji
  di hos; ujian unit + mutan). Aduan pemilik 2 Dis 01:31 MYT «x de pun bunyi ayam ke lembu»; peranti belum diketahui.
- **v1.3.6 (D-63) = tag `119041a`, Release IMMUTABLE, zip 102,357 bait sha256 `82535b9b…`** (dua binaan sama) di FILE DROP
  (`game-off-2026-angkat-rumah-web-v1.3.6.zip`); Pages ketika itu = v1.3.6. Game sama dengan v1.3.5:
  ikon halaman = logo (data URI SVG) + pratonton pautan (OG/Twitter; kad `docs/media/social-1200x630.jpg` dari `pnpm shots`, dihos raw
  GitHub dipin tag), nilai config `laman` + i18n `laman.*`; GIF README di tengah. Tidak dimuat naik ke itch (v1.3.7 menggantikan v1.3.5 terus). v1.3.5 (D-62, red team keempat atas diff v1.3.2..v1.3.4, pemilik «double cek
  n red team»): klik adegan tajuk tidak lagi memunculkan pad + papan kecil; ruang sudut itch hanya dalam susun atur lebar; had config;
  ujian «tiada kawalan di atas papan» (diuji dalam bingkai itch sebenar). Red team yang sama: Firefox + WebKit desktop (enjin Safari)
  atas Pages buat kali pertama (Firefox: ujian audio dalam bekas PulseAudio, hos tiada peranti bunyi; kit PL-123, PL-124). v1.3.4 (D-61):
  butang mula semula tidak lagi di bawah butang skrin penuh itch. v1.3.3 (D-60, pemilik «go on semua»): papan desktop 789 × 444 dalam
  bingkai 960 × 540, bintang par, tangkapan + GIF baharu, tema halaman itch. v1.3.2 (D-59): pembaikan red team ketiga. v1.3.0 (D-56,
  D-57): bahagian 2 L11–L26 + kenduri setiap bahagian. v1.3.1 (D-58): bunyi suasana kampung. Sandaran: v1.3.4, v1.3.3, v1.3.2, v1.3.0
  (26 level tanpa suasana), v1.2.1 (10 level).
- **Beku kod 2 Dis 01:37 MYT (D-54).** FAQ jam: kemas kini dibenarkan dalam tempoh hantar (hingga 2 Dis 05:37 MYT); selepas undian bermula,
  pembaikan pepijat kritikal sahaja, dengan nota. Release repo ini immutable: versi baharu = tag + release baharu.
- **Seterusnya (tertib J9):** pautan itch dalam README + README.ms SIAP (komit docs v1.3.6) → sesi utama `entri.py status … dihantar`
  + `legasi rekod-terbit` (`docs/AWAM.md` langkah 5) → P13: pemilik menilai ≥ 30 game 2–8 Dis.

## Peraturan setiap potongan

1. Baca PRD bahagian yang dirujuk baris potongan; jangan reka semula spesifikasi §4. Perkara teknikal yang PRD tidak putuskan = putus
   sendiri, rekod `docs/02-DECISIONS.md` (D-n: keputusan, sebab, undur). Nota: PRD menyebut `docs/02-KEPUTUSAN.md`; pagar rumah hanya
   mengenali `docs/02-DECISIONS.md`, jadi rekod keputusan hidup di situ (tajuk "Keputusan"). Ini penamaan sahaja.
2. Komit kecil dengan mesej bermakna (paling banyak 1,500 baris ditambah satu komit, lockfile dikecualikan); jangan squash.
3. Ganti blok ⭐, tanda ✅ dalam lajur **Status** baris potongan, kemas `NEXT.md` (langkah seterusnya sahaja).
4. Teks UI hanya dalam `src/i18n/en.json` dan `ms.json`; nilai yang berubah dalam `public/config/game.json` atau `levels/*.json`.
5. **Seni arah PRD §4.4 hidup HANYA dalam `src/render/seni/`, dan folder itu dicipta pertama kali dalam P3.** Pelari memakai folder itu
   sebagai isyarat pintu rupa pemilik (projek `tahap_reka` pameran); P2a/P2b melukis kelabu di `src/render/` tanpa menyentuh `seni/`.
6. Gerbang tempatan sebelum komit: `bash scripts/gerbang-ujian.sh` (wujud selepas P0). Ujian pelayar (WebKit/Chromium) di hos melalui
   `~/ops/autopilot/bin/ujian-pelayar.sh <arahan>`.
7. Sasaran tarikh dalam jadual ialah jadual PRD §0; potongan yang lewat lebih 1 hari = sebut dalam `ringkasan`.
8. Fail akar yang dibenarkan (skop gerbang): `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `tsconfig.node.json`,
   `tsconfig.app.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`, `index.html`, `.gitignore`,
   `.dockerignore`, `.nvmrc`, `.npmrc`, `.editorconfig`, `LICENSE`, `CREDITS.md`, `NEXT.md`; folder `src/ public/ levels/ tools/ tests/ e2e/
   scripts/ deploy/ docs/`. Fail lain di akar = luar skop (gerbang menolak).

9. **Baris J (pindaan #3936):** lihat bahagian "Pindaan pra-hantar v1.0.1". Tiada fail baharu dalam `src/` atau `levels/`, tiada
   mekanik baharu, tiada level ke-11 (PRD D15; gerbang menolak). Fail ujian baharu dalam `e2e/` atau `tests/` dibenarkan.

## Kemajuan

| # | Potongan | PRD | Siapa | Sasaran | Bukti untuk SIAP | Status |
|---|---|---|---|---|---|---|
| P0 | [hos] Pasang `ke-repo/` (PRD → `docs/PRD-game-off-2026.md`, PELAN ini, `.depot/workflows/gerbang.yml`), skeleton Vite + TS + pnpm + vitest + ESLint (`base: './'`), `scripts/gerbang-ujian.sh` (lint, tsc, vitest, build, saiz `dist/` ≤ 1.5 MB, tiada URL luar dalam `dist/`, pariti i18n), LICENSE MIT, README awal (nama jam, "built during Game Off 2026", hash komit pertama `61ffb43`), `CLAUDE.md` (≤ 200 baris), `NEXT.md`, `docs/02-DECISIONS.md`, stub `src/i18n/{en,ms}.json`, `public/config/game.json`; `python3 ~/hackathon/entri.py status 2026-game-off-2026-github-tema-shift masuk --repo ~/angkat-rumah` | §0, §4.7, §9 P0 | agen | 8 Nov | Depot gerbang hijau; `pnpm-lock.yaml` dikomit; entri.json `repo` = ~/angkat-rumah; `legasi` mencatat repo | ✅ |
| P1 | Enjin peraturan tulen `src/rules/` (keadaan, gerak, pusing, sah, menang, undo) + penyelesai BFS `tools/selesai.ts` (par, bilangan penyelesaian par, "boleh selesai tanpa X", jarak kembali ke laluan par) + `pnpm levels:par` + format level + L1 hingga L3 draf | §4.1, §4.2, §4.6, H2, H3 | agen | 9 Nov | `pnpm test` ≥ 40 ujian peraturan; syarat L1 (par ≤ 5, satu arah sah), L2 (gagal tanpa lantai atas `f`), L3 lulus dalam test; par ditulis alat |✅ |
| P2a | Pemapar kelabu Canvas 2D (960×540, letterbox, DPR) di `src/render/` (BUKAN `seni/`), input papan kekunci + sentuhan + tetikus (§4.3, Shift tidak diikat), HUD, jeda, aliran level L1 hingga L3, pratonton pusing merah/putus, `touch-action: none`, petunjuk L1/L2 melalui i18n | §3.2–3.3, §4.3, D4 | agen | 10 Nov | vitest input/aliran hijau; `pnpm build` dalam had | ✅ |
| P2b | [hos] Pementasan D12: DNS `angkatrumah.cdcd.my` (token CF portal akaun utama), `dig +short` dahulu, kontena nginx kecil + router traefik, laluan token 24 aksara (`~/ops/angkat-rumah/pementasan.env` 0600 baris `PEMENTASAN_URL=https://angkatrumah.cdcd.my/<token>/`, TIDAK dalam repo; akar `/` bukan 200; mount FOLDER, bukan fail tunggal), `X-Robots-Tag: noindex`, `Cache-Control: no-store` pada `index.html`; `deploy/deploy.sh`; Playwright `e2e/` asap WebKit iPhone 13 + Chromium (tajuk, L1 menang dengan anak panah ≤ 10 s) | D12, H3, H4 | agen | 10 Nov | URL pementasan 200 + noindex (gerbang); 2 tangkapan (WebKit iPhone 13, desktop) dalam `gambar`; e2e asap lulus | ✅ |
| P3 | [hos] Arah seni penuh §4.4 dalam `src/render/seni/` (palet + masa hari dari config, rumah, 12 pengusung, objek, bayang, lantai alpha 0.72), skrin tajuk (20 pengusung, baris kamus, Main, bahasa, bunyi), L3 cantik; `docs/REKA.md` (arah + sebab); skil `frontend-design`; deploy pementasan | §4.4, D6, H6 | agen | 11 Nov | tangkapan WebKit iPhone 13 + desktop 1440×900 (tajuk + L3) dalam `gambar`; tiada `filter`/`backdrop-filter` beranimasi. Pelari berhenti selepas ini untuk kad rupa pemilik (S2) | ✅ |
| P4a | L4 hingga L10 (`levels/*.json`), par oleh `pnpm levels:par`, semua syarat §4.6 + jarak kembali ≤ 3 + jumlah par ≤ 180 dalam `pnpm test` | §4.6, D10 | agen | 14 Nov | `pnpm test` hijau dengan 10/10 level dan syarat setiap level | ✅ |
| P4b | Pilih level (10 kad berturutan), Langkau (90 s atau 2 mula semula, ambang dalam config), menang level, kad penamat kenduri, kad tradisi dengan 3 sumber FAKTA §8 + pautan repo, simpan kemajuan localStorage (try/catch) | §3.2, §4.3, §4.4, D7, D14, D17 | agen | 15 Nov | vitest Langkau/simpan; teks hanya dalam i18n; tiada nama game lain | ✅ |
| P5 | Audio: SFX CC0 buatan manusia (Kenney/OpenGameArt, muat turun tanpa akaun) atau sintesis Web Audio sebagai sandaran, gelung muzik ≤ 20 s, buka kunci AudioContext pada gerakan pertama, senyap kekal; `CREDITS.md` setiap fail; pariti i18n penuh + ujian grep literal UI; tetapan (bunyi, skrin penuh, bahasa, kurangkan gerakan) | §4.5, H5, H7, D8, D13 | agen | 15 Nov | ujian pariti + grep hijau; ≥ 6 SFX + 1 gelung; `CREDITS.md` lesen + URL setiap fail audio | ✅ |
| P6 | [hos] Juice §4.4 (gerak 120 ms, pusing 180 ms + goyang 3°, debu, menang), kurangkan gerakan, prestasi (rAF ≥ 50 fps iPhone 13), e2e penuh H4 (papan kekunci + sentuhan, tiada ralat konsol, skrin penuh/senyap/jeda/bahasa, tiada tatal mendatar, `AudioContext.state === 'running'`) | §4.4, H1, H4, H7, D19 | agen | 16 Nov | 5/5 e2e berturut melalui `ujian-pelayar.sh` (log dalam `ringkasan`); fps diukur; tajuk ≤ 2 s Fast 3G | ✅ |
| P7 | [hos] **Gerbang seronok (S3):** deploy versi penuh ke pementasan; SATU `~/bin/notify.sh "<5 baris>" warn` kepada pemilik: URL pementasan, main L1 hingga L5, "balas `batal <nombor kerja ini>` untuk tarik diri; diam hingga 17 Nov = teruskan"; tangkapan dalam `gambar` | §9 P7, S3, §7 | agen | 17 Nov | URL hidup versi penuh (gerbang); notify dihantar (`NOTIFY_KOD_KELUAR=1`, rc 0); baris S3 dalam `docs/02-DECISIONS.md` dengan tarikh | ✅ |
| P8 | [hos] Pembetulan dari maklum balas pemilik (nota FILE DROP / jawapan flag), penalaan level (penyelesai kekal hijau); suara pemilik jika ada di FILE DROP sebelum 20 Nov (normalisasi -16 LUFS, OGG + MP3; S4: tiada = sintesis/CC0) | §4.5, S4, D16 | agen | 22 Nov | `pnpm test` + e2e hijau semula; D-n S4 direkod (ada/tiada suara, tahap borang AI most/all) | ✅ |
| P9 | [hos] Kit hantar §8: `pnpm shots` (kulit 630×500, 3 hingga 5 tangkapan 1280×720, GIF 10 s ≤ 3 MB), README penuh, `CREDITS.md`, `docs/HANTAR.md`, `docs/AWAM.md`, topik D21; teks lulus `~/gilap` gaya + `gilap topik`; `~/legasi/bin/legasi semak --kandidat <folder bahan>` keluar 0 | §8, H8, D16, D21 | agen | 25 Nov | fail wujud; gilap lulus; legasi rc 0 (keluar 1/2 = berhenti TERSEKAT); bahan di FILE DROP untuk pemilik baca | ✅ |
| P10 | [hos] Beku: tag `v1.0.0` (push), `pnpm zip` dari tag → `dist/angkat-rumah-web.zip` + semakan zip (buka, layan dari subfolder, tiada 404), hash zip dalam `docs/HANTAR.md`; zip ke FILE DROP | D15, H9 | agen | 26 Nov | `git ls-remote --tags origin v1.0.0`; zip lulus semakan; tiada ciri baharu selepas tag | ✅ |
| P11 | **Pemilik menjadikan repo awam** ikut `docs/AWAM.md` (S5: `ya paten v2` atau "repo game-off awam"). Pembina: bila sampai giliran, `gh repo view aimanmalib/angkat-rumah --json visibility`; `PUBLIC` = tanda ✅ dan terus ke J1 dalam sesi yang sama; jika tidak = TERSEKAT dengan langkah AWAM.md dalam bahasa biasa + `tunggu_syarat` `gh repo view aimanmalib/angkat-rumah --json visibility -q .visibility \| grep -x PUBLIC >/dev/null` (tunggu_siapa pemilik, had 1 Dis 05:37 MYT) | §8, S5, D11 | pemilik | 26 Nov | `gh repo view` visibility PUBLIC | ✅ 1 Dis (sesi 67c8a408, izin pemilik; D-48) |
| J1 | [hos] Papan dalam bingkai lebar (§J1 di bawah): `src/gaya.css` pertanyaan media susun atur sisi → `(orientation: landscape) and (max-height: 520px), (min-aspect-ratio: 5/3)`; e2e baharu dalam `e2e/` | §4.3, H4, D15 | agen | 27 Nov | e2e Chromium + WebKit (`ujian-pelayar.sh`): selepas klik tetikus pada Play, lebar `#kanvas` ≥ 620 px pada 960 × 540 dan ≥ 800 px pada 1152 × 648, tiada limpahan mendatar, 1440 × 900 sama seperti v1.0.0; `scripts/gerbang-ujian.sh` hijau | ✅ 1 Dis (sesi 67c8a408; D-49) |
| J2 | [hos] Campuran audio, config sahaja (§J2): `public/config/game.json` `audio.volum_muzik` 0.28 → 0.9, `audio.volum_sfx` 0.8 → 0.5 | §4.5, D15 | agen | 27 Nov | rakaman bersenario sama (§J2): muzik sahaja −24 hingga −22 LUFS, puncak benar ≤ −1 dBFS; angka dalam D-n; ujian config dikemas jika ada julat | ✅ 1 Dis (sesi 67c8a408; D-49) |
| J3 | [hos] Muzik berbentuk (§J3, PILIHAN): frasa pentatonik bermotif AABA 8 bar + bes akar/kelima + kompang lembut rentak 1 dan 3 dalam `src/audio/gelung.ts` (fail sedia ada; tiada fail audio baharu) | §4.5, D15 | agen | 28 Nov | ujian gelung dikemas dan hijau; LUFS diukur semula selepas J2 (muzik −24 hingga −22, puncak ≤ −1 dBFS); tidak siap dalam satu sesi = undur `gelung.ts`, D-n "J3 dipotong", tanda ✅ dengan nota | ✅ dilangkau 1 Dis (pilihan; tiada pendengar manusia sebelum beku; D-49) |
| J4 | Petunjuk ikut peranti + tema dalam teks (§J4): kunci i18n sentuhan EN + BM untuk L1 dan L4, dipilih ikut `(pointer: coarse)` atau input pertama sentuhan; L1 papan kekunci "Arrow keys move the house"; EN "Steps" → "Shifts" (HUD, kad menang, pilih level), BM kekal "langkah" | §4.3, H5, D15 | agen | 28 Nov | vitest pemilihan petunjuk (sentuh lawan papan kekunci) hijau; pariti i18n + ujian literal hijau; `en.json` ada "Shifts", `ms.json` tiada | ✅ 1 Dis (sesi 67c8a408; D-49) |
| J5 | [hos] Level senja boleh dibaca (§J5): `masa_hari` L8 hingga L10 atau palet senja dalam config; tajuk dan kenduri kekal senja | §4.4, D15 | agen | 28 Nov | jadual luminans 10 level (tangkapan papan, kaedah §J5): purata ≥ 0.12 DAN p95:p5 ≥ 2.0 pada SETIAP level; tangkapan L9 + L10 dalam `gambar`; `pnpm test` hijau | ✅ separa 1 Dis (L9 0.112, L10 0.109 < 0.12 demi senja berlampu; D-49) |
| J6 | [hos] Kulit + tangkapan melalui `pnpm shots` (§J6), `docs/media/` sahaja | §8, D15 | agen | 29 Nov | `docs/media/cover-630x500.png` baharu tanpa butang UI, palet pagi, rumah + pengusung ±60 % bingkai, tajuk terbaca pada 315 × 250 (tangkapan kecil dalam `gambar`); tangkapan + GIF diulang selepas J1 dan J5; setiap GIF ≤ 3 MB | ✅ 1 Dis (D-50; GIF 2.72 MB) |
| J8 | [hos] Teks borang jujur (§J8): `docs/HANTAR.md`, `AI_USAGE.md`, `README.md` (+ `README.ms.md`) ikut PRAHANTAR §6 | §8, D16 | agen | 29 Nov | `HANTAR.md` ada lima medan borang jam dengan label sebenar + "Almost everything - predominantly AI-generated" + medan AI disclosure projek + viewport 1152 × 648 (v1.0.1) / 1024 × 520 (v1.0.0); tiada "declared as **Most**"; baris jadual tagline EN diikuti terus baris Classification kekal (penanda teks `hantar.json`; `gerbang-hantar.sh` LULUS `teks:penanda`); gilap gaya + `legasi semak --kandidat` rc 0 | ✅ 1 Dis (sesi 67c8a408; D-51) |
| J9 | [hos] Tertib P12 dalam teks pemilik (§J9): `docs/HANTAR.md` §5 dan `NEXT.md` menyatakan pautan itch dikomit ke README DAHULU, kemudian entri ditanda dihantar | §8 | agen | 29 Nov | `HANTAR.md` §5 menyebut tertib itu; gilap gaya rc 0 | ✅ 1 Dis (sesi 67c8a408; D-51) |
| J7 | [hos] Beku semula v1.0.1 (§J7): CHANGELOG 1.0.1, tag `v1.0.1` (push), `pnpm zip v1.0.1` + `pnpm zip:semak`, e2e penuh WebKit iPhone 13 + Chromium, sha256 + bait baharu dalam `HANTAR.md` dan README, zip ke FILE DROP; kemudian `entri.py beku` semula | D15, H9 | agen | 30 Nov | `git ls-remote --tags origin v1.0.1`; zip:semak lulus; e2e penuh lulus (log dalam `ringkasan`); FILE DROP ada `game-off-2026-angkat-rumah-web-v1.0.1.zip` (v1.0.0 kekal); sha256 dalam `HANTAR.md` = sha256 fail itu | ✅ 1 Dis tag v1.0.1 = c5a3b2f, zip sha256 e4954985… (sesi 67c8a408; D-51) |
| P12 | **Pemilik muat naik zip dan hantar di itch** ikut `docs/HANTAR.md` (teks PRAHANTAR §6; S6). Pembina, TERTIB WAJIB (J9): tiada URL itch dalam jawapan = TERSEKAT; ada URL = (1) isi pautan "Play on itch" dalam `README.md` + `README.ms.md`, (2) jalankan P13 (notify) dalam sesi yang sama, (3) tanda P12 + P13 ✅, kemas NEXT.md, komit + push, (4) BARU `python3 ~/hackathon/entri.py status 2026-game-off-2026-github-tema-shift dihantar --url-projek <url>`. Tiada komit selepas langkah 4 (dihantar membekukan repo di gilap) | §8, S6 | pemilik | 30 Nov | README ada pautan `itch.io`; entri.json status `dihantar` + url | ⬜ |
| P13 | [hos] Dalam sesi P12, SEBELUM `dihantar`: SATU `~/bin/notify.sh` peringatan pemilik menilai sekurang-kurangnya 30 game pada 2 hingga 8 Dis (rating oleh AI dilarang) | §9 P13 | agen | 30 Nov | notify rc 0 (`NOTIFY_KOD_KELUAR=1`); ✅ dalam komit P12 | ⬜ |

## Pindaan pra-hantar v1.0.1 (perancang #3936, 25 Nov 2026)

Sumber: `~/PASTE-GAME-OFF-2026-PRAHANTAR.md` §5.2 (ukuran juri pada zip v1.0.0) dan §6 (teks borang). Fail itu di LUAR repo: baca, jangan
salin ke repo. Angka di bawah DIUKUR juri; pembina mengukur semula hanya untuk bukti SIAP, bukan untuk memutuskan semula.
Alat ukur juri (luar repo, boleh dijalankan atau dijadikan rujukan, jangan salin ke repo): `~/.local/state/hackathon-sesi/kerja/game-off-p4/skrip/`
(`ukur_embed2.py` saiz papan dalam iframe, `rakam_audio2.py` rakaman Web Audio 52 s → `ffmpeg -af ebur128=peak=true`, `main_itch.py`
tangkapan papan setiap level).

**Kebersihan rekod entri (gagal = catat dalam `ringkasan`, jangan berhenti):** sebelum komit pertama J1
`python3 ~/hackathon/entri.py beku 2026-game-off-2026-github-tema-shift --buka "juri p4: v1.0.1"`; selepas J7 (potongan agen terakhir
sebelum P12) `python3 ~/hackathon/entri.py beku 2026-game-off-2026-github-tema-shift`.

**Bukan skop pindaan ini:** mekanik kedua, level ke-11, fail baharu dalam `src/` atau `levels/` (PRD D15), apa-apa kerja lain untuk
menutup jurang ke pesaing. PJ1 (§5.3 PRAHANTAR) hanya bila pemilik sendiri menghantar baris `buat` untuknya; tanpa itu = v1.0.1 sahaja.

- **§J1 papan dalam bingkai lebar.** Tampalan satu baris, sudah diuji juri dalam klon (269 ujian unit kekal lulus):
  `@media (orientation: landscape) and (max-height: 520px), (min-aspect-ratio: 5/3)` pada pertanyaan media susun atur sisi
  (`src/gaya.css`, blok "Short landscape phones"; semak KEDUA-DUA blok `(orientation: landscape) and (max-height: 520px)` dan tukar
  yang memindahkan kawalan ke sisi). Juri: papan 512 × 288 → 632 × 355 pada 960 × 540; 832 × 468 → 952 × 535 pada 1280 × 720;
  1024 × 768 dan 1440 × 900 tidak berubah. e2e baharu (fail baharu dalam `e2e/` dibenarkan): klik tetikus pada Play, ukur
  `#kanvas` getBoundingClientRect. Kesan sampingan yang diterima: pengguna tanpa tetikus pada 960 × 540 dapat 632 × 355 (dahulu 697 × 392).
- **§J2 campuran audio.** Config sahaja. Juri: muzik −33.1 → −23.0 LUFS, puncak benar +0.2 → −2.1 dBFS, julat 15.2 → 3.6 LU. Jika
  ujian config menyemak julat volum, kemas ujian itu (bukan longgarkan). Rekod D-n dengan angka sebelum/selepas.
- **§J3 muzik berbentuk (pilihan).** Ganti jalan rawak dalam `src/audio/gelung.ts`: motif 2 bar diulang dengan variasi, AABA 8 bar,
  bes pada akar dan kelima, ketukan kompang lembut pada rentak 1 dan 3 memakai fail kompang SEDIA ADA. Tiada fail audio baharu, tiada
  muzik dari penjana AI. Pembina tidak boleh mendengar: bukti = LUFS + spektrum + ujian gelung (bentuk nota tentu, bukan rawak).
- **§J4 petunjuk + tema.** Kini di telefon L1 berkata "Arrow keys lift the house" dan L4 "Q and E to rotate". Kunci baharu EN + BM
  (L1 "Swipe or use the pad to move the house", L4 "Tap the turn buttons to rotate"; BM setara, ditulis gaya BM sedia ada), dipilih
  bila `matchMedia('(pointer: coarse)')` atau input pertama ialah sentuhan. L1 papan kekunci → "Arrow keys move the house". EN sahaja:
  "Steps" → "Shifts" (HUD, kad menang, pilih level); BM kekal "langkah". Teks hanya dalam `src/i18n/*.json`.
- **§J5 senja boleh dibaca.** Kini L1 0.250 / 2.04, L9 0.089 / 1.71, L10 0.074 / 1.66 (purata luminans papan / nisbah p95:p5). Sasaran
  SETIAP level ≥ 0.12 dan ≥ 2.0. Laras `masa_hari` L8 hingga L10 (fail level sedia ada) atau palet `senja` dalam `public/config/game.json`;
  tajuk dan kenduri kekal senja (semak tangkapan). Kaedah: tangkapan kawasan papan sahaja (tanpa HUD), luminans relatif sRGB setiap
  piksel. Jadual 10 level dalam D-n.
- **§J6 kulit + tangkapan.** `pnpm shots` (konfigurasi `tools/shots/`) menulis `docs/media/`: kulit 630 × 500 TANPA butang (tiada Play,
  EN/BM, Sound), latar pagi, rumah di bahu pengusung ±60 % bingkai, "Angkat Rumah" Young Serif besar, satu baris "shift (verb): to move
  house."; semak terbaca pada 315 × 250. GIF L6 kekal tangkapan pertama; diulang selepas J1 + J5; ≤ 3 MB. Imej hanya dari kod game.
- **§J8 teks borang.** Lima medan borang jam sebenar (GitHub repository URL · Game description · Theme interpreation (ejaan hos) · AI usage
  kotak semak · Extent of AI usage) dengan label PRAHANTAR §6.3; tahap **Almost everything - predominantly AI-generated** (kecuali
  pemilik menulis lain); medan AI disclosure halaman projek itch (§6.1: Code, Graphics, Sounds, Text); viewport 1152 × 648 untuk v1.0.1
  dan 1024 × 520 untuk v1.0.0, JANGAN 960 × 540 dengan v1.0.0; buang "declared as **Most**" dari `AI_USAGE.md`; README "5 to 38 reachable
  states" diterangkan sebagai kiraan hingga kedalaman par ATAU diganti kiraan penuh 7 hingga 40 (pilih satu, sahkan dengan `tools/selesai.ts`).
  Kekalkan baris jadual `| Short description or tagline (**EN**) | … |` diikuti terus baris `| Classification` (penanda `hantar.json`).
  Teks: tiada "play-tested", "players said" atau bilangan pemain; jangan dakwa bacaan "pindah rumah" satu-satunya/pertama; jangan sebut
  nama game lain; jangan dakwa "shift house" English Malaysia; tiada URL/token pementasan. `gilap` gaya + `legasi semak --kandidat` rc 0.
- **§J9 tertib P12.** Teks untuk pemilik (`HANTAR.md` §5, `NEXT.md`): selepas hantar, balas URL itch; mesin mengomit pautan ke README
  DAHULU, kemudian baru menanda entri dihantar (status itu membekukan repo di gilap).
- **§J7 beku v1.0.1.** CHANGELOG `1.0.1` (senarai J yang siap), tag `v1.0.1` + push, `pnpm zip v1.0.1` + `pnpm zip:semak`, e2e penuh
  (`~/ops/autopilot/bin/ujian-pelayar.sh pnpm e2e`, WebKit iPhone 13 + Chromium), sha256 + bait baharu dalam `docs/HANTAR.md` dan README
  (jadual ujian, lencana tag, ayat "since the v1.0.0 tag"), salin zip ke FILE DROP sebagai `game-off-2026-angkat-rumah-web-v1.0.1.zip`
  (zip v1.0.0 kekal sebagai sandaran). Kemudian `entri.py beku` semula. Selepas 1 Dis 05:37 MYT tiada perubahan kod (gerbang menolak).

**Garis potong (D-AP65: tiada langkah tak boleh undur berjalan sendiri):** J yang tidak hijau sebelum 30 Nov 12:00 MYT = undur perubahan
itu, rekod D-n, teruskan ke J7 dengan yang sudah siap. J7 tidak hijau sebelum 1 Dis 05:37 MYT = zip v1.0.0 kekal pakej hantar
(viewport 1024 × 520), catat dalam `ringkasan` dan NEXT.md. Tarik diri, membuang entri atau menghantar = pemilik sahaja.

**Rujukan (jangan bina apa yang sudah ada):** pindaan ini pembetulan config/CSS/teks dalam kod sedia ada; tiada pustaka diperlukan.
Ukuran kenyaringan = `ffmpeg` penapis `ebur128` (LGPL, sudah di hos, alat bukan kebergantungan repo). Tiada carian OSS lain: tiada
masalah baharu untuk dipakejkan.

## Keputusan pemilik dan saluran

| # | Perkara | Menyekat? | Saluran | Lalai bila diam |
|---|---|---|---|---|
| S1 | Tajuk | tidak | jawapan flag mana-mana / nota | **Angkat Rumah** |
| S2 | Rupa (tangkapan tajuk + L3) | ya, oleh pelari | kad ⏸ rupa pelari selepas P3 (projek pameran); **dijawab 7 Nov: "ok, teruskan rupa ini"** | rupa pembina diteruskan selepas `reka_pemilik_hari` pelari (3 hari; PRD menyebut 7, pelari memendekkannya, jadual lebih longgar) |
| S3 | Seronok: teruskan atau tarik diri | tidak | notify P7 (Telegram), **dihantar 7 Nov (D-40)**; tarik diri = `batal 1439` | teruskan |
| S4 | Suara pemilik (FILE DROP sebelum 20 Nov) | tidak | NEXT.md + notify P7 menyebutnya; **ditutup 20 Nov tanpa suara (D-44)** | tiada suara: sintesis/CC0; borang AI ikut D16 |
| S5 | Repo awam | **ya** | baris P11 Siapa = pemilik → TERSEKAT → flag AP-T | tiada lalai; entri tidak sah tanpanya |
| S6 | Akaun itch + hantar | **ya** | baris P12 Siapa = pemilik → TERSEKAT → flag AP-T | tiada lalai |

## Rujukan (keputusan "jangan bina apa yang sudah ada")

Carian 7 Nov 2026 (`gh search repos`, ikut bintang): "sokoban puzzle typescript canvas" dan "grid puzzle solver typescript" = 0 hasil;
"sokoban typescript" = 1 repo kecil berlesen GPL-3.0 (pelan tindakan sahaja, tidak disalin); "puzzle game vite canvas" = 0. Keputusan: **tiada yang diguna terus.** Mekanik rumah 4×2 dengan petak kaki/lantai dan pusing sekitar bucu ialah khusus
PRD §4.2; enjin sokoban umum (satu petak, tolak kotak) tidak mempunyai model tapak berbilang petak, dan PRD D9 menolak enjin game. Yang
diguna: **Vite (MIT), Vitest (MIT), Playwright (Apache-2.0), TypeScript (Apache-2.0)** sebagai alat; SFX/muzik **Kenney (CC0)** dan
OpenGameArt CC0 (P5). BFS penyelesai ialah algoritma buku teks (~100 baris), tidak wajar dipakej. Light rules jam membenarkan templat
dan starter; scaffold `pnpm create vite --template vanilla-ts` (MIT) dibenarkan dan diisytihar dalam README.

## Perlu pemilik (ringkas)

- **Sekarang:** jadikan repo awam (P11, `docs/AWAM.md`). Tanpanya tiada J boleh berjalan dan entri tidak sah.
- Main game 10 minit di telefon; PJ1 (mekanik kedua, PRAHANTAR §5.3) hanya melalui baris `buat` pemilik sendiri. Diam = tiada PJ1, v1.0.1.
- Hantar di itch dengan teks + tetapan PRAHANTAR §6 (P12): viewport 1152 × 648 dengan v1.0.1, tahap AI "Almost everything".
- Nilai ≥ 30 game sendiri 2 hingga 8 Dis.

Sejarah (sudah lepas):

- S6 join jam di itch dengan log masuk GitHub sebelum 14 Nov (pemilik sendiri).
- S5 putuskan repo awam sebelum 28 Nov (menyekat P11).
- S6 muat naik dan hantar di itch 28 hingga 29 Nov (menyekat P12).
- Pilihan: suara "satu, dua, tiga, angkat" dan "sampai" ke FILE DROP sebelum 20 Nov.
- Selepas hantar: nilai 40 hingga 60 game sendiri 2 hingga 8 Dis.

## Undur keseluruhan

PRD §7: hentikan kontena pementasan dan buang router; repo kekal private;
`python3 ~/hackathon/entri.py status 2026-game-off-2026-github-tema-shift tarik_diri`.
