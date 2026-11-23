# PELAN: pakej juri v2 (R5 AI_USAGE.md) untuk Angkat Rumah

> Projek autopilot `angkat-rumah-ai-usage`. Perancang #3599, 23 Nov 2026. Sumber ayat: `sesi-pembina:hackathon-pakej-seragam`.
> Entri Game Off 2026 (tutup Rab 2 Dis 05:37 MYT). PELAN ini dokumen sahaja; ia TIDAK mengubah `v1.0.0`, zip, atau PRD.

## Matlamat (bahasa pemilik)

Semakan hantar mahu repo game ada satu fail **AI_USAGE.md** yang menerangkan dengan jujur bagaimana AI dipakai untuk membina game ini.
Kandungannya sudah ada dalam README ("How AI is used"); fail ini menjadikannya satu dokumen yang juri boleh buka terus. LICENSE di akar
sudah ada dan tidak berubah.

## Fakta diukur perancang (23 Nov 2026; pembina TIDAK perlu mengukur semula)

- `cd ~/gilap && python3 -m gilap fasa ~/angkat-rumah` → rc 0, fasa `bina` (tidak beku).
- `cd ~/hackathon && python3 semak_hantar.py 2026-game-off-2026-github-tema-shift --json`:
  `repo:ai_usage` = **AMARAN** "piawai v2 belum wajib: R5: tiada dalam repo (calon AI_USAGE.md, docs/AI_USAGE.md)";
  `repo:lesen` = LULUS "R6: ada: LICENSE"; `repo:pengisytiharan_ai` = LULUS (README "AI disclosure"); `repo:keterlihatan` = GAGAL
  (repo private; langkah pemilik P11 projek `game-off-2026-angkat-rumah`, BUKAN projek ini). Pakej v2 wajib dari 30 Nov.
- Semakan R5 (`semak_hantar.repo_v2`) = KEWUJUDAN fail sahaja; isi tetap mesti benar (juri membacanya, dan borang itch = "Most").
- `cd ~/gilap && python3 -m gilap readme ~/angkat-rumah` → rc 0 (mesti kekal rc 0 selepas README disunting).
- **Kad OG ≤ 300 KB + PREVIEW_BOTS: TIDAK TERPAKAI.** Tiada laman berhos: demo = halaman itch (itch menjana kad pratontonnya sendiri dari
  imej muka depan; `docs/media/cover-630x500.png` = 139,899 bait, sudah < 300 KB); pementasan bertoken `noindex` sengaja tidak awam
  (PRD D12); `semak_hantar` `demo` = LULUS "M1: tiada hos". Tiada `robots`/`og` untuk ditambah. Direkod dalam D-47.

## Rujukan (1b)

Dokumen, tiada perisian. Bentuk ikut amalan biasa fail pengisytiharan AI hackathon (alat · apa AI buat · apa manusia buat · cara semak ·
had), sama dengan repo entri rumah lain yang sudah ada `AI_USAGE.md`. Teks ditulis dari fakta repo ini, bukan disalin.

## Skop

- `AI_USAGE.md` (EN, akar repo).
- README.md "How AI is used" + README.ms.md "Cara AI dipakai": satu ayat memaut `AI_USAGE.md` (dwibahasa).
- `docs/02-DECISIONS.md` baris D-47; `CHANGELOG.md` baris di bawah bahagian belum keluaran (bila bahagian itu wujud; jika tidak, abaikan).

## Bukan skop

Kod game (`src/`, `levels/`, `public/`, `tools/`, `e2e/`), tag atau zip baharu (dokumen sahaja, zip `v1.0.0` tidak berubah, D15),
LICENSE, `docs/HANTAR.md` (tahap borang kekal **Most**), kod `~/hackathon`, `piawai` dalam `hantar.json`, menjadikan repo awam, borang itch.

## Nilai tetap rumah

- Dwibahasa: AI_USAGE.md = EN (sama seperti dokumen awam repo: CREDITS, SECURITY); pautan dalam README EN dan README BM.
- Tiada nilai terkod / UI: tidak terpakai (dokumen sahaja). Jalan undur: buang AI_USAGE.md + ayat pautan (D-47).

## ⭐ MULA DI SINI — keadaan

(Pembina: GANTI blok ini setiap potongan.) **P1 ✅ 23 Nov 2026.** `AI_USAGE.md` di akar + pautan README EN/BM + CHANGELOG +
D-47. Bukti: `semak_hantar` `repo:ai_usage` LULUS "R5: ada: AI_USAGE.md", `repo:lesen` LULUS "R6: ada: LICENSE",
`repo:pengisytiharan_ai` LULUS; `gilap readme` rc 0; `gilap sumbang --gaya AI_USAGE.md` rc 0 (selepas membuang "SHIFT" huruf besar);
`legasi semak --kandidat` rc 0; gitleaks tiada temuan; pagar LULUS. Tiada potongan agen lagi: pelan HABIS. Menjadikan repo awam =
P11 projek `game-off-2026-angkat-rumah` (pemilik), bukan projek ini.
Pemerhatian: gerbang projek mencetak LULUS pada komit pertama walaupun `gilap sumbang --gaya` rc 1 ketika itu (perlu disemak penyelenggara gerbang).

## Kemajuan

| # | Potongan | Siapa | Bukti untuk SIAP | Status |
|---|----------|-------|------------------|--------|
| P1 | [hos] **AI_USAGE.md** di akar (EN, ≤ ~70 baris). Bahagian: *Tools* (Claude Code, model Anthropic Claude; tiada penjana imej/suara/muzik), *What AI made* (kod TypeScript, susun atur level, seni Canvas dalam kod, teks EN + BM, ujian), *What a person did* (idea, kelulusan arah seni dari tangkapan skrin tajuk + level 3, keputusan skop; ayat SAMA dengan README, D-46), *Audio* (SFX CC0 buatan manusia Kenney, kokok + gelung muzik dijana kod; rujuk `CREDITS.md`), *How the work was checked* (penyelesai BFS untuk setiap level `pnpm levels:par`/ujian level, Vitest, Playwright WebKit iPhone 13 + Chromium; sesi semakan AI berasingan sebelum komit), *At runtime* (tiada AI, tiada rangkaian), *Jam form* (tahap **Most**), *Limits* (tiada semakan kod baris demi baris oleh manusia; JANGAN dakwa pemilik menguji di telefon, D-44/D-46). Setiap dakwaan mesti dapat disahkan dari README/CREDITS/`docs/02-DECISIONS.md`/`git log`. TIADA laluan rumah, "autopilot", nama PELAN, nama klien. README.md + README.ms.md: satu ayat memaut `[AI_USAGE.md](AI_USAGE.md)` dalam bahagian AI. `docs/02-DECISIONS.md` D-47 (termasuk "OG/PREVIEW_BOTS tidak terpakai: tiada hos" dan jalan undur). LICENSE tidak diubah. Ganti ⭐ | agen | `semak_hantar … --json`: `repo:ai_usage` dan `repo:lesen` LULUS (petik), `repo:pengisytiharan_ai` kekal LULUS; `gilap readme ~/angkat-rumah` rc 0; `gilap sumbang --gaya AI_USAGE.md` rc 0; `legasi semak --kandidat AI_USAGE.md` rc 0; `gitleaks git --redact` tiada temuan | ✅ |

## Perlu pemilik

Tiada yang menyekat. AI_USAGE.md tidak diterbitkan oleh projek ini (repo masih private; menjadikannya awam = P11 projek
`game-off-2026-angkat-rumah`). Diam = teks ikut fakta README/CREDITS sedia ada dan tahap borang **Most**.
