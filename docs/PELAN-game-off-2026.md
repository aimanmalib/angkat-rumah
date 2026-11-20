# PELAN: Angkat Rumah, entri Game Off 2026 (tema SHIFT)

> Perancang autopilot #1437, 7 Nov 2026. Sumber kebenaran = `docs/PRD-game-off-2026.md` (peringkat 3, diluluskan pemilik
> `sahkan bina`). PELAN ini memecah PRD §9 kepada potongan; **ia tidak mengubah keputusan PRD §5 atau gerbang PRD**. Setiap potongan
> merujuk bahagian PRD. Rujukan luar repo (baca, jangan salin ke repo): `~/PASTE-GAME-OFF-2026-FABLE.md`, `~/PASTE-GAME-OFF-2026-FAKTA.md`,
> `~/hackathon/entri/2026-game-off-2026-github-tema-shift/`.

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

- **P0 hingga P3 ✅ (7 Nov).** Rangka, enjin peraturan + penyelesai, pemapar + input + aliran, pementasan nginx + e2e asap, seni §4.4
  dalam `src/render/seni/` + skrin tajuk. Butiran: sejarah git dan `docs/02-DECISIONS.md` D-1 hingga D-23. **S2 dijawab pemilik 7 Nov
  ("ok, teruskan rupa ini")**: arah visual kekal.
- **P4a ✅ (7 Nov).** L4 hingga L10 dalam `levels/`, par ditulis `pnpm levels:par` (jumlah 128), syarat §4.6 hijau (`pnpm test`); corak D-24.
- **P4b ✅ (7 Nov, sesi cloud).** Pilih level, Langkau D7, simpanan D14, kad kenduri + adegan kenduri, kad tradisi 3 sumber
  (D-26 hingga D-31; baikan penyemak: susun atur kenduri ikut kawasan kelihatan).
- **P5 ✅ (7 Nov, sesi cloud).** Audio CC0 Kenney + kokok/gelung dijana kod, tetapan dari jeda (D-32 hingga D-34).
- **P6 ✅ (7 Nov, hos).** Juice §4.4 dalam `src/render/gerakan.ts` tulen (D-35): tween gerak 120 ms / pusing 180 ms + goyang 3°,
  debu di kaki, menang (rumah diturunkan, pengusung berkumpul, lampion naik, konfeti daun), kad menang rendah muncul selepas tunda;
  kurangkan gerakan = keadaan akhir tanpa zarah; semua nilai dalam config `juice`. Prestasi (D-36): DPR maks 2 + cache lapisan tetap
  (WebKit hos 15.5 → 31 fps rAF), gerbang kos bingkai median ≤ 8 ms / p95 ≤ 16 ms, Chromium rAF ≥ 50; Fast 3G tajuk 1.8 hingga 2.0 s
  (D-37, `public/awal.js`). e2e H4 (`e2e/h4.spec.ts`: swipe, jeda, senyap, bahasa, skrin penuh, letterbox, tiada ralat konsol) +
  prestasi; 5/5 berturut WebKit iPhone 13 + Chromium melalui `ujian-pelayar.sh`. Kad tradisi dibanding FAKTA §8: Bugis ditukar ke
  artikel FAKTA, bayanihan kekal Wikipedia kerana D17 (D-38). Pementasan dideploy semula dengan versi ini.
  Baikan penyemak P6: petunjuk disembunyikan (ruang kekal) semasa kad menang, supaya kad tidak memotongnya di desktop (D-39; e2e
  `h4.spec.ts` menyemak kotak kad tidak bersilang petunjuk kelihatan, saiz peranti + 1440 × 900, kedua-dua enjin).
- **P7 ✅ (7 Nov, hos).** Gerbang seronok S3: pementasan = HEAD P6 (`0dfcb70`), e2e 16/16 terhadap pementasan hidup; SATU notify
  dihantar 7 Nov 18:33 UTC (D-40).
- **P9 ✅ (7 Nov, hos), dibuat sebelum P8 (D-41).** `pnpm shots` (`tools/shots/`) menulis `docs/media/`: kulit 630×500, 5 tangkapan
  1280×720, GIF 10 s L6 (2.3 MB). README penuh, `docs/HANTAR.md` (teks itch EN + BM, borang AI **most**, topik D21), `docs/AWAM.md`.
  gilap gaya lulus (README, CREDITS, HANTAR, AWAM); `gilap topik` lima topik D21 lulus; `legasi semak` bahan kit rc 0 (`docs/` penuh
  rc 2 pada istilah generik PRD, dilepaskan "paten tidak" P11). Bahan di FILE DROP untuk pemilik baca.
- **P8 ✅ (20 Nov, hos).** Tetingkap S3/S4 tamat tanpa maklum balas atau suara untuk game ini: S3 = teruskan, S4 = tiada suara (SFX
  Kenney CC0 + sintesis kekal, borang AI **Most**), level tidak ditala (syarat §4.6 hijau). Pembetulan ujian: penapis ralat CSP
  tangkapan WebKit disatukan dalam `e2e/ralat.ts` (`langkau.spec` merah terhadap pementasan sebelum ini). e2e terhadap pementasan 28/28
  ujian fungsi lulus; prestasi tidak diukur semula kerana beban hos (D-44). Rupa tidak berubah: `pnpm shots` tidak perlu diulang.
- **P10 ✅ (20 Nov, hos).** Tag `v1.0.0` = `96f290f` ditolak. `pnpm zip v1.0.0` → `dist/angkat-rumah-web.zip` (eksport bersih tag,
  OFL di sebelah fon, sha256 boleh diulang), `pnpm zip:semak` lulus 14/14 dari subfolder bersarang tanpa 404; sha256 dalam
  `docs/HANTAR.md`; zip di FILE DROP (D-45). e2e prestasi masih tidak bermakna kerana beban hos; kod pemapar tidak berubah sejak D-36.
- **Gilap akhir ✅ (20 Nov, penyelaras).** Lorong `readme` digabung `6bb5f6a` tanpa konflik: README juri + `README.ms.md`, logo SVG
  `docs/readme/`, fail komuniti (CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, CHANGELOG, templat isu/PR). Ayat "play-tested the game on a
  phone" dibuang dari teks itch dalam `docs/HANTAR.md` supaya sama dengan README (D-46). `semak_hantar` = satu GAGAL sahaja (repo
  PRIVATE, langkah pemilik P11); tiada deploy (dokumen sahaja). Entri dibekukan `entri.py beku`.
- **Seterusnya P11 (pemilik, 28 Nov):** repo awam ikut `docs/AWAM.md`; pembina menyemak `gh repo view … --json visibility` sahaja.
  Kemudian P12 (pemilik hantar di itch, 28 hingga 29 Nov) dan P13. Tiada ciri baharu selepas tag (D15); pepijat = `v1.0.1` (D-45).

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
| P11 | **Pemilik menjadikan repo awam** ikut `docs/AWAM.md` (S5: `ya paten v2` atau "repo game-off awam"). Pembina: bila sampai giliran, `gh repo view aimanmalib/angkat-rumah --json visibility`; `PUBLIC` = tanda ✅; jika tidak = TERSEKAT dengan langkah AWAM.md dalam bahasa biasa | §8, S5, D11 | pemilik | 28 Nov | `gh repo view` visibility PUBLIC | ⬜ |
| P12 | **Pemilik muat naik zip dan hantar di itch** ikut `docs/HANTAR.md` (S6: log masuk GitHub, join jam sebelum 14 Nov). Pembina: tiada URL itch dalam jawapan = TERSEKAT; ada URL = `python3 ~/hackathon/entri.py status 2026-game-off-2026-github-tema-shift dihantar --url-projek <url>`, isi pautan "Play on itch" dalam README (teks sahaja, selepas tag) | §8, S6 | pemilik | 29 Nov | entri.json status `dihantar` + url | ⬜ |
| P13 | [hos] Selepas hantar: SATU `~/bin/notify.sh` peringatan pemilik menilai 40 hingga 60 game pada 2 hingga 8 Dis (rating oleh AI dilarang); kemas NEXT.md | §9 P13 | agen | 29 Nov | notify rc 0; NEXT.md | ⬜ |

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

- S6 join jam di itch dengan log masuk GitHub sebelum 14 Nov (pemilik sendiri).
- S5 putuskan repo awam sebelum 28 Nov (menyekat P11).
- S6 muat naik dan hantar di itch 28 hingga 29 Nov (menyekat P12).
- Pilihan: suara "satu, dua, tiga, angkat" dan "sampai" ke FILE DROP sebelum 20 Nov.
- Selepas hantar: nilai 40 hingga 60 game sendiri 2 hingga 8 Dis.

## Undur keseluruhan

PRD §7: hentikan kontena pementasan dan buang router; repo kekal private;
`python3 ~/hackathon/entri.py status 2026-game-off-2026-github-tema-shift tarik_diri`.
