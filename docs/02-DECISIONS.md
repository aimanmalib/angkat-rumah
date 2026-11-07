# Keputusan (02-DECISIONS)

PRD §5 (D1 hingga D21) ialah keputusan pemilik dan tidak diulang di sini. Fail ini merekod keputusan TEKNIKAL pembina, bernombor
`D-n` supaya tidak bertembung dengan PRD. Nota: PRD menyebut `docs/02-KEPUTUSAN.md`; pagar rumah mengenali nama `02-DECISIONS.md`.

| # | Tarikh | Keputusan | Sebab | Undur |
|---|---|---|---|---|
| D-1 | 7 Nov 2026 | TypeScript dipin `~6.0` (bukan 7.x terbaru) | `typescript-eslint` 8.x meminta peer `typescript <6.1`; TS 7 memecahkan lint | naik ke 7.x bila `typescript-eslint` menyokongnya |
| D-2 | 7 Nov 2026 | Rangka ditulis tangan mengikut bentuk templat `vanilla-ts` Vite, bukan `pnpm create vite` | fail sedikit dan terkawal; tiada aset contoh templat untuk dibuang | tiada |
| D-3 | 7 Nov 2026 | `public/config/game.json` dimuat semasa runtime dengan `fetch('./config/game.json')` relatif dan disahkan `semakConfig` | pemilik boleh mengubah nilai tanpa membina semula; laluan relatif berfungsi di bawah subfolder itch dan laluan token | import JSON semasa binaan jika `fetch` bermasalah dalam iframe itch |
| D-4 | 7 Nov 2026 | Had saiz `dist/` dibaca dari `had_dist_bait` dalam config oleh `scripts/gerbang-ujian.sh` | satu tempat untuk had PRD D19 | tiada |
| D-5 | 7 Nov 2026 | `tsconfig.app.json` (pelayar, `src/`) dan `tsconfig.node.json` (alat, config, `tests/`, `tools/`) berasingan | kod permainan tidak boleh memakai API Node secara tidak sengaja | tiada |
| D-6 | 7 Nov 2026 | `tools/*.ts` dijalankan dengan `tsx` (MIT), bukan Node type-stripping | type-stripping Node 22 memerlukan sambungan `.ts` dalam setiap import dan tiada `enum`; `tsx` memakai esbuild yang Vite sudah bawa | Node `--experimental-strip-types` bila repo menulis import dengan sambungan |
| D-7 | 7 Nov 2026 | Penyelesai tulen hidup dalam `src/rules/penyelesai.ts` (PRD §4.7); `tools/selesai.ts` hanya CLI (baca `levels/`, tulis `par`) | ujian vitest dan CLI memanggil kod yang sama; tiada I/O dalam `src/rules/` | tiada |
| D-8 | 7 Nov 2026 | Graf keadaan penyelesai: Q dan E ialah SATU tepi (tapak sama, PRD §4.2); "bilangan penyelesaian par" mengira laluan keadaan; jarak kembali (gerbang §4.6 "≤ 3") diukur atas SEMUA level termasuk keadaan menegak, dengan BFS berbilang punca dari keadaan atas laluan par (graf tak berarah kerana gerak boleh diundur) | tanpa ini L8 "≤ 3 penyelesaian" berganda setiap pusingan; jarak kembali yang mengabaikan pusingan menyembunyikan jalan mati | tiada |
| D-9 | 7 Nov 2026 | Format level: `S` dan `G` dalam `baris` WAJIB sepadan `mula`/`sasaran` (`semakLevel`); jangkar dibaca sebagai tanah; `masa_hari`, `konsep` dan julat par setiap level dikunci dalam `tests/levels.test.ts` dari jadual PRD §4.6 | satu sumber kebenaran untuk kedudukan; pembina level mendapat ralat jelas | tiada |
