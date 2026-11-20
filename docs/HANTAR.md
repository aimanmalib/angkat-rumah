# Hantar ke itch.io: Angkat Rumah (Game Off 2026)

Untuk pemilik. Agen tidak log masuk, tidak memuat naik dan tidak menghantar di itch (PRD D11, §8). Teks di bawah sedia untuk
ditampal; bahagian bertanda **EN** ditampal dalam bahasa Inggeris.

## 0. Sebelum mula

- Log masuk itch.io dengan akaun GitHub, dan **sertai jam Game Off 2026 sebelum 14 Nov 2026** (jika belum).
- Repo `aimanmalib/angkat-rumah` mesti AWAM dahulu (langkah dalam `docs/AWAM.md`); tarikh akhir hantar ialah
  **2 Dis 2026 05:37 MYT**. Sasaran hantar: 28 hingga 29 Nov.
- Zip: `dist/angkat-rumah-web.zip` dari tag `v1.0.0` (disediakan P10; cincangan sha256 ditulis di bawah selepas beku).

## 1. Projek baharu di itch (Upload new project)

| Medan | Isi |
|---|---|
| Title | Angkat Rumah |
| Project URL | `angkat-rumah` |
| Short description or tagline (**EN**) | The whole village lifts a wooden stilt house. You steer it, one tile at a time. |
| Classification | Games |
| Kind of project | HTML |
| Uploads | `angkat-rumah-web.zip`, tanda **This file will be played in the browser** |
| Embed options | Viewport 960 × 540; **Mobile friendly** ya; **Fullscreen button** ya; orientasi: default |
| Genre | Puzzle |
| Tags | `game-off-2026`, `puzzle`, `malaysia`, `kampung` |
| Cover image | `docs/media/cover-630x500.png` |
| Screenshots | `docs/media/shot-1-title.png` hingga `shot-5-feast.png` (lima) dan `docs/media/angkat-rumah.gif` |
| Release status | Released |
| Pricing | No payments |

## 2. Huraian (Description)

**EN** (tampal dahulu):

> In Malay and Bugis villages, neighbours once moved a whole house by lifting it on poles and carrying it together. In
> Angkat Rumah you steer that house across the yard to its new plot, one tile at a time.
>
> The theme is Shift, taken literally: you shift a house. The raised floor passes over low fences and streams, but the
> carriers at each end need firm ground or a footbridge. Turn the house to fit through gaps, undo as often as you like, and
> beat par in ten levels. The last one ends with a feast.
>
> **Controls:** arrow keys or WASD to move, Q and E to turn, Z to undo, R to restart, Esc to pause, M to mute, F for
> fullscreen. On a phone: swipe to move and use the buttons for turning, undo and restart.
>
> English and Malay. No account needed; progress is saved in your browser.

**BM** (tampal di bawah EN):

> Di kampung Melayu dan Bugis, jiran tetangga pernah mengalihkan sebuah rumah dengan mengangkatnya beramai-ramai. Dalam
> Angkat Rumah, anda memandu rumah itu merentasi halaman ke tapak baharunya, petak demi petak.
>
> Lantai yang tinggi melepasi pagar rendah dan anak sungai, tetapi pengusung di kedua-dua hujung perlukan tanah keras atau
> titi. Pusingkan rumah untuk melepasi celah, undur sebanyak mana yang perlu, dan capai par dalam sepuluh level. Level
> terakhir berakhir dengan kenduri.
>
> **Kawalan:** anak panah atau WASD untuk bergerak, Q dan E untuk memusing, Z undur, R mula semula, Esc jeda, M senyap,
> F skrin penuh. Di telefon: leret untuk bergerak, butang untuk memusing, undur dan mula semula.

**Credits** (**EN**, di bawah huraian):

> Code, in-code art, levels and text: made with an AI coding agent, directed by the author.
> Sound effects: Kenney (kenney.nl), CC0. Rooster and music loop: generated in code. Font: Young Serif, SIL Open Font
> License 1.1. Full list with sources: the credits file in the repository.
> Code (MIT): https://github.com/aimanmalib/angkat-rumah

**AI use** (**EN**, 4 baris, di bawah kredit):

> AI use: an AI coding agent wrote the code, the level layouts, the art (drawn in code, no image generator) and the text.
> A person chose the idea and approved the art direction from screenshots of the title screen and level 3.
> The sound effects are human-made CC0 recordings; the music loop and the rooster are generated in code.
> Every level was checked by a solver; the full decision log is public in the repository.

## 3. Borang penyertaan jam (Submit to Game Off 2026)

| Soalan | Jawapan |
|---|---|
| Penggunaan AI, tahap | **Most** (PRD D16: ada kandungan buatan manusia dalam game, iaitu SFX CC0 Kenney, dan pemilik mengarah) |
| Bidang | **Code**, **Art** (seni dilukis kod), **Text** (teks UI EN dan BM) |
| Repo | https://github.com/aimanmalib/angkat-rumah |

Ayat "play-tested the game on a phone" dibuang pada 20 Nov 2026 (D-46): tiada bukti pemilik bermain (S3 ditutup ikut lalai, D-44), dan
README sudah memakai ayat yang sama seperti di atas. Jika anda bermain game di telefon sebelum hantar, anda boleh menambahnya semula
di sini dan dalam README (D16, kejujuran borang).

S4 ditutup 20 Nov 2026 tanpa suara pemilik (D-44): kredit di atas kekal, tahap **Most**. Jika suara tetap dihantar sebelum beku,
tahap kekal **Most** dan kredit menambah "voice: recorded by the author".

## 4. Repo GitHub (oleh pemilik semasa menjadikannya awam)

- Deskripsi (satu ayat): `A turn-based browser puzzle: a village lifts a stilt house and you steer it. Game Off 2026.`
- Topik (D21, lulus `gilap topik` 7 Nov 2026): `game-off-2026`, `game-jam`, `puzzle-game`, `html5-game`, `malaysia`.

## 5. Selepas hantar

Balas URL halaman itch kepada autopilot. Agen akan merekod entri sebagai dihantar dan mengisi pautan "Play on itch" dalam
README (P12). Menilai game lain (2 hingga 8 Dis) mesti dibuat sendiri; rating oleh AI dilarang.

## Zip (diisi P10)

- Tag: `v1.0.0` = komit `96f290f` (20 Nov 2026).
- Bina semula: `pnpm zip v1.0.0` (eksport bersih tag, sha256 sama setiap kali), semak: `pnpm zip:semak`.
- `angkat-rumah-web.zip`: 92,564 bait, 19 fail, `index.html` di akar, lesen fon `assets/OFL-YoungSerif.txt`.
- sha256 `angkat-rumah-web.zip`: `7f31c7e20a1c3e53dec06d5c253d1fa5805a580d496c16ad119084441bcbb95e`
- Di FILE DROP: `game-off-2026-angkat-rumah-web-v1.0.0.zip` (fail yang sama; nama ditukar ke `angkat-rumah-web.zip` semasa muat naik
  tidak wajib).
