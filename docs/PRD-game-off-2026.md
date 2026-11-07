# PRD: Game Off 2026 (GitHub, tema SHIFT). Angkat Rumah (repo `angkat-rumah`)

> Ditulis 5 Nov 2026 oleh peringkat 3 sesi pengesahan (Fable 5.1, effort max). Pemilik meluluskannya dengan `sahkan bina game`.
> Pembina: jangan tulis semula PRD ini atau ubah keputusan §5. Salin ke `docs/PRD-game-off-2026.md` dalam repo dan pecahkan jadi
> `docs/PELAN-game-off-2026.md`. Rujukan: `~/PASTE-GAME-OFF-2026-FABLE.md` (jawapan dan sebab), `~/PASTE-GAME-OFF-2026-FAKTA.md`
> (fakta; rujukan § di bawah merujuk fail itu), `~/hackathon/entri/2026-game-off-2026-github-tema-shift/README.md`.

## 0. Fakta pertandingan yang mengikat kerja ini (FAKTA §1 hingga §4)

- Tarikh akhir hantar: 1 Dis 2026 13:37 PST = **2 Dis 2026 05:37 MYT**. Sasaran dalaman: beku kod 26 Nov; bahan hantar siap 27 Nov;
  repo awam 28 Nov; pemilik hantar di itch 28 hingga 29 Nov (penimbal lebih 48 jam).
- Cara masuk: pemilik join jam di itch (log masuk GitHub); kod dalam repo GitHub **awam** pada masa hantar; push sebelum tarikh akhir;
  hantar di itch (push sahaja bukan hantar). Pemilik yang menekan hantar; pembina tidak menyentuh itch.
- Light rules: projek dimulakan semasa jam (repo ini bermula 6 Nov 2026 atau selepasnya); templat dan starter dibenarkan; lesen bebas;
  "any tools and assets", termasuk aset CC0 dan komersial.
- **Polisi AI acara:** pembangunan berbantu AI dibenarkan. Borang hantar bertanya tahap (none, some, most, all) dan untuk apa (kod, seni,
  audio, lain). Tiada syarat kata-kata peserta sendiri, jadi pembina boleh menulis kod, seni (kod), teks halaman dan README. Syaratnya
  kejujuran: jawapan borang dan README mesti sepadan dengan apa yang sebenarnya berlaku (D16).
- Penilaian: undian peserta dalam Overall, Gameplay, Graphics, Audio, Innovation, Theme interpretation; undian tamat 2 Jan 2027 05:37
  MYT. Markah dilaras dengan sqrt(min(1, rating/median)); karma itch menaikkan pendedahan entri yang pemiliknya menilai entri lain.
  Pemilik menilai sendiri (peraturan rumah: rating oleh AI ialah penipuan).
- Data lepas: game pelayar 10/10 di 10 teratas 2025; median rating pelayar 20 lawan 4 muat turun. Pengisytiharan aset AI 2025 tiada
  penalti ketara (p lebih kurang 0.19); 2026 ada penapis semasa rating dengan saiz kesan tidak diketahui.
- Pertembungan hos: autopilot juga membina Meta VR (hantar sebelum 16 Nov). Pelari menggilir akaun; projek ini tidak perlu keutamaan.

Kekangan rumah yang terpakai:

- Repo baharu, berdiri sendiri, **private semasa binaan** (`~/bin/repo-baharu.sh ~/angkat-rumah`), lesen MIT. Tiada kod atau teknik
  dari repo lain selain corak generik (deploy statik, i18n); tiada apa-apa dari `~/legasi/data/rahsia/`. Repo dijadikan awam oleh
  pemilik pada 28 Nov (§9 P11); pembina tidak menjalankan `gh repo edit --visibility public`.
- Lejar paten: `python3 ~/hackathon/entri.py status 2026-game-off-2026-github-tema-shift masuk --repo ~/angkat-rumah` pada P0 (D24).
  Tanda peringkat 3: **paten: tidak** (sebab dalam FABLE §5.4). Sebelum bahan awam: `~/legasi/bin/legasi semak --kandidat <folder bahan>`
  keluar 0; keluar 1 atau 2 = berhenti dan lapor.
- Teks awam (README, deskripsi dan topik repo, teks halaman itch) lulus `~/gilap` gaya dan topik sebelum pemilik membacanya (P9). Tiada
  sengkang panjang, tiada tanda seru, tiada emoji, tiada frasa pemasaran.
- Nilai tetap rumah: BM dan EN dalam fail bahasa; UI bertaraf produk diuji WebKit iPhone 13; nilai yang berubah dalam config atau data;
  modul kecil; keputusan direkod (`docs/02-KEPUTUSAN.md`). Pagar: fail paling panjang 800 baris; CLAUDE.md repo paling panjang 200 baris
  (peraturan dan perangkap sahaja); NEXT.md menyatakan langkah seterusnya.
- Ujian pelayar dalam sesi autopilot melalui `~/ops/autopilot/bin/ujian-pelayar.sh <arahan>`; WebKit Playwright ada di hos. Potongan yang
  memerlukan WebKit atau pementasan (P2, P3, P6, P7, P9 tangkapan) ditanda `[hos]`. Jangan animasikan `filter: blur` atau
  `backdrop-filter` (WebKit crash); game ini kanvas, CSS minimum.
- Node 22 (nvm) untuk Vite; `/usr/bin/node` cron ialah v18, jangan bergantung padanya. CI = Depot `gerbang-pnpm-web.yml` yang dijana
  repo-baharu.sh (lint, test, build). e2e WebKit dijalankan di hos.
- Komit kecil setiap potongan dengan mesej bermakna; jangan squash; README menyebut "built during Game Off 2026" dan hash komit pertama.

## 1. Masalah dan pengguna

**Pengguna 1: penilai jam.** Peserta Game Off, antarabangsa, kebanyakannya desktop Chrome atau Firefox, sebahagian telefon. Mereka
main 3 hingga 5 minit setiap game dan menilai 6 kategori. Mereka mahu buka dan main dalam 10 saat, faham tanpa membaca, satu "aha",
rupa yang disengajakan, bunyi, dan tema yang jelas.

**Pengguna 2: pemilik.** Bukan teknikal, iPhone 13 Safari, 15 hingga 20 minit pada hari ada versi baharu. Penguji dan pemutus gerbang
rupa dan gerbang seronok.

**Masalah yang diselesaikan:** memberi penilai teka-teki 8 hingga 10 minit yang mentafsir SHIFT dengan cara yang tiada dalam 90 idea
LLM dan 126 repo awam 2026 (§3, §7): "shift" ialah pindah rumah, secara literal, seluruh kampung mengangkat rumah panggung.

## 2. Hasil yang diukur

| # | Hasil | Cara ukur | Sasaran |
|---|---|---|---|
| H1 | Build pelayar statik | `pnpm build` menghasilkan `dist/` dengan `index.html` di akar, semua laluan relatif (`base: './'`), tiada permintaan rangkaian selepas muat (semua aset dibundel; tiada CDN, tiada fon luar) | jumlah paling besar 1.5 MB (had keras 3 MB); skrin tajuk dalam 2 s pada WebKit iPhone 13 dan Chromium desktop (Playwright, rangkaian "Fast 3G") |
| H2 | Enjin peraturan tulen dan penyelesai | `src/rules/` tanpa DOM; vitest sekurang-kurangnya 40 ujian (gerak, pusing, kaki dan lantai, air dan titi, sasaran, undo); `tools/selesai.ts` BFS atas setiap `levels/*.json` | 10/10 level boleh selesai; par direkod dalam fail level oleh alat, bukan tangan; syarat setiap level §4.6 lulus dalam `pnpm test` |
| H3 | Minit pertama | penyelesai: L1 par paling banyak 5 dan laluan tunggal; L2 tidak boleh selesai bila peraturan lantai dimatikan; e2e: pemain skrip (anak panah sahaja) menamatkan L1 dalam 10 s | lulus; dan pada P7 pemilik serta seorang lagi faham L1 hingga L3 tanpa bantuan |
| H4 | e2e WebKit dan Chromium | Playwright: tajuk, L1 menang, L2, dengan papan kekunci dan sentuhan (swipe dan butang); tiada ralat konsol; skrin penuh, senyap, jeda, bahasa berfungsi; tiada tatal mendatar; kanvas berskala letterbox | 5/5 lulus berturut melalui `ujian-pelayar.sh` |
| H5 | BM dan EN | `src/i18n/en.json` dan `ms.json`, ujian pariti kunci; lalai EN, auto BM bila `navigator.language` bermula `ms`; togol di tajuk dan tetapan | 100% rentetan UI dalam fail bahasa (ujian grep: tiada literal UI dalam `src/` selain kunci) |
| H6 | Gerbang rupa | tangkapan WebKit iPhone 13 dan desktop: skrin tajuk dan 1 level penuh (L3) menjadi kad keputusan pemilik | pemilik "ok rupa" (diam 7 hari = teruskan) sebelum level 4 hingga 10 dilukis |
| H7 | Audio | sekurang-kurangnya 6 kesan bunyi berbeza dan 1 gelung muzik; buka kunci AudioContext pada gerakan pertama (WebKit); senyap kekal (localStorage) | e2e mengesahkan `AudioContext.state === 'running'` selepas gerakan pertama; `CREDITS.md` ada lesen dan sumber setiap fail |
| H8 | Kit hantar | `docs/HANTAR.md` lengkap (§8), kulit 630×500, 3 hingga 5 tangkapan 1280×720, 1 GIF paling besar 3 MB, `dist/angkat-rumah-web.zip`; README lulus `gilap`; `legasi semak --kandidat` keluar 0 | siap sebelum 27 Nov 2026 |
| H9 | Beku | tag `v1.0.0` sebelum 26 Nov; selepas itu hanya pembetulan pepijat dan teks; zip dijana dari tag | tiada ciri baharu selepas 26 Nov |

## 3. Skop dan bukan skop

Skop (satu game lengkap):

1. Teka-teki grid giliran: rumah 4×2 petak, bergerak 1 petak, pusing 90°, undo tanpa had, mula semula, kiraan langkah dan par, 10 level.
2. Skrin: tajuk (rumah dengan kira-kira 20 pengusung bergoyang, baris kamus, Main, bahasa, bunyi), pilih level (10 kad, dibuka
   berturutan, Langkau ikut D7), level, menang level (langkah dan par, seterusnya), kad penamat (kenduri) dan kad tradisi dengan sumber,
   tetapan (bunyi, skrin penuh, bahasa, kurangkan gerakan).
3. Kawalan: papan kekunci (anak panah atau WASD gerak, Q dan E pusing, Z undo, R mula semula, Esc jeda, M senyap, F skrin penuh),
   sentuhan (swipe gerak; butang skrin pusing kiri, pusing kanan, undo, mula semula, sekurang-kurangnya 44 px), tetikus (butang yang sama;
   D-pad skrin kelihatan pada peranti sentuh dan bila tetikus dipakai).
4. Grafik dilukis kod (Canvas 2D) ikut arah seni §4.4; palet dan masa hari dalam `public/config/game.json`.
5. Audio: SFX CC0 buatan manusia (Kenney, OpenGameArt; muat turun tanpa akaun; lesen disalin ke `CREDITS.md`), gelung muzik (CC0 dahulu;
   sandaran gelung Web Audio pentatonik paling panjang 20 s yang dijana kod), klip suara pemilik jika ada (FILE DROP, sebelum 20 Nov).
6. i18n EN dan BM; simpan kemajuan localStorage (try/catch; tanpa storan tetap berfungsi).
7. Hos pementasan noindex untuk pemilik (D12) dan pembungkusan zip untuk itch.
8. Kit hantar §8: README, CREDITS.md, LICENSE, `docs/HANTAR.md`, `docs/AWAM.md`.

Bukan skop (tulis dalam README sebagai "deliberately out of scope"): editor level UI; penjanaan level semasa runtime; fizik masa nyata;
ayam atau haiwan bergerak (v1 statik); papan markah dalam talian; akaun; analitik; multipemain; cerita atau dialog; aplikasi mudah alih;
imej dijana AI (semua seni ialah kod); LLM atau 9router semasa runtime; lebih daripada 10 level; muat naik ke itch atau post komuniti
(pemilik sahaja); menjadikan repo awam (pemilik sahaja); apa-apa ciri selepas beku 26 Nov.

## 4. Spesifikasi permainan (pembina mengikut, tidak mereka semula)

### 4.1 Grid dan entiti

- Grid paling besar 12 lajur × 9 baris. Kanvas asas 960×540 (16:9), petak 60 px pada asas, berskala letterbox ke viewport, sedar DPR.
- Jenis petak (aksara fail level): `.` tanah; `#` halangan tinggi (`P` kelapa, `T` tiang, `H` rumah jiran ialah varian lukisan `#`);
  `f` pagar (rendah); `c` ayam (rendah); `b` semak (rendah); `~` air; `=` titi; `S` jangkar mula; `G` jangkar sasaran. Jangkar ialah
  petak kiri atas tapak rumah; orientasi mula dan sasaran dalam meta JSON.
- Rumah: tapak 4×2 (mendatar) atau 2×4 (menegak). **Petak kaki** ialah dua lajur hujung (mendatar: lajur 1 dan 4, 2 petak setiap satu;
  menegak: baris 1 dan 4). **Petak lantai sahaja** ialah 2×2 tengah. Pengusung dilukis di petak kaki sahaja.
- Fail level `levels/NN-slug.json`: `{ "id", "nama_kunci" (i18n), "baris": ["....#...", ...], "mula": {"x","y","orientasi"},
  "sasaran": {"x","y","orientasi"}, "par", "konsep": "gerak|straddle|lencong|pusing|air|gabung", "masa_hari": 0..1 }`. Par dikira
  penyelesai dan ditulis oleh `pnpm levels:par`.

### 4.2 Peraturan (tepat; semua dalam `src/rules/`)

- Gerak: seluruh tapak berpindah 1 petak (atas, bawah, kiri, kanan). Sah jika: 8 petak destinasi dalam grid; tiada `#` di mana-mana
  8 petak; **petak kaki** destinasi bukan `f`, `c`, `b` atau `~`, kecuali `=` (titi: kaki boleh). Petak lantai sahaja boleh berada di
  atas `f`, `c`, `b`, `~` dan `=`.
- Pusing: 90° ikut jam (E) atau lawan jam (Q) sekitar pusat tapak. Pusat tapak 4×2 ialah bucu grid; tapak baharu 2×4 berpusat sama
  (dari lajur x..x+3, baris y..y+1 menjadi lajur x+1..x+2, baris y-1..y+2, dan sebaliknya). Sah jika tapak **destinasi** memenuhi
  syarat gerak. Kawasan sapuan tidak diperiksa (D3). Pratonton tapak destinasi (garis putus) dilukis untuk arah yang disorot; tapak
  tidak sah berwarna merah dan tidak bergerak.
- Undo tanpa had (timbunan keadaan), mula semula, kiraan langkah (gerak dan pusing masing-masing 1).
- Menang: tapak sama dengan sasaran (kedudukan dan orientasi; orientasi 180° dikira sama kerana tapak simetri).
- Ayam `c` statik pada v1; bila lantai melintasinya ia berkokok dan berkibar (visual dan bunyi sahaja).
- Penyelesai: keadaan (x, y, orientasi), BFS, had 50 ribu keadaan; keluaran: par, bilangan penyelesaian par, dan "boleh selesai tanpa
  peraturan X" untuk X dalam {lantai atas rendah, pusing, titi} (gerbang konsep §4.6).

### 4.3 Kawalan dan UI

- Papan kekunci seperti §3.3. **Kekunci Shift tidak diikat** (D4). Enter dan Space mengesahkan menu.
- Sentuhan: swipe sekurang-kurangnya 24 px ialah gerak; butang bulat pusing kiri, pusing kanan, undo, mula semula di bar bawah; D-pad
  kiri bawah pada skrin sempit. Sasaran sekurang-kurangnya 44 px, jarak sekurang-kurangnya 8 px. `touch-action: none` pada kanvas.
- HUD: nama level, langkah dan par, butang jeda. Jeda: sambung, mula semula, pilih level, tetapan. Butang **Langkau** (D7) muncul
  selepas 90 s pada level yang sama atau 2 kali mula semula.
- Teks dalam level: hanya petunjuk satu baris pada L1 ("Anak panah untuk mengangkat rumah"), L2 ("Pagar rendah lalu di bawah lantai,
  bukan di bawah kaki"), L4 ("Q dan E untuk memusing"), L5 ("Kaki perlukan titi; lantai tidak"). Semua melalui kunci i18n.

### 4.4 Arah seni (seni ialah kod; tiada imej AI, tiada imej luar)

- Pandangan atas serong: grid segi empat dari atas; objek tinggi dilukis "berdiri" (memanjang ke atas 0.6 petak, bertindih petak di
  atasnya) dengan bayang jatuh lembut ke kanan bawah; objek rendah rata dengan bayang tipis. Ini cara ketinggian dibaca.
- Palet (config, 10 warna): tanah hijau zaitun hangat; corak sawah garis nipis; air teal dengan riak beranimasi perlahan; kayu rumah
  coklat madu; atap kelabu perang; pagar buluh kuning pucat; daun kelapa hijau gelap; batu alas sasaran emas; pengusung dengan warna
  kulit pelbagai dan baju berwarna; langit atau bingkai senja. Masa hari `masa_hari` 0 (pagi, cahaya sejuk) hingga 1 (senja, jingga)
  melalui interpolasi palet; L1 ialah 0.0, L10 ialah 1.0; lampu rumah dan lampion menyala bila melebihi 0.7.
- Rumah: atap dua cerun dilihat dari atas dengan perabung dan sedikit bayang; lantai separa lutsinar (alpha 0.72) supaya objek di bawah
  kelihatan; tiang (titik) di 4 bucu petak kaki; serambi kecil pada satu hujung supaya orientasi jelas.
- Pengusung: 4 kumpulan 3 orang (12 orang) di petak kaki: kepala bulat dan bahu, 2 bingkai kaki bila melangkah, bergoyang sedikit bila
  diam. Skrin tajuk: 20 orang.
- Objek: kelapa (batang dan 6 pelepah dari atas), tiang elektrik (bayang panjang), rumah jiran (versi kecil tanpa pengusung), pagar
  buluh, semak bulat, ayam (badan dan jengger merah), titi papan, batu alas 4 bulatan emas pada petak kaki sasaran.
- Gerakan: gerak 120 ms ease-out; pusing 180 ms dengan goyang 3°; debu kecil di kaki; menang: pengusung berkumpul, lampion naik,
  konfeti daun. "Kurangkan gerakan" mematikan goyang dan zarah.
- Skrin tajuk: rumah di tengah atas 20 pengusung, tajuk besar, baris kamus "shift (verb): to move house.", butang Main, togol bahasa
  (EN, BM) dan bunyi. Tiada teks lain.
- Kad penamat: kenduri (tikar, pinggan, lampion) dan teks pendek (EN, BM) tentang usung rumah Perlis, angkat rumah Bugis, bayanihan
  Filipina, dengan 3 sumber (FAKTA §8) dan pautan repo. Tiada nama game lain.
- Guna skil `frontend-design` untuk tipografi dan komposisi skrin tajuk dan kad. Fon sistem, atau satu fon dibundel dengan lesen OFL.

### 4.5 Audio

- SFX: langkah serentak ("hup" ringan), pagar atau ayam di bawah lantai (kokok dan kibar), pusing (kayu berkeriut), tidak sah (ketuk
  pendek), menang level (kompang 3 ketuk), butang UI, kenduri. Semua CC0 buatan manusia dengan lesen dalam `CREDITS.md`. Jika tiada yang
  sesuai dalam satu potongan, sintesis Web Audio dan isytihar "audio: dijana kod".
- Muzik: gelung paling panjang 20 s, volum rendah, CC0 (Kenney, OpenGameArt) atau pentatonik dijana kod.
- Suara pemilik (jika hadir di FILE DROP sebelum 20 Nov): "satu, dua, tiga, angkat" pada langkah pertama setiap level; "sampai" pada
  menang; normalisasi -16 LUFS, potong senyap, OGG dan MP3 (WebKit).

### 4.6 Sepuluh level (konsep setiap level; pembina mereka susun atur, penyelesai mengesahkan)

| L | Konsep | Syarat gerbang penyelesai | masa_hari |
|---|---|---|---|
| 1 | gerak lurus | par paling banyak 5; hanya 1 arah sah dari mula | 0.0 |
| 2 | melintasi pagar (straddle) | par paling banyak 8; tidak boleh selesai bila lantai dilarang atas `f` | 0.1 |
| 3 | lencong halangan tinggi, ayam di bawah lantai | par 6 hingga 12 | 0.2 |
| 4 | pusing di lorong sempit | tidak boleh selesai tanpa pusing; par paling banyak 12 | 0.3 |
| 5 | air dan titi | tidak boleh selesai tanpa titi; par paling banyak 14 | 0.45 |
| 6 | straddle dan pusing | kedua-dua diperlukan; par 10 hingga 18 | 0.55 |
| 7 | dua anak sungai, satu titi: susunan | par 12 hingga 22 | 0.65 |
| 8 | labirin pagar | par 14 hingga 26; paling banyak 3 penyelesaian par | 0.75 |
| 9 | pusing berulang dan air | par 16 hingga 30 | 0.88 |
| 10 | gabungan, panjang | par 24 hingga 40 | 1.0 |

Gerbang tambahan: dari setiap keadaan yang boleh dicapai, jarak kembali ke laluan par paling jauh 3 langkah (tiada jalan mati yang
menghukum). Jumlah par L1 hingga L10 paling banyak 180 (lebih kurang 8 hingga 10 minit).

### 4.7 Teknologi dan struktur

- Vite, TypeScript, Canvas 2D, pnpm, vitest, Playwright (WebKit iPhone 13 dan Chromium desktop), ESLint asas. Tiada enjin game, tiada
  rangka kerja UI.
- `src/rules/` (keadaan, gerak, pusing, sah, menang, undo, penyelesai); `src/render/` (kanvas, palet, sprite kod, animasi); `src/audio/`;
  `src/ui/` (skrin, HUD, input); `src/i18n/`; `levels/*.json`; `public/config/game.json` (palet, masa, had langkau, saiz grid);
  `tools/` (penyelesai CLI, par, tangkapan, GIF, zip); `docs/` (PRD, PELAN, 02-KEPUTUSAN, REKA, HANTAR, AWAM); `tests/`.
- Skrip `package.json`: `dev`, `build`, `test` (vitest dan penyelesai semua level), `e2e`, `levels:par`, `shots` (kulit, tangkapan, GIF
  melalui Playwright dan ffmpeg), `zip` (termasuk semakan zip: buka, layan dari subfolder, muat tanpa 404).

## 5. Keputusan (sudah diputuskan; sebab; undur)

| # | Keputusan | Sebab | Undur |
|---|---|---|---|
| D1 | Teka-teki grid giliran, bukan masa nyata | boleh disahkan mesin (penyelesai); pembina AI tanpa tangan; undo menjadikan game tidak pernah "tidak adil" | tiada (teras) |
| D2 | Tapak 4×2; kaki di dua hujung; tengah lantai sahaja | peraturan "rendah lalu bawah lantai" memerlukan petak tanpa kaki; 4×2 cukup kecil untuk grid 12×9 dan pusingan bermakna | 6×2 jika L8 hingga L10 terlalu sempit (config dan level) |
| D3 | Pusing: hanya tapak destinasi diperiksa | peraturan mudah dibaca; sapuan ialah kes tepi yang mengelirukan | tambah semakan sapuan hanya jika penguji mengadu "tembus" |
| D4 | Kekunci Shift tidak diikat | 5 kali Shift membuka Sticky Keys Windows (FAKTA §7) | tiada |
| D5 | Tajuk lalai "Angkat Rumah"; baris EN "The whole village lifts a house. You steer it." | nama Shift-sesuatu tenggelam; istilah Bugis sahih; selari laungan | pemilik S1 |
| D6 | Seni ialah kod; palet config; atas serong; lantai separa lutsinar | keputusan pemilik go A; ketinggian dibaca melalui bayang dan objek berdiri | siluet dua warna jika gerbang rupa gagal 2 kali |
| D7 | 10 level dibuka berturutan; Langkau selepas 90 s atau 2 mula semula | penilai tidak boleh terperangkap; sempat melihat penamat | ambang dalam config |
| D8 | Audio CC0 manusia dan suara pemilik (pilihan); sintesis sebagai sandaran | kategori Audio; kejujuran borang AI | tiada |
| D9 | Vite, TS, Canvas 2D, tiada enjin | bundel kecil, ujian unit mudah, WebKit stabil | Phaser hanya jika iPhone bawah 50 fps selepas pengoptimuman |
| D10 | Penyelesai dalam `pnpm test` dengan syarat setiap level | gerbang mesin untuk reka bentuk level oleh AI | tiada |
| D11 | Repo baharu private `aimanmalib/angkat-rumah`, MIT; awam oleh pemilik 28 Nov | syarat jam, dasar paten v2 (paten: tidak), larangan repo awam sebelum keputusan pemilik | tarik diri = repo kekal private |
| D12 | Pementasan `https://angkatrumah.cdcd.my/<token 24 aksara>/` statik (nginx kecil, corak deploy ruang-vr), `X-Robots-Tag: noindex`, `Cache-Control: no-store` pada `index.html`, tiada pautan di mana-mana; rekod DNS melalui token CF portal (akaun utama; perancang menyenaraikan laluan token dalam `rahsia_benar`); `dig +short` menjawab sebelum router traefik ditambah; config nginx yang berubah = `up -d --force-recreate` | pemilik main di iPhone; "jangan jadikan awam" | GitHub Pages hanya selepas repo awam, jika pemilik mahu |
| D13 | EN lalai; BM auto ikut `navigator.language`; togol | penilai antarabangsa; nilai tetap pertama | tiada |
| D14 | Kemajuan di localStorage (try/catch) | tiada akaun | tiada |
| D15 | Beku 26 Nov (`v1.0.0`); zip dari tag; pembetulan sahaja selepas itu | penimbal 4 hari; itch pernah 429 | tiada |
| D16 | Borang AI: tahap **most** jika ada kandungan buatan manusia dalam game (suara pemilik atau SFX CC0 manusia) dan pemilik mengarah serta menguji; **all** jika tiada; bidang kod dan seni (dan teks). README "How it was made": siapa buat apa, jujur, 6 baris | polisi acara; peraturan pemilik; 2025 tiada penalti ketara | pemilik S4 |
| D17 | Kad tradisi dengan 3 sumber; tiada dakwaan "shift house" ialah English Malaysia; tiada nama game lain | FAKTA §6, §8 | tiada |
| D18 | Tiada rangkaian, analitik atau LLM semasa runtime | iframe itch; privasi | tiada |
| D19 | Paling besar 1.5 MB; sasaran 60 fps iPhone 13 (ukur rAF dalam e2e, minimum 50) | muat pantas | tiada |
| D20 | Paling banyak 16 potongan; gerbang rupa P3, gerbang seronok P7 | masa pemilik dan kuota | tiada |
| D21 | Topik repo: `game-off-2026`, `game-jam`, `puzzle-game`, `html5-game`, `malaysia` (lulus `gilap topik`) | kebolehjumpaan | tiada |

## 6. Soalan untuk pemilik (hanya yang mengubah kerja) dan jawapan lalai

| # | Soalan | Lalai bila diam | Bila dan saluran |
|---|---|---|---|
| S1 | Tajuk: Angkat Rumah, Usung Rumah, atau lain? | **Angkat Rumah** | P0 (tidak menyekat; boleh ditukar hingga P9) |
| S2 | Rupa: tangkapan L3 dan tajuk ok? | teruskan rupa pembina selepas 7 hari | P3 kad keputusan (pameran) |
| S3 | Seronok: teruskan atau tarik diri selepas 5 level? | teruskan selepas 7 hari | P7 kad keputusan |
| S4 | Suara pemilik ada? (FILE DROP sebelum 20 Nov) | tiada: sintesis atau CC0; borang "all" jika tiada kandungan manusia lain | P8 (tidak menyekat) |
| S5 | Repo awam: `ya paten v2` atau "repo game-off awam" | tiada lalai: tanpa baris ini P11 menyekat dan entri tidak boleh dihantar | P11 (pemilik, menyekat) |
| S6 | Akaun itch: log masuk GitHub, join jam | pemilik buat sendiri sebelum 14 Nov | P12 (pemilik, menyekat) |

## 7. Risiko dan undur

| Risiko | Kesan | Tangani atau undur |
|---|---|---|
| Level membosankan walau sah | Gameplay rendah | gerbang P7; variasi konsep §4.6; had par; tarik diri jika pemilik kata tidak |
| Rupa "programmer art" | Graphics rendah, kulit lemah | arah seni §4.4; gerbang rupa; undur siluet |
| Ketinggian tidak terbaca (apa rendah, apa tinggi) | kekeliruan minit pertama | objek tinggi berdiri dan bayang; lantai lutsinar; pratonton merah; petunjuk L2 |
| Sentuhan iPhone: swipe bertembung tatal atau zum | tidak boleh main di telefon | `touch-action: none`; viewport tanpa zum; e2e WebKit |
| Audio senyap di WebKit | Audio rendah | buka kunci pada gerakan pertama; OGG dan MP3; e2e H7 |
| Zip itch salah (laluan mutlak, index bukan di akar) | "game tidak dimuat" | `base: './'`; semakan zip dalam `pnpm zip` |
| Kuota dan pertembungan Meta VR | lewat | penimbal: beku 26, hantar 28 hingga 29; skop kecil |
| Pemilik tidak jawab S5 | entri tidak sah | kad P11 dibuka 7 hari sebelum 28 Nov; peringatan entri T-N; tarik diri jika tiada |
| Cakera hos | deploy gagal | `df -h /` sebelum deploy; statik sahaja, kontena nginx kecil |

Undur keseluruhan: kontena pementasan dihentikan dan router dibuang; repo kekal private;
`python3 ~/hackathon/entri.py status 2026-game-off-2026-github-tema-shift tarik_diri`.

## 8. Bahan hantar (`docs/HANTAR.md`, disiapkan P9, pemilik tampal)

- Zip HTML5 `dist/angkat-rumah-web.zip` (`index.html` di akar). Tetapan itch yang pemilik pilih: Kind = HTML; "This file will be
  played in the browser"; viewport 960×540; Fullscreen button ya; Mobile friendly ya.
- Halaman itch: tajuk; tagline paling panjang 120 aksara EN; huraian EN (paling panjang 150 patah: apa, tema, kawalan) dan versi BM di
  bawahnya; kawalan; kredit (SFX dan muzik dengan lesen, suara); bahagian "AI use" 4 baris jujur; tag `game-off-2026`, `puzzle`,
  `malaysia`, `kampung`. Jawapan borang AI: tahap (D16) dan bidang.
- Kulit 630×500 PNG (rumah atas 20 bahu, senja), 3 hingga 5 tangkapan 1280×720, 1 GIF 10 s paling besar 3 MB (melintasi pagar, pusing,
  menang), dijana `pnpm shots`.
- Repo: README (satu baris apa, GIF, "Play on itch" dengan pautan yang pemilik isi selepas hantar, kawalan, `pnpm i && pnpm dev`,
  "Built during Game Off 2026" dan hash komit pertama, "How it was made" jujur, "Deliberately out of scope", kredit tradisi dan sumber),
  `LICENSE` MIT, `CREDITS.md`, topik D21. Lulus `gilap gaya` dan `gilap topik`; `legasi semak --kandidat` keluar 0 atas README dan docs.
- `docs/AWAM.md`, langkah pemilik menjadikan repo awam (P11): (1) `legasi semak --kandidat` keluar 0; (2) `gh repo edit
  aimanmalib/angkat-rumah --visibility public --accept-visibility-change-consequences`; (3) `gh repo view aimanmalib/angkat-rumah --json
  visibility`; (4) selepas itch, `legasi rekod-terbit`. Nota: `legasi semak --repo-awam` memulangkan 2 untuk ciptaan belum difailkan
  secara reka bentuk; baris pemilik "paten tidak" (dasar v2) ialah pelepasan; jika gerbang menyekat, rekod dengan
  `LEGASI_LANGKAU='Game Off 2026: paten tidak (pemilik, <tarikh>)'`.
- Selepas pemilik hantar dan memberi URL: `python3 ~/hackathon/entri.py status 2026-game-off-2026-github-tema-shift dihantar
  --url-projek <url itch>`.

## 9. Fasa cadangan (perancang boleh menyusun semula potongan, bukan gerbang)

| P | Potongan | Bukti | Pemilik |
|---|---|---|---|
| P0 | `repo-baharu.sh` (private), skeleton Vite dan TS, CI, salin PRD, PELAN, `entri.py status ... masuk --repo`, README awal menamakan jam, CLAUDE.md dan NEXT.md repo | CI hijau; lejar legasi | tiada |
| P1 | enjin peraturan, penyelesai, ujian; format level; L1 hingga L3 draf | `pnpm test` hijau, par dikira | tiada |
| P2 `[hos]` | pemapar kelabu, input (kekunci dan sentuhan), aliran level, pementasan, e2e asap WebKit | URL pementasan dan 2 tangkapan | main jika mahu (tidak menyekat) |
| P3 `[hos]` | arah seni penuh (§4.4), skrin tajuk, L3 cantik | tangkapan iPhone dan desktop menjadi **kad gerbang rupa** | S2 |
| P4 | L4 hingga L10, syarat penyelesai, Langkau, menang, penamat, kad tradisi | `pnpm test`; jumlah par paling banyak 180 | tiada |
| P5 | audio, pariti i18n, tetapan, simpan | H5, H7 | tiada |
| P6 `[hos]` | juice, prestasi, kurangkan gerakan, e2e penuh (H4) | 5/5 e2e; fps | tiada |
| P7 `[hos]` | **gerbang seronok**: versi penuh di pementasan | kad keputusan: teruskan atau tarik diri | S3 (sebelum 17 Nov) |
| P8 | pembetulan dari maklum balas; suara pemilik jika ada; penalaan level | ujian hijau semula | S4 |
| P9 `[hos]` | kit hantar §8 (kulit, tangkapan, GIF, zip, README, CREDITS, HANTAR.md, AWAM.md); gilap; legasi semak | fail wujud; keluar 0 | baca teks (27 Nov) |
| P10 | beku `v1.0.0` (sebelum 26 Nov); zip dari tag; semakan zip | tag dan zip | tiada |
| P11 | **pemilik menjadikan repo awam** (28 Nov) ikut AWAM.md | `gh repo view` visibility public | S5 (menyekat) |
| P12 | **pemilik muat naik dan hantar di itch** (28 hingga 29 Nov) ikut HANTAR.md; kemudian `entri.py ... dihantar --url-projek` | URL itch | S6 (menyekat) |
| P13 | selepas hantar: tiada kerja pembina; satu baris peringatan untuk pemilik menilai 40 hingga 60 game pada 2 hingga 8 Dis | tiada | pemilik |

## English summary

Angkat Rumah (working title) is a browser puzzle game for GitHub Game Off 2026 (theme SHIFT): "shift" as in "to shift house". A whole
village lifts a wooden stilt house and you steer it across a top-down grid, one tile per turn, rotating 90° in tight lanes. One rule:
tall things block the house; low things (fences, chickens, bushes) only block the carriers' feet at the two ends, so the floor can pass
over them; water blocks feet unless there is a bridge. Ten levels, 8 to 10 minutes, unlimited undo, a skip button, English and Malay,
all art drawn by code, CC0 human-made sound plus optional recorded village chants. The rules engine is pure and tested, and a BFS solver
gates every level (solvable, par within range, and the taught concept really required). Built by an AI agent directed by a
non-programmer and declared honestly on the itch form. Private repo during the build, made public by the owner on 28 Nov, submitted on
itch by 29 Nov (deadline 2 Dec 05:37 MYT).
<!-- SIAP-SAHKAN -->
