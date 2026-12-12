<!-- translation-of: docs/user/12-ArchiveAndAchievements.md source-hash: 40a1d36fb48cc3e7 -->
# 12 — Arsip & Pencapaian

<!-- languages -->
[English](../12-ArchiveAndAchievements.md) · [العربية](../ar/12-ArchiveAndAchievements.md) · [Deutsch](../de/12-ArchiveAndAchievements.md) · [Español](../es/12-ArchiveAndAchievements.md) · [Français](../fr/12-ArchiveAndAchievements.md) · **Bahasa Indonesia** · [日本語](../ja/12-ArchiveAndAchievements.md) · [한국어](../ko/12-ArchiveAndAchievements.md) · [Português (Brasil)](../pt-BR/12-ArchiveAndAchievements.md) · [中文（简体）](../zh/12-ArchiveAndAchievements.md)
<!-- /languages -->

> **Lanjutan.** Anda tidak memerlukan bab ini untuk membangun, berbagi,
> meremiks, atau berjalan-jalan bersama teman: semua itu ada di
> [bab Bermain](README.md#bermain-baca-berurutan). Lanjutkan membaca bila Anda ingin tahu apa
> yang berjalan di baliknya.

> **Eksperimental.** Semua yang ada di sini dapat berubah atau dihapus di
> versi berikutnya, dan apa yang dihasilkannya mungkin tidak terbawa. Di
> halaman Catatan Bertanda Tangan, panel **Alat Dompet & Arsip** ditandai
> dengan lencana **Eksperimental**.

Alat Bitcoin, Base, dan IPFS di
[Bukti & Penyimpanan](11-EvidenceAndStorage.md) mencatat apa yang
diamatinya dalam arsip yang tahan lama di perangkat ini. Panduan ini
membahas arsip itu dan apa yang dibangun di atasnya: referensi antarcatatan
dan pencapaian.

Sebagian besar kartu ini ada di halaman Catatan Bertanda Tangan di bawah **Alat Dompet &
Arsip**, di tab **Alat Arsip** dan **Referensi & Pencapaian**.
Masing-masing menampilkan **Disimpan secara lokal** jika isinya tetap ada
setelah dimuat ulang.

Satu istilah yang dipakai di seluruh panduan: **identitas catatan** adalah
satu Catatan Jangkar Bitcoin atau Base (lihat
[Catatan Jangkar Bitcoin](11-EvidenceAndStorage.md#catatan-jangkar-bitcoin)).
Itu catatan di sebuah rantai, bukan orang.

## Arsip Pengamatan Catatan

Satu catatan yang tahan lama, di perangkat ini, berisi fakta-fakta yang
diamati alat IPFS, Bitcoin, dan Base. Arsip ini hanya menyimpan identitas
catatan dan pengamatan: tidak pernah koneksi dompet, kunci, atau
kredensial pinning.

### Arsip Pengamatan

Kartu **Arsip Pengamatan** menampilkan berapa banyak **Catatan** dan
**Pengamatan** yang disimpannya.

- **Tampilkan Arsip** membuka **Linimasa Pengamatan yang Diarsipkan**:
  setiap penerbitan dan verifikasi IPFS, setiap penyiaran, konfirmasi, dan
  bukti konten Bitcoin, serta setiap pengamatan pencantuman Base, berurutan
  menurut waktu, masing-masing menyebutkan domain, status, dan (jika
  relevan) lokator, txid, atau tinggi bloknya. Membukanya tidak menghubungi
  jaringan apa pun.
- **Kosongkan Arsip** adalah satu-satunya cara menghapus sesuatu dari
  arsip; semua hal lain hanya menambahkan ke dalamnya. Tombol ini nonaktif
  saat arsip kosong.

### Bukti Historis Jangkar Bitcoin

Fakta Bitcoin yang sama, dikelompokkan per ID jangkar, di sebuah kartu di
tab **Penjangkaran Blockchain**. **Tampilkan Jangkar Historis**, lalu
sebuah ID jangkar, menampilkan **Riwayat Penyiaran**, **Riwayat
Konfirmasi**, **Riwayat Bukti Konten**, **Perbandingan Posisi di Rantai**,
dan **Konsistensi Pengamatan**-nya, dengan ringkasan **Bukti Gabungan** dari
kelima jumlah itu. Jumlahnya menyatakan seberapa banyak yang dicatat, bukan
seberapa tepercaya.

### Mengekspor, mengimpor, dan memeriksa arsip

Kartu **Arsip Catatan** mengubah arsip menjadi file JSON:

- **Ekspor Arsip** menampilkan JSON dan tautan **Unduh Ekspor Arsip**.
- **Impor Arsip** menerima file atau JSON yang ditempel dan menampilkan
  pratinjau berapa banyak catatan dan pengamatan di dalamnya
  dibandingkan arsip saat ini. Hanya **Ganti Arsip Saat Ini** yang
  menerapkannya. Mengimpor **menggantikan** arsip saat ini (tidak
  menggabungkan) dan tidak dapat diurungkan. File yang tidak valid ditolak
  tanpa ada yang berubah.

**Periksa Arsip Eksternal** melihat isi sebuah ekspor tanpa mengimpornya.
Ini menampilkan versi skema file itu, jumlah fakta per domain (penerbitan
dan verifikasi IPFS; penyiaran, konfirmasi, bukti konten, dan identitas
catatan Bitcoin; pencantuman dan identitas catatan Base), jumlah fakta
lokal dan yang diimpor, peristiwa impor, sidik jarinya, serta ID jangkar
Bitcoin, indeks catatan IPFS, dan hash transaksi Base yang dimuatnya. Dari
sana:

- **Bandingkan dengan Arsip Saat Ini** mencantumkan, per domain, apa yang
  **Sama**, **Berubah**, **Hanya di saat ini**, **Hanya di eksternal**, atau
  memiliki **Asal berbeda**.
- **Tinjau Penggantian** (setelah perbandingan) menampilkan pratinjau apa
  yang akan diubah oleh penggantian, dengan jumlah dan sidik jari kedua
  arsip. Tombol **Ganti Arsip Saat Ini**-nya adalah impor yang sama seperti
  di atas. Mengganti menandai setiap fakta sebagai baru diimpor, sehingga
  sidik jari hasilnya berbeda dari milik file.

### Asal Arsip

Menunjukkan dari mana fakta berasal: **Fakta lokal** (diamati di perangkat
ini) dan **Fakta yang diimpor** (dari **Ganti Arsip Saat Ini**). Jika Anda
pernah mengimpor, **Impor Arsip** mencantumkan waktu, jumlah fakta, dan versi
skema setiap impor. Tidak ada jenis yang dianggap lebih tepercaya.

### Sidik Jari Arsip

Ringkasan SHA-256 dari setiap fakta dan tag asal di arsip. **Salin Sidik
Jari** menyalinnya. Untuk membandingkan dengan sidik jari dari tempat lain
(misalnya dari rekan), tempelkan di bawah **Bandingkan dengan Sidik Jari
Lain** dan klik **Bandingkan**:

| Hasil | Arti |
|---|---|
| **MATCH** | Kedua arsip berisi konten yang identik. |
| **DIFFERENT** | Tidak identik. |
| **INVALID_FINGERPRINT** | Yang Anda tempel bukan sidik jari SHA-256 sepanjang 64 karakter. |

Kecocokan hanya berarti isinya identik, bukan bahwa isinya benar, dan tidak
ada apa pun di sini yang menyebutkan arsip mana yang lebih baru.

## Referensi Catatan

Mencatat bahwa satu identitas catatan menunjuk ke identitas lain.

**Referensi Catatan → Tampilkan Referensi** membuka formulir: pilih
**Catatan sumber (yang membuat referensi)** dan **Catatan yang dirujuk
(yang ditunjuk)** dari identitas catatan Bitcoin dan Base yang Anda
ketahui (misalnya "Bitcoin — a1b2…c3d4 — content 9f8e…"), lalu klik
**Catat Referensi**. Sebuah catatan tidak dapat merujuk dirinya sendiri.
Referensi hanya pernah dibuat oleh Anda; tidak ada yang membuatnya secara
otomatis, dan remix di bagian lain aplikasi juga tidak.

Referensi sengaja tidak disebut remix: referensi mencatat bahwa penunjuk
itu ada, bukan apa artinya (remix, kutipan, balasan).

Referensi yang tercatat dicantumkan dari yang terlama, dengan rantai,
identitas singkat, hash konten, dan waktu pencatatan kedua sisi. Duplikat
tetap disimpan sebagai referensi terpisah.

**Graf Referensi Catatan** mengelompokkan referensi yang sama per
catatan: total untuk **Sisi**, **Catatan**, **Sumber berbeda**, dan
**Yang dirujuk berbeda**, dan untuk setiap catatan **Referensi keluar**
dan **Referensi masuk**-nya, yang dapat dibuka untuk melihat referensi
satu per satu. Jumlahnya bukan peringkat.

## Pencapaian

Sebuah identitas catatan mendapat lencana begitu melewati suatu ambang;
tidak ada yang perlu diklaim.

**Pencapaian → Tampilkan Pencapaian** mencantumkan lencana yang sudah
didapat sejauh ini. Nama lencana ditampilkan dalam bahasa Inggris di
aplikasi.

| Lencana | Ikon | Didapat saat |
|---|---|---|
| First publication (publikasi pertama) | 🏆 | Catatan jangkar Bitcoin atau Base pertama Anda. |
| Bitcoin publisher (penerbit Bitcoin) | ₿ | Yang Bitcoin pertama Anda. |
| Base publisher (penerbit Base) | 🔵 | Yang Base pertama Anda. |
| Multi-chain publisher (penerbit multi-rantai) | 🌐 | Catatan di lebih dari satu rantai. |
| Ten publications (sepuluh publikasi) | 🔟 | Yang ke-10, Bitcoin dan Base digabung. |
| One hundred publications (seratus publikasi) | 💯 | Yang ke-100. |

Klik sebuah lencana untuk melihat **Catatan Sumber**-nya (rantai, hash
konten, referensi rantai, waktu pembuatan) dan, jika tersedia, **Lihat
Siklus Hidup Catatan di Atas**, yang melompat ke siklus hidup catatan
itu.

Lima pencapaian lagi berasal dari referensi dan belum memiliki lencana:
**First reference created** (referensi pertama dibuat), **First reference
received** (referensi pertama diterima), **Referenced by 10 publications**
(dirujuk oleh 10 publikasi), **Referenced by 100 publications** (dirujuk
oleh 100 publikasi), dan **First cross-chain reference** (referensi lintas
rantai pertama, antara catatan Bitcoin dan Base). Semuanya dicantumkan
berdasarkan nama di **Profil Pencapaian**, tempat Anda memilih identitas
catatan dan melihat jumlah serta daftar lengkap pencapaiannya,
masing-masing dengan waktu didapatnya.

Pencapaian dimiliki identitas catatan, bukan orang: tidak ada apa pun di
sini yang mengaitkan catatan dengan seseorang.

## Dihentikan: papan peringkat, rekonsiliasi, dan label penerbit

Versi sebelumnya punya halaman Papan Peringkat: papan peringkat penerbit,
klaim snapshot penerbit yang ditandatangani, ruang kerja dan papan peringkat
rekonsiliasi, serta perbandingan ekspor bukti. ForkBuild tidak memeringkat
orang atau mencatat skor ([Pilar](../../Pillars.md#what-we-are-not-making)), jadi semuanya dihapus. Tautan lama
ke salah satu halaman itu membuka Beranda. Arsip yang disimpan saat halaman
itu masih ada tetap bisa dimuat dan diimpor, dengan semua catatan lainnya;
klaim papan peringkat dan keputusan rekonsiliasi di dalamnya dibuang.

Asosiasi Penerbit, yang memberi label nama penerbit pada catatan Anda untuk
halaman-halaman itu, juga dihapus. Label yang ada di arsip dibuang dengan
cara yang sama.
