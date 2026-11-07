# REKA: arah seni Angkat Rumah (P3)

Spesifikasi: PRD §4.4. Fail ini merekod ARAH yang dipilih dan SEBABNYA; nilai (warna, masa, saiz) hidup dalam
`public/config/game.json` (`palet`, `seni`), kod dalam `src/render/seni/`.

## Subjek dan perasaan

Satu kampung mengangkat rumah panggung bersama-sama, dilihat dari atas seperti penonton di pokok kelapa. Perasaannya ialah
**gotong-royong petang hari**: tanah zaitun hangat, sawah muda, cahaya condong, lampion bila senja. Bukan "game teka-teki
generik": setiap objek ialah benda yang ada di kampung (kelapa, tiang elektrik dengan wayar kendur, pagar buluh, ayam, titi
papan, rumah jiran) dan rumah itu sendiri membawa tanda atap Melayu (silang gunting di hujung perabung).

## Keputusan rupa

| Perkara | Pilihan | Sebab |
|---|---|---|
| Pandangan | Atas serong: grid dari atas, objek tinggi "berdiri" `seni.tinggi_objek` (0.6) petak ke atas, bayang ke kanan bawah yang memanjang ke senja | ketinggian dibaca tanpa isometri; peraturan "tinggi menghalang, rendah lalu di bawah lantai" kelihatan |
| Rumah | Lajur kaki terbuka (rasuk, kayu usung buluh, pengusung jelas), atap dua cerun hanya atas 2×2 tengah pada `lantai_alpha` 0.72, serambi berlampu di satu hujung, tiang di bucu luar petak kaki | pemain mesti nampak DI MANA kaki (tidak boleh atas pagar/ayam/air) dan APA di bawah lantai (boleh) |
| Batu alas sasaran | 4 bulatan emas tepat di kedudukan tiang | menang = tiang mendarat atas batu; tiada anak panah atau teks |
| Pengusung | 3 setiap petak kaki (12), 5 di skrin tajuk (20); kulit, rambut, baju, kopiah/tudung/ikat dari senarai config, benih tetap | kampung yang pelbagai; orang yang sama kekal sama antara bingkai |
| Masa hari | `paletPada` mencampur `palet.pagi` → `palet.senja` ikut `masa_hari`; tepi langit + basuhan senja `multiply`; lampu bila > `lampu_mulai` | L1 pagi hingga L10 senja = perjalanan satu hari |
| Tajuk | Adegan senja (`seni.masa_hari_tajuk`) rumah berjalan di lorong sawah, lampion antara dua kelapa; kanvas mengisi ruang (mod cover) | satu momen yang diingati: rumah bergerak di bahu orang |
| Tipografi | Young Serif (OFL, satu fail 27 KB) untuk tajuk, nama level, kad; fon sistem untuk HUD dan butang | huruf serif tebal lembut seperti papan tanda kayu; tajuk berbayang keras coklat (tiada kabur) = huruf diukir |
| Butang Main | Papan emas (warna batu alas) dengan tepi bawah tebal yang tenggelam bila ditekan | satu-satunya warna terang di skrin; berkait dengan matlamat permainan |
| Yang ditolak | Isometri penuh; ikon/anak panah atas rumah; latar krim + aksen terakota; kaca/kabur | isometri mengelirukan grid; anak panah bersaing dengan pratonton; kabur = WebKit crash |

## Larangan yang dikuatkuasa ujian

- Tiada literal warna dalam `src/render/seni/` kecuali hitam/putih untuk teduhan (`tests/render/seni.test.ts`).
- Tiada `filter`, `shadowBlur` atau `backdrop-filter` (sama).
- Kurangkan gerakan (`prefers-reduced-motion`) mematikan goyang, riak, langkah dan debu; tetapan dalam permainan datang dalam P5.

## Belum (potongan lain)

Animasi gerak 120 ms / pusing 180 ms + goyang 3°, debu di kaki semasa main, sambutan menang (P6); kad penamat kenduri (P4b).
