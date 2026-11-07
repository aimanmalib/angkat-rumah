# angkat-rumah: peraturan dan perangkap (bukan keadaan)

Entri Game Off 2026 "Angkat Rumah". Sumber kebenaran: `docs/PRD-game-off-2026.md` (baca sahaja; keputusan §5 D1 hingga D21 tidak
dibuka semula) dan `docs/PELAN-game-off-2026.md` (blok ⭐ = keadaan semasa). Keputusan teknikal: `docs/02-DECISIONS.md`.
Langkah seterusnya: `NEXT.md`.

## Peraturan

- Node 22 (nvm) + pnpm. Gerbang tempatan sebelum komit: `bash scripts/gerbang-ujian.sh`.
- Teks UI HANYA dalam `src/i18n/en.json` + `ms.json` (kunci sama; ujian pariti). Nilai yang berubah dalam `public/config/game.json`
  (dibaca semasa runtime, disemak `semakConfig`) atau `levels/*.json`. Kod membaca; kod tidak menyimpan.
- `src/rules/` tulen: tiada DOM, tiada `window`. Par level ditulis `pnpm levels:par`, bukan tangan.
- Seni arah PRD §4.4 hanya dalam `src/render/seni/`, dicipta pertama kali dalam P3 (pintu rupa pemilik). Sebelum itu, lukisan kelabu
  di `src/render/`.
- Tiada rangkaian semasa runtime (D18): tiada CDN, fon luar, analitik, LLM. `fetch` hanya laluan relatif dalam bundel. Satu-satunya
  pautan luar = kad tradisi, disenaraikan dalam config `tradisi` (gerbang membenarkan tepat senarai itu, D-29).
- `vite.config.ts` `base: './'` (zip itch + laluan token pementasan). `dist/` paling besar `had_dist_bait` dalam config (1.5 MB).
- Imej dalam repo hanya keluaran `pnpm shots` dalam `docs/media/`. Seni ialah kod.
- Audio: fail dalam `public/audio/` hanya CC0 (Kenney/OpenGameArt) yang tersenarai dalam `CREDITS.md` (pek, URL, fail asal); nama →
  fail dalam config `audio.sfx`. Kokok ayam dan gelung muzik dijana kod (`src/audio/gelung.ts` tulen). `AudioContext` dibuka hanya
  dalam isyarat pengguna (`buka`); bunyi diputuskan `bunyiPeralihan` tulen, bukan dalam DOM.
- Komit kecil (paling banyak 1,500 baris tambah, lockfile dikecualikan); jangan squash (sejarah = bukti jam).

## Larangan (PRD + arahan projek)

- Jangan ikat kekunci Shift (D4: Sticky Keys Windows).
- Jangan `filter: blur` atau `backdrop-filter` (WebKit crash bila beranimasi).
- Jangan sebut nama game lain dalam teks (D17); jangan dakwa "shift house" ialah English Malaysia.
- Jangan jadikan repo awam, jangan sentuh itch, jangan letak token/URL pementasan dalam repo (repo menjadi awam 28 Nov).
- Tiada ciri baharu selepas tag `v1.0.0` (D15).

## Perangkap

- TypeScript dipin `~6.0`: TypeScript 7 belum disokong `typescript-eslint` (peer `<6.1`). Lihat D-1 dalam `docs/02-DECISIONS.md`.
- Ujian Node membaca fail melalui `new URL('../x', import.meta.url)`, bukan laluan mutlak (Depot CI = klon lain).
- Ujian pelayar di hos: `~/ops/autopilot/bin/ujian-pelayar.sh <arahan>`; WebKit iPhone 13 untuk apa-apa aduan telefon.
