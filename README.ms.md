<p align="center"><img src="docs/readme/logo.svg" width="112" height="112" alt="Logo Angkat Rumah: rumah panggung diusung dengan kayu oleh empat orang kampung"></p>

<h1 align="center">Angkat Rumah</h1>

<p align="center"><a href="https://github.com/aimanmalib/angkat-rumah/actions/workflows/ci.yml"><img src="https://github.com/aimanmalib/angkat-rumah/actions/workflows/ci.yml/badge.svg" alt="CI"></a> <img src="https://img.shields.io/badge/Game%20Off-2026-f0b53c" alt="Game Off 2026"> <img src="https://img.shields.io/badge/tema-Shift-a5652e" alt="Tema: Shift"> <a href="https://aimanmalib.github.io/angkat-rumah/"><img src="https://img.shields.io/badge/main%20dalam-pelayar-3f8f8a" alt="Main dalam pelayar"></a> <img src="https://img.shields.io/badge/tag-v1.2.0-5e4a44" alt="Tag v1.2.0"> <a href="LICENSE"><img src="https://img.shields.io/badge/lesen-MIT-informational" alt="Lesen: MIT"></a></p>

<p align="center"><b>Sekampung mengangkat rumah panggung. Anda memandunya, petak demi petak.</b> · <i>The whole village lifts a wooden stilt house. You steer it, one tile at a time.</i><br>
<a href="https://aimanmalib.github.io/angkat-rumah/"><b>&#9654;&#xFE0E; main dalam pelayar, tanpa pasang</b></a> · <a href="#kawalan">kawalan</a> · <a href="#jalankan-dari-klon-bersih">jalankan</a> · <a href="#ujian-dan-apa-yang-diukur">ujian</a> · <a href="CREDITS.md">kredit</a> · <a href="CHANGELOG.md">changelog</a> · <a href="README.md">English</a> · Dibina di Malaysia oleh <a href="https://aimanmalib.com">Aiman Malib</a></p>

![Level 7: pengusung menolak kerbau tidur keluar dari tapak baharu; ia terjaga sambil mendengus, dan rumah diletakkan](docs/media/angkat-rumah.gif)

Di kampung Melayu dan Bugis, jiran tetangga pernah mengalihkan sebuah rumah dengan mengangkatnya beramai-ramai di atas kayu
usung. Tiada kren; rumah berpindah kerana cukup ramai orang datang pada pagi yang sama. Gambaran itulah seluruh game ini:
teka-teki bergilir di mana dua belas orang kampung mengusung rumah panggung 4 kali 2 petak merentasi halaman ke tapak
baharunya, sambil menolak kerbau yang sedang tidur bila ia berbaring di laluan.

Tema jam ialah Shift, dan game ini mengambilnya secara harfiah: anda mengalihkan rumah. Lantai yang tinggi di tengah melepasi
pagar rendah dan anak sungai, tetapi pengusung di kedua-dua hujung perlukan tanah keras atau titi di bawah kaki mereka.
Memusingkan rumah mengalihkan hujung itu ke petak lain, jadi setiap pusingan ialah soalan kecil tentang di mana pengusung akan
berpijak. Sepuluh level berjalan dari pagi hingga senja, setiap satu dengan kiraan langkah dan par, dan level terakhir
berakhir dengan kenduri.

Dibina untuk **Game Off 2026**, jam game tahunan GitHub (November 2026), tema "Shift". Repo ini dicipta semasa jam pada
7 November 2026; komit pertamanya `61ffb43` dan sejarah komit menunjukkan urutan kerja.

| | |
|---|---|
| ![Skrin tajuk waktu senja: dua puluh orang kampung mengusung rumah ke arah kerbau yang tidur di laluan](docs/media/shot-1-title.png) | ![Level 6 separuh jalan: rumah di sebelah pagar rendah](docs/media/shot-2-level-6.png) |
| ![Level 7 menang: lampion naik dan daun gugur](docs/media/shot-3-level-won.png) | ![Kenduri selepas level terakhir](docs/media/shot-5-feast.png) |

## Main: laluan juri

Main sekarang dalam pelayar di **[aimanmalib.github.io/angkat-rumah](https://aimanmalib.github.io/angkat-rumah/)**: binaan v1.2.0, dibuka daripada zip yang sama
yang dihantar ke itch.io. Tekan Main dan pilih level (kesemua sepuluh terbuka; kerbau tidur muncul di level 7): kekunci
anak panah atau WASD menggerakkan rumah dan Q serta E memusingkannya; di telefon, leret dan tekan butang pusing. Pautan halaman itch ditambah di sini selepas entri dihantar. Anda juga boleh membinanya sendiri
dengan dua arahan (di bawah). Binaan keluaran ialah zip 96,438 bait dengan 19
fail, tanpa sebarang permintaan rangkaian, dan berjalan dari mana-mana subfolder pelayan web; zip itu dilampirkan pada
[keluaran v1.2.0](https://github.com/aimanmalib/angkat-rumah/releases/tag/v1.2.0).

## Kawalan

| Tindakan | Papan kekunci | Sentuhan dan tetikus |
|---|---|---|
| Gerak rumah satu petak | Anak panah atau WASD | Leret, atau pad di skrin |
| Pusing 90° | Q (lawan jam), E (ikut jam) | Butang pusing pada skrin |
| Buat asal (tanpa had) | Z | Butang buat asal |
| Mula semula level | R | Butang mula semula |
| Jeda | Esc | Butang jeda |
| Senyap | M | Tetapan |
| Skrin penuh | F | Tetapan |

Enter dan Space mengesahkan menu. Kekunci Shift tidak diikat, jadi menahannya tidak membuka tetingkap Sticky Keys Windows.
Semasa butang pusing dihalakan tetikus atau difokus, papan menunjukkan garis samar kedudukan rumah selepas pusingan itu, merah bila tidak dibenarkan,
dan gerakan yang ditolak menanda petak yang melanggar peraturan. Game ini dalam bahasa Inggeris atau Melayu; ia mengikut
bahasa pelayar dan boleh ditukar di skrin tajuk. Kemajuan disimpan dalam pelayar. Butang Langkau muncul selepas 90 saat
pada satu level atau selepas dua kali mula semula, supaya tiada siapa tersangkut. Setiap level boleh dipilih dari menu
pilih level sejak awal; Main meneruskan level pertama yang belum selesai.

## Peraturan dalam satu minit

- Rumah meliputi 4 kali 2 petak. Dua lajur tengah ialah lantai tinggi; dua lajur hujung ialah tempat pengusung berjalan.
- Petak lantai boleh berada di atas benda rendah: pagar buluh, semak, ayam atau anak sungai. Ayam berkokok dan mengibar
  sayap bila lantai melintasinya.
- Petak pengusung mesti tanah keras atau titi papan. Benda tinggi (pokok kelapa, tiang elektrik, rumah jiran) menghalang
  seluruh rumah.
- Pusingan memutar rumah 90° pada pusatnya. Satu gerakan dan satu pusingan masing-masing dikira satu langkah.
- Mulai level 7, kerbau yang sedang tidur berbaring di beberapa petak. Pengusung yang melangkah ke arahnya menolaknya satu
  petak ke depan, jika petak itu tanah lapang tanpa kerbau lain; lantai tidak boleh melepasi kerbau, dan pusingan tidak boleh
  mendarat di atasnya. Buat asal memulangkan kerbau yang ditolak.
- Tolakan tidak boleh diundur dengan berjalan. Jika satu tolakan menutup jalan ke tapak, petunjuk di bawah papan bertukar
  emas dan memberitahunya serta-merta; Z (Buat asal) mengambil balik tolakan itu.
- Menang bila empat tiang bucu mendarat di atas empat batu alas emas.

## Sepuluh level

Par ialah penyelesaian terpendek, dicari oleh penyelesai dan ditulis ke dalam fail level oleh `pnpm levels:par`, tidak
pernah dengan tangan.

| # | Level | Par | Apa yang diajar |
|---|---|---|---|
| 1 | Lurus ke depan | 4 | menggerakkan rumah |
| 2 | Melintasi pagar | 5 | lantai melepasi pagar rendah |
| 3 | Lencong kebun kelapa | 9 | benda tinggi menghalang, cari jalan keliling |
| 4 | Selekoh sempit | 11 | pusingan diwajibkan |
| 5 | Titi sungai | 9 | pengusung menyeberang air hanya di atas titi |
| 6 | Pagar dan pusing | 12 | pagar dan pusingan bersama |
| 7 | Kerbau tidur | 12 | kerbau berbaring di tapak baharu: tolak ia keluar |
| 8 | Kerbau di lorong | 19 | kerbau tidur di satu-satunya celah; rumah mesti dipusing dahulu |
| 9 | Labirin pagar | 28 | pagar dan dua ekor kerbau, satu laluan terpendek |
| 10 | Tapak terakhir | 25 | semuanya sekali gus, kemudian kenduri |

Jumlah par seluruh game ialah 134.

## Jalankan dari klon bersih

Perlukan Node 22 dan pnpm.

```sh
pnpm i && pnpm dev
```

Buka alamat yang dicetak Vite. Arahan lain:

```sh
pnpm build                      # binaan statik dalam dist/, berjalan dari mana-mana subfolder
bash scripts/gerbang-ujian.sh   # lint, typecheck, ujian unit, penyelesai, binaan, saiz, tiada URL luar, pariti i18n
pnpm levels:par                 # penyelesai menulis par ke levels/*.json
pnpm e2e                        # Playwright: WebKit (iPhone 13) dan Chromium
pnpm zip v1.2.0                 # zip itch, dibina dari tag dalam eksport bersih (sha256 sama setiap kali)
pnpm zip:semak                  # membuka zip, melayannya dari subfolder bersarang dan memainkannya dalam dua pelayar
pnpm shots                      # kulit itch, tangkapan skrin dan GIF dalam docs/media/ (perlukan ffmpeg)
```

## Kategori penilaian jam

Entri Game Off dinilai oleh peserta lain. Di sinilah setiap kategori boleh dinilai.

| Kategori | Di mana melihatnya |
|---|---|
| Gameplay | Sepuluh level, setiap satu disemak penyelesai carian luas: par, bilangan penyelesaian terpendek dan mekanik yang mesti diajar. Level 1 hingga 6 tiada jalan mati lebih tiga langkah dari laluan terpendek. Level 7 hingga 10 menambah kerbau tidur yang boleh ditolak pengusung, jadi rumah dan kerbau dicari bersama: sehingga 1,284 kedudukan dalam langkah par, satu atau dua penyelesaian terpendek. Tolakan tidak boleh diundur dengan berjalan: bila satu tolakan menutup tapak, game memberitahunya serta-merta dan Buat asal mengambilnya balik, dan butang Langkau ada untuk sesiapa yang tersangkut. |
| Grafik | Setiap piksel dilukis kod dengan Canvas 2D (`src/render/seni/`): kampung dilihat dari atas, dari pagi di level 1 hingga senja di level 10, dua puluh orang kampung di skrin tajuk, lampion, atap Melayu dengan silang gunting, dan kerbau tidur yang terjaga terkejut bila ditolak. Tiada fail imej, tiada penjana imej. |
| Audio | Kesan bunyi CC0 buatan manusia oleh Kenney untuk langkah kaki, keriut kayu dan tiga pukulan gendang bila menang. Kokok ayam, dengus kerbau dan muzik, lagu pentatonik lapan bar yang digubah dengan corak rebana dan gong lembut, dijana kod dengan Web Audio (`src/audio/`). Senarai penuh dalam `CREDITS.md`. |
| Inovasi | Rumah itulah kursor. Dua jenis petaknya (lantai yang melepasi, hujung yang perlukan tanah) mengubah grid biasa menjadi teka-teki tentang di mana dua belas orang meletakkan kaki. Kerbau tidur yang hanya boleh ditolak pengusung menambah unsur tolak: lantai yang melepasi pagar tidak boleh melepasinya. |
| Tafsiran tema | "Shift" dibaca sebagai kata kerja yang pernah dibuat sekampung bersama: mengalihkan rumah. Skrin tajuk menyebutnya: *shift (verb): to move house.* |
| Keseluruhan | Game pendek yang siap, dalam dua bahasa, boleh dimainkan di telefon atau pelayar desktop, dengan kad tradisi yang memetik sumbernya. |

## Ujian dan apa yang diukur

Diukur pada 30 November 2026 (UTC) atas kod tag `v1.2.0`; sejak tag itu, hanya dokumentasi berubah.

| Semakan | Arahan | Keputusan |
|---|---|---|
| Lint dan typecheck | `bash scripts/gerbang-ujian.sh` | bersih |
| Ujian unit (enjin peraturan, gerbang penyelesai, peraturan lukisan, audio, config, i18n) | sama | 300 ujian dalam 25 fail lulus |
| Setiap level boleh diselesaikan pada par yang ditulis | `pnpm levels:semak` | 10 daripada 10; jumlah par 134; 5 hingga 1,284 kedudukan boleh dicapai dalam langkah par setiap level, rumah dan kerbau dicari bersama |
| Saiz binaan | sama | `dist/` 170,587 bait, had 1,572,864 (1.5 MB) |
| Tiada URL luar dalam binaan | sama | tiada, selain sumber yang dipetik kad tradisi dan pautan repo |
| Teks Inggeris dan Melayu | sama | 92 kunci dalam setiap fail, kunci sama |
| Hujung ke hujung dalam enjin pelayar sebenar | `pnpm e2e --workers=1` | 37 daripada 38 lulus terhadap binaan yang dideploy, dalam WebKit dengan profil iPhone 13 dan Chromium desktop: setiap level pada par, pilih level yang terbuka, susun atur bingkai lebar dan petunjuk sentuh. Satu kegagalan ialah semakan kadar bingkai animasi menang dalam Chromium, 47.1 fps berbanding had 50 fps dengan masa skrip median 1.3 ms setiap bingkai; pada pelayan kongsi ini v1.1.0 juga gagal had yang sama (ulangan berselang memberi 44 hingga 60 fps bagi kedua-dua binaan), jadi ia mencerminkan beban hos |
| Skrin tajuk pada sambungan perlahan | sebahagian `pnpm e2e` | 1,845 ms dalam WebKit dan 1,858 ms dalam Chromium pada Fast 3G, had 2 s |
| Zip itch boleh diulang | `pnpm zip v1.2.0` | 96,438 bait, 19 fail, sha256 `42e3571de272eefb2e724e97761ec4deaafa260e27fc46eafc2c3a7d52396ec7`, cincangan sama pada dua binaan |

## Had dan nota jujur

- **Tidak diuji pada telefon sebenar oleh suite automatik.** Ia menjalankan WebKit dengan profil skrin dan sentuhan iPhone
  13, yang hampir dengan Safari di iPhone tetapi tidak sama.
- **Angka kadar bingkai dari pelayan binaan tidak bermakna.** Pelayan dikongsi itu sangat sibuk pada 20 November (purata
  beban 14 hingga 26 pada 16 teras); WebKit tanpa kepala melukis skrin tajuk kira-kira 13 bingkai sesaat manakala Chromium
  kekal 60. Angka yang adil perlukan mesin yang lapang atau telefon sebenar.
- **Satu ujian goyah di bawah beban.** Dengan lapan pekerja selari pada pelayan yang sama, satu ujian susun atur WebKit
  mencecah had 30 s; dengan dua pekerja seluruh suite lulus.
- **Level tidak ditala dari data pemain.** Belum ada pemain luar mencuba game ini semasa ia dibekukan; level lulus setiap
  peraturan penyelesai, dan itulah satu-satunya bukti tahap kesukaran setakat ini.
- **Tiada suara.** Laungan "satu, dua, tiga, angkat" yang dirancang tidak dirakam.
- **Sengaja di luar skop:** penyunting level, level dijana semasa main, fizik masa nyata, haiwan yang bergerak sendiri, papan pendahulu
  dalam talian, akaun, analitik, berbilang pemain, cerita atau dialog, aplikasi mudah alih, imej janaan AI, sebarang
  perkhidmatan AI semasa main, dan lebih daripada sepuluh level. `v1.0.1` hanya membawa pembetulan. `v1.1.0`
  menambah satu mekanik, kerbau tidur, selepas semakan bebas v1.0.0 menamakan kedalaman teka-teki sebagai jurang utama; level 7
  hingga 10 dibina semula untuknya (keputusan D-53). `v1.2.0` bertindak atas semakan bebas kedua: kerbau terjaga dan
  mendengus bila ditolak, game memberi amaran bila tolakan menutup tapak, setiap level terbuka dari menu pilih level,
  lorong datang sebelum labirin pagar, muzik kini lagu yang digubah, dan gangguan main semula dibaiki (keputusan D-54).
  `v1.2.1` membaiki amaran buntu selepas semakan bebas ketiga: kini ia membuktikan setiap kedudukan yang kalah, dalam
  beberapa milisaat (keputusan D-55).

## Cara AI dipakai

- Ejen pengekodan AI (Claude, dijalankan oleh saluran binaan pengarang sendiri) menulis kod, susun atur level, seni dalam
  kod serta teks Inggeris dan Melayu.
- Seorang manusia memilih idea dan meluluskan arah seni daripada tangkapan skrin tajuk dan level 3.
- Kesan bunyi ialah rakaman CC0 buatan manusia oleh Kenney; kokok ayam, dengus kerbau dan gelung muzik dijana kod.
- Setiap level disemak penyelesai; tiada imej dalam game atau repo ini dibuat oleh penjana imej.
- Butiran penuh (alat, semakan dan had) ada dalam [`AI_USAGE.md`](AI_USAGE.md) (bahasa Inggeris).
- Sejarah komit menunjukkan urutan kerja; keputusan teknikal direkod dalam `docs/02-DECISIONS.md`.

### Pengisytiharan AI

Pengisytiharan AI jam: **Almost everything - predominantly AI-generated** (hampir semuanya dijana AI). AI menulis kod, seni
(dilukis dengan kod), level, teks dan kod yang menjana gelung muzik, kokok ayam dan dengus kerbau. Kesan bunyi ialah rakaman CC0 buatan
manusia oleh Kenney (lihat `CREDITS.md`). Game ini tidak menggunakan AI semasa dimainkan dan tidak menghantar apa-apa melalui
rangkaian.

## Tradisi dan sumber

Mengalihkan rumah dengan banyak tangan diingati di seluruh rantau: *angkat rumah* dalam masyarakat Melayu dan Bugis, dan
*bayanihan* di Filipina. Kad tradisi dalam game memaut sumber ini:

- The Borneo Post, 26 Mac 2015: [Relocating house Perlis style](https://www.pressreader.com/malaysia/the-borneo-post-sabah/20150326/281938836411320)
- detikProperti, 15 Ogos 2023: [Mengenal Tradisi Angkat Rumah di Sulawesi & NTB, Budaya Unik Pindahan](https://www.detik.com/properti/berita/d-6877358/mengenal-tradisi-angkat-rumah-di-sulawesi-ntb-budaya-unik-pindahan)
- Wikipedia: [Communal work (bayanihan)](https://en.wikipedia.org/wiki/Bayanihan)

## Lesen

Kod: MIT, lihat [`LICENSE`](LICENSE). Fon, kesan bunyi dan lesennya: [`CREDITS.md`](CREDITS.md). Panduan menyumbang:
[`CONTRIBUTING.md`](CONTRIBUTING.md); keselamatan: [`SECURITY.md`](SECURITY.md).

## Work with Sasa Teguh

I built this project. I run [Sasa Teguh](https://sasateguh.com), a studio in Malaysia that builds websites found on Google and in AI answers, and sets up systems like this one for businesses.

[Book a call](https://sasateguh.com/book) · hello@sasateguh.com · [More from Sasa Teguh](https://github.com/sasateguh)
