# Menjadikan repo awam (P11, S5): untuk pemilik

Syarat Game Off: kod game mesti di repo GitHub awam sebelum menghantar di itch. Agen tidak menukar visibility repo
(larangan projek). Pemilik menjalankan langkah di bawah sendiri, kemudian membalas autopilot `ya paten v2` atau `repo
game-off awam`. Tarikh sasaran **28 Nov 2026**, paling lewat **1 Dis 2026**.

Ciptaan legasi: `hk-2026-game-off-2026-github-tema-shift` (paten: tidak, dasar v2).

## Langkah

1. Semak bahan awam dengan legasi (mesti keluar 0):

   ```sh
   cd ~/angkat-rumah
   ~/legasi/bin/legasi semak --kandidat README.md
   ~/legasi/bin/legasi semak --kandidat docs
   ```

2. Jadikan repo awam:

   ```sh
   gh repo edit aimanmalib/angkat-rumah --visibility public --accept-visibility-change-consequences
   ```

3. Sahkan (mesti `PUBLIC`):

   ```sh
   gh repo view aimanmalib/angkat-rumah --json visibility
   ```

4. Isi deskripsi dan topik repo dari `docs/HANTAR.md` §4 (laman repo GitHub, "About", ikon gear).

5. Selepas halaman itch diterbitkan, rekod tarikh terbit:

   ```sh
   ~/legasi/bin/legasi rekod-terbit --ciptaan hk-2026-game-off-2026-github-tema-shift --url <url halaman itch>
   ```

## Jika gerbang legasi menyekat

`legasi semak --repo-awam` memulangkan 2 untuk ciptaan yang belum difailkan, mengikut reka bentuk. Baris pemilik "paten tidak"
(dasar v2) ialah pelepasannya. Jika gerbang menyekat, rekod pelepasan dengan:

```sh
LEGASI_LANGKAU='Game Off 2026: paten tidak (pemilik, <tarikh>)' <arahan yang disekat>
```

## Undur

Repo boleh dijadikan private semula (`gh repo edit … --visibility private …`), tetapi salinan yang sudah diklon atau
diindeks kekal di luar. Tarik diri dari jam (S3 `batal`) = repo kekal private.
