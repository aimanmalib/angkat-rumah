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
