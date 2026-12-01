<p align="center"><img src="docs/readme/logo.svg" width="112" height="112" alt="Logo Angkat Rumah: rumah panggung diusung dengan kayu oleh empat orang kampung"></p>

<h1 align="center">Angkat Rumah</h1>

<p align="center"><a href="https://github.com/aimanmalib/angkat-rumah/actions/workflows/ci.yml"><img src="https://github.com/aimanmalib/angkat-rumah/actions/workflows/ci.yml/badge.svg" alt="CI"></a> <img src="https://img.shields.io/badge/Game%20Off-2026-f0b53c" alt="Game Off 2026"> <img src="https://img.shields.io/badge/tema-Shift-a5652e" alt="Tema: Shift"> <a href="https://aimanmalib.github.io/angkat-rumah/"><img src="https://img.shields.io/badge/main%20dalam-pelayar-3f8f8a" alt="Main dalam pelayar"></a> <img src="https://img.shields.io/badge/tag-v1.3.7-5e4a44" alt="Tag v1.3.7"> <a href="LICENSE"><img src="https://img.shields.io/badge/lesen-MIT-informational" alt="Lesen: MIT"></a></p>

<p align="center"><b>Sekampung mengangkat rumah panggung. Anda memandunya, petak demi petak.</b> · <i>The whole village lifts a wooden stilt house. You steer it, one tile at a time.</i><br>
<a href="https://aimanmalib.github.io/angkat-rumah/"><b>&#9654;&#xFE0E; main dalam pelayar, tanpa pasang</b></a> · <a href="https://aimanmalib.itch.io/angkat-rumah"><b>halaman itch.io</b></a> · <a href="https://itch.io/jam/game-off-2026/rate/5486852">entri jam</a> · <a href="#kawalan">kawalan</a> · <a href="#jalankan-dari-klon-bersih">jalankan</a> · <a href="#ujian-dan-apa-yang-diukur">ujian</a> · <a href="CREDITS.md">kredit</a> · <a href="CHANGELOG.md">changelog</a> · <a href="README.md">English</a> · Dibina di Malaysia oleh <a href="https://aimanmalib.com">Aiman Malib</a></p>

<p align="center"><img src="docs/media/angkat-rumah.gif" width="560" height="315" alt="Level 7: pengusung menolak kerbau tidur keluar dari tapak baharu; ia terjaga sambil mendengus, dan rumah diletakkan"></p>

Di kampung Melayu dan Bugis, jiran tetangga pernah mengalihkan sebuah rumah dengan mengangkatnya beramai-ramai di atas kayu
usung. Tiada kren; rumah berpindah kerana cukup ramai orang datang pada pagi yang sama. Gambaran itulah seluruh game ini:
teka-teki bergilir di mana dua belas orang kampung mengusung rumah panggung 4 kali 2 petak merentasi halaman ke tapak
baharunya, sambil menolak kerbau yang sedang tidur bila ia berbaring di laluan.

Tema jam ialah Shift, dan game ini mengambilnya secara harfiah: anda mengalihkan rumah. Lantai yang tinggi di tengah melepasi
pagar rendah dan anak sungai, tetapi pengusung di kedua-dua hujung perlukan tanah keras atau titi di bawah kaki mereka.
Memusingkan rumah mengalihkan hujung itu ke petak lain, jadi setiap pusingan ialah soalan kecil tentang di mana pengusung akan
berpijak. Ada 26 level dalam dua bahagian, satu rumah setiap bahagian: setiap bahagian berjalan dari pagi hingga senja dan
berakhir dengan kenduri, dan setiap level ada kiraan langkah dan par.

Dibina untuk **Game Off 2026**, jam game tahunan GitHub (November 2026), tema "Shift". Repo ini dicipta semasa jam pada
7 November 2026; komit pertamanya `61ffb43` dan sejarah komit menunjukkan urutan kerja.

| | |
|---|---|
| ![Skrin tajuk waktu senja: dua puluh orang kampung mengusung rumah ke arah kerbau yang tidur di laluan](docs/media/shot-1-title.png) | ![Level 6 separuh jalan: rumah di sebelah pagar rendah](docs/media/shot-2-level-6.png) |
| ![Level 7 menang: lampion naik dan daun gugur](docs/media/shot-3-level-won.png) | ![Kenduri selepas level 10, di penghujung rumah pertama](docs/media/shot-5-feast.png) |
| ![Pilih level: bahagian 1 selesai, bahagian 2 (rumah kedua) terbuka di level 11](docs/media/shot-6-level-select.png) | ![Level 19, antara dua sungai: rumah menyeberang di atas titi dan kerbau yang ditolak terjaga](docs/media/shot-7-level-19.png) |

## Main: laluan juri

Main sekarang dalam pelayar di **[aimanmalib.github.io/angkat-rumah](https://aimanmalib.github.io/angkat-rumah/)**: binaan v1.3.7, dibuka daripada zip yang dilampirkan
pada keluaran v1.3.7. v1.3.7 meminta Safari membunyikan game pada iPhone dalam mod senyap, dan v1.3.6 menambah ikon halaman dan pratonton pautan; permainannya sama dengan v1.3.5. Tekan Main dan pilih level (kesemua 26 terbuka; kerbau tidur muncul di level 7 dan rumah kedua di level 11): kekunci
anak panah atau WASD menggerakkan rumah dan Q serta E memusingkannya; dengan tetikus, seret di papan; di telefon, leret dan tekan butang pusing. Di itch.io, halaman game ialah [aimanmalib.itch.io/angkat-rumah](https://aimanmalib.itch.io/angkat-rumah), yang menjalankan binaan v1.3.7 yang sama, dan [entri Game Off 2026](https://itch.io/jam/game-off-2026/rate/5486852) ialah tempat peserta jam menilainya. Anda juga boleh membinanya sendiri
dengan dua arahan (di bawah). Binaan keluaran ialah zip 102,468 bait dengan 19
fail, tanpa permintaan ke pelayan lain (ia memuat failnya sendiri sahaja), dan berjalan dari mana-mana subfolder pelayan web; zip itu dilampirkan pada
[keluaran v1.3.7](https://github.com/aimanmalib/angkat-rumah/releases/tag/v1.3.7).

## Kawalan

| Tindakan | Papan kekunci | Sentuhan dan tetikus |
|---|---|---|
| Gerak rumah satu petak | Anak panah atau WASD | Leret atau seret di papan, atau pad di skrin |
| Pusing 90° | Q (lawan jam), E (ikut jam) | Butang pusing pada skrin |
| Buat asal (tanpa had) | Z | Butang buat asal |
| Mula semula level | R | Butang mula semula |
| Jeda | Esc | Butang jeda |
| Senyap | M | Tetapan |
| Skrin penuh | F | Tetapan |

Pada komputer, pad tersembunyi sehingga tetikus menekan papan, jadi papan mendapat lebih ruang; telefon dan tablet
menunjukkannya sejak awal. Enter dan Space mengesahkan menu. Kekunci Shift tidak diikat, jadi menahannya tidak membuka tetingkap Sticky Keys Windows.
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

## Level

Par ialah penyelesaian terpendek, dicari oleh penyelesai dan ditulis ke dalam fail level oleh `pnpm levels:par`, tidak
pernah dengan tangan. Ada dua bahagian, satu rumah setiap satu. Setiap bahagian berjalan dari pagi hingga senja dan
berakhir dengan kenduri.

### Bahagian 1: rumah pertama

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
| 10 | Tapak pertama | 25 | semuanya sekali gus, kemudian kenduri |

### Bahagian 2: rumah kedua

| # | Level | Par | Apa yang diminta |
|---|---|---|---|
| 11 | Seberang titi | 18 | dua kerbau di tepi titi lebar merentasi anak sungai yang luas |
| 12 | Laman ayam | 20 | tanpa kerbau: pusing berkali-kali supaya pengusung tidak memijak ayam |
| 13 | Kerbau di tapak | 19 | dua kerbau tidur di sebelah tapak |
| 14 | Barisan pagar | 20 | lantai melintasi pagar, pengusung di celahnya, dua kerbau |
| 15 | Dua lintasan | 15 | tanpa kerbau: anak sungai lebar diseberangi di atas dua titi berjarak tiga petak |
| 16 | Pusing lagi | 20 | lima pusingan di laman sempit dengan seekor kerbau |
| 17 | Kerbau di titi | 22 | tiga kerbau di sekitar titi |
| 18 | Kandang pagar | 22 | kandang pagar dan dua kerbau |
| 19 | Antara dua sungai | 28 | dua anak sungai bertiti, dua kerbau |
| 20 | Parit sawah | 18 | tanpa kerbau: parit diseberangi di atas titi sekeping |
| 21 | Dusun | 28 | dua kerbau di celah semak dan pokok kelapa |
| 22 | Sungai dan pagar | 25 | sungai, pagar dan tiga kerbau |
| 23 | Ayam dan kerbau | 30 | ayam menghalang pengusung, kerbau menghalang lantai |
| 24 | Tiga ekor kerbau | 24 | tiga kerbau dalam satu kandang |
| 25 | Semak samun | 38 | tiga kerbau dalam semak, level paling panjang |
| 26 | Tapak kedua | 31 | semua peraturan dan enam belas tolakan, kemudian kenduri kedua |

Jumlah par ialah 134 untuk bahagian 1 dan 512 untuk seluruh game.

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
pnpm zip v1.3.7                 # zip itch, dibina dari tag dalam eksport bersih (sha256 sama setiap kali)
pnpm zip:semak                  # membuka zip, melayannya dari subfolder bersarang dan memainkannya dalam dua pelayar
pnpm shots                      # kulit itch, tangkapan skrin dan GIF dalam docs/media/ (perlukan ffmpeg)
```

## Kategori penilaian jam

Entri Game Off dinilai oleh peserta lain. Di sinilah setiap kategori boleh dinilai.

| Kategori | Di mana melihatnya |
|---|---|
| Gameplay | 26 level dalam dua bahagian, setiap satu disemak penyelesai carian luas: par, bilangan penyelesaian terpendek dan peraturan yang mesti diperlukan. Level 1 hingga 6 tiada jalan mati lebih tiga langkah dari laluan terpendek. Dari level 7 kerbau tidur yang boleh ditolak pengusung turut serta, jadi rumah dan kerbau dicari bersama. Rumah kedua (level 11 hingga 26) mencampur semua peraturan: tiga belas level dengan satu hingga tiga ekor kerbau, sehingga 7,633 kedudukan dalam langkah par, satu atau dua penyelesaian terpendek setiap satu, dan tiga level tanpa kerbau yang kekal dengan peraturan tiga langkah. Tolakan tidak boleh diundur dengan berjalan: bila satu tolakan menutup tapak, game memberitahunya serta-merta dan Buat asal mengambilnya balik, dan butang Langkau ada untuk sesiapa yang tersangkut. |
| Grafik | Setiap piksel dilukis kod dengan Canvas 2D (`src/render/seni/`): kampung dilihat dari atas, dari pagi hingga senja dalam setiap bahagian (level 1 hingga 10, kemudian 11 hingga 26), dua puluh orang kampung di skrin tajuk, lampion, atap Melayu dengan silang gunting, dan kerbau tidur yang terjaga terkejut bila ditolak. Tiada fail imej, tiada penjana imej. |
| Audio | Kesan bunyi CC0 buatan manusia oleh Kenney untuk langkah kaki, keriut kayu dan tiga pukulan gendang bila menang. Kokok ayam, dengus kerbau, bunyi suasana kampung yang mengikut waktu (pipit dan dekur burung merbuk pada waktu pagi, cengkerik pada waktu senja) dan muzik, lagu pentatonik lapan bar yang digubah dengan corak rebana dan gong lembut, dijana kod dengan Web Audio (`src/audio/`). Senarai penuh dalam `CREDITS.md`. |
| Inovasi | Rumah itulah kursor. Dua jenis petaknya (lantai yang melepasi, hujung yang perlukan tanah) mengubah grid biasa menjadi teka-teki tentang di mana dua belas orang meletakkan kaki. Kerbau tidur yang hanya boleh ditolak pengusung menambah unsur tolak: lantai yang melepasi pagar tidak boleh melepasinya. |
| Tafsiran tema | "Shift" dibaca sebagai kata kerja yang pernah dibuat sekampung bersama: mengalihkan rumah. Skrin tajuk menyebutnya: *shift (verb): to move house.* |
| Keseluruhan | Game yang siap dalam dua bahasa dengan 26 level dalam dua bahagian, boleh dimainkan di telefon atau pelayar desktop, dengan kad tradisi yang memetik sumbernya. |

## Ujian dan apa yang diukur

Diukur pada 1 Disember 2026 (UTC) atas kod tag `v1.3.7`, kecuali baris yang menyebut versi lain. v1.3.6 hanya mengubah
kepala halaman (ikon dan pratonton pautan) dan semakan config, dan v1.3.7 hanya permintaan sesi audio (D-64); sejak tag itu, hanya dokumentasi berubah.

| Semakan | Arahan | Keputusan |
|---|---|---|
| Lint dan typecheck | `bash scripts/gerbang-ujian.sh` | bersih |
| Ujian unit (enjin peraturan, gerbang penyelesai, peraturan lukisan, audio, config, i18n) | sama | 441 ujian dalam 29 fail lulus |
| Setiap level boleh diselesaikan pada par yang ditulis | `pnpm levels:semak` | 26 daripada 26; jumlah par 512 (134 dalam bahagian 1); 5 hingga 7,633 kedudukan boleh dicapai dalam langkah par setiap level, rumah dan kerbau dicari bersama |
| Saiz binaan | sama | `dist/` 192,506 bait, had 1,572,864 (1.5 MB) |
| Tiada URL luar dalam binaan | sama | tiada, selain sumber yang dipetik kad tradisi, pautan repo, serta alamat halaman dan imej pratonton dalam kepala halaman |
| Teks Inggeris dan Melayu | sama | 117 kunci dalam setiap fail, kunci sama |
| Hujung ke hujung dalam enjin pelayar sebenar | `pnpm e2e --workers=2` | 46 ujian lulus terhadap binaan v1.3.7 yang dideploy pada 2 Disember, ketika purata beban pelayan 14 (2 dilangkau), dalam WebKit dengan profil iPhone 13 dan Chromium desktop: kesemua 26 level pada par dengan kedua-dua kenduri, bunyi suasana mengikut adegan, pilih level dengan kekunci anak panah, susun atur bingkai lebar dengan dan tanpa pad tanpa sebarang kawalan di atas papan, bingkai 16:10, seretan tetikus di papan, klik pada adegan tajuk yang tidak memunculkan pad, butang mula semula jauh dari sudut tempat itch melukis butang skrin penuhnya, dan petunjuk sentuh (ujian seretan tetikus dan klik tajuk melangkau sendiri dalam profil sentuh). 4 ujian prestasi lulus dalam larian itu: skrin tajuk bawah 2 s pada Fast 3G, serta semakan kadar bingkai dan kos bingkai pada tajuk dan animasi menang, dalam kedua-dua enjin. Dalam larian itu Chromium melukis tajuk pada 60 fps dan animasi menang pada 55, dengan masa skrip median 1.0 dan 1.3 ms setiap bingkai, dan skrin tajuk muncul dalam 1,833 ms (WebKit) dan 1,820 ms (Chromium) pada Fast 3G. Ujian itu melangkau sendiri bila purata beban hos melebihi 24 |
| Skrin tajuk pada sambungan perlahan | sebahagian `pnpm e2e` | 1,843 ms dalam WebKit dan 1,815 ms dalam Chromium pada Fast 3G, had 2 s, diukur pada v1.3.3 (sebelum itu, pada v1.3.1: 1,801 hingga 1,819 ms dalam WebKit, empat larian); v1.3.4 hingga v1.3.6 menambah 4,998 bait (dist 187,508 → 192,506), kebanyakannya ikon halaman dan tag pratonton pautan v1.3.6 |
| Enjin pelayar lain | `playwright test` dengan profil `Desktop Firefox` dan `Desktop Safari` Playwright ditambah | 21 ujian larian Chromium desktop, terhadap binaan v1.3.5 yang dideploy dengan tetikus: kesemua 21 lulus dalam WebKit desktop, enjin Safari, dan kesemua 21 dalam Firefox 157. Pelayan ini tiada peranti bunyi, dan di situ Firefox membiarkan setiap AudioContext tergantung, walaupun pada halaman kosong, jadi dua ujian yang memerlukan audio berjalan lulus dalam Firefox di dalam bekas dengan output PulseAudio senyap |
| Zip itch boleh diulang | `pnpm zip v1.3.7` | 102,468 bait, 19 fail, sha256 `2b3db1f221396f0b0b982407feda55ba9eb35c640d732e80a9887def9a332b5f`, cincangan sama pada dua binaan (v1.3.6: 102,357 bait, sha256 `82535b9b…`; v1.3.5: 101,172 bait, sha256 `b0927540…`) |

## Had dan nota jujur

- **Tidak diuji pada telefon sebenar oleh suite automatik.** Ia menjalankan WebKit dengan profil skrin dan sentuhan iPhone
  13, yang hampir dengan Safari di iPhone tetapi tidak sama.
- **Bunyi pada iPhone dalam mod senyap tidak diuji di sini.** v1.3.7 meminta sesi audio «playback» melalui Audio Session
  API Safari, yang tiada pada WebKit pelayan binaan. Ujian unit memeriksa permintaan itu dibuat sebelum audio bermula;
  hanya iPhone sebenar menunjukkan bunyinya keluar.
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
  perkhidmatan AI semasa main. `v1.0.1` hanya membawa pembetulan. `v1.1.0`
  menambah satu mekanik, kerbau tidur, selepas semakan bebas v1.0.0 menamakan kedalaman teka-teki sebagai jurang utama; level 7
  hingga 10 dibina semula untuknya (keputusan D-53). `v1.2.0` bertindak atas semakan bebas kedua: kerbau terjaga dan
  mendengus bila ditolak, game memberi amaran bila tolakan menutup tapak, setiap level terbuka dari menu pilih level,
  lorong datang sebelum labirin pagar, muzik kini lagu yang digubah, dan gangguan main semula dibaiki (keputusan D-54).
  `v1.2.1` membaiki amaran buntu selepas semakan bebas ketiga: kini ia membuktikan setiap kedudukan yang kalah, dalam
  beberapa milisaat (keputusan D-55). `v1.3.0` menambah bahagian kedua, sebuah rumah lagi dengan level 11 hingga 26 dan
  kendurinya sendiri, atas persetujuan pembuatnya; susun atur dan par level 1 hingga 10 kekal (keputusan D-56), dan semakan bebas ke
  atasnya tidak menemui penyekat (D-57). `v1.3.1` menambah bunyi suasana kampung yang dijana kod, burung pada waktu pagi dan
  cengkerik pada waktu senja, disemak dengan cara yang sama (D-58). `v1.3.2` membawa pembaikan kecil daripada semakan
  ketiga atas binaan yang dideploy: bunyi bermula bila jari diangkat, dan audio berhenti di tab latar (D-59). `v1.3.3`
  memberi pemain desktop papan yang lebih besar, dengan pad di skrin muncul bila papan ditekan atau disentuh, dan bintang
  untuk level yang selesai pada par (D-60). `v1.3.4` menjauhkan butang mula semula daripada butang skrin penuh yang itch
  lukis di atas game terbenam (D-61). `v1.3.5` membawa pembaikan daripada semakan bebas keempat: klik pada adegan tajuk tidak
  lagi memunculkan pad dan papan yang lebih kecil, dan ruang untuk butang itch hanya dipakai dalam susun atur lebar embed (D-62).
  `v1.3.6` memberi halaman binaan pelayar logo game sebagai ikonnya dan pratonton pautan untuk dikongsi; permainannya sama (D-63).
  `v1.3.7` meminta sesi audio «playback» daripada Safari sebelum bunyi bermula, supaya iPhone dalam mod senyap tetap
  membunyikannya, seperti video (D-64).

## Cara AI dipakai

- Ejen pengekodan AI (Claude, dijalankan oleh saluran binaan pengarang sendiri) menulis kod, susun atur level, seni dalam
  kod serta teks Inggeris dan Melayu.
- Seorang manusia memilih idea dan meluluskan arah seni daripada tangkapan skrin tajuk dan level 3.
- Kesan bunyi ialah rakaman CC0 buatan manusia oleh Kenney; kokok ayam, dengus kerbau, bunyi suasana dan gelung muzik dijana
  kod.
- Setiap level disemak penyelesai; tiada imej dalam game atau repo ini dibuat oleh penjana imej.
- Butiran penuh (alat, semakan dan had) ada dalam [`AI_USAGE.md`](AI_USAGE.md) (bahasa Inggeris).
- Sejarah komit menunjukkan urutan kerja; keputusan teknikal direkod dalam `docs/02-DECISIONS.md`.

### Pengisytiharan AI

Pengisytiharan AI jam: **Almost everything - predominantly AI-generated** (hampir semuanya dijana AI). AI menulis kod, seni
(dilukis dengan kod), level, teks dan kod yang menjana gelung muzik, bunyi suasana, kokok ayam dan dengus kerbau. Kesan bunyi ialah rakaman CC0 buatan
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
