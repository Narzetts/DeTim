<p align="center">
  <img src="assets/brand/logo.svg" alt="Logo DeTim" width="96" height="96">
</p>

<h1 align="center">DeTim</h1>

<p align="center"><strong>Pembagi kelompok tugas yang acak, seimbang, dan sepenuhnya berjalan di browser.</strong></p>

<p align="center">
  <code>HTML5</code> · <code>CSS3</code> · <code>JavaScript</code> · <code>LocalStorage</code> · <code>Tanpa dependensi</code>
</p>

<p align="center">
  <a href="#fitur">Fitur</a> ·
  <a href="#screenshot">Screenshot</a> ·
  <a href="#menjalankan-aplikasi">Menjalankan</a> ·
  <a href="#cara-menggunakan">Cara Menggunakan</a> ·
  <a href="Screenshot/PANDUAN.md">Panduan Lengkap</a>
</p>

---

DeTim membagi daftar nama menjadi beberapa kelompok tugas secara acak dan seimbang. Cocok untuk pembagian kelompok kelas, kerja kelompok, proyek, atau acara. Semua proses berjalan di browser: tidak ada akun, server, database, maupun pengiriman data ke pihak lain.

[![Hasil pembagian kelompok di DeTim](Screenshot/09-hasil-pembagian.png)](Screenshot/09-hasil-pembagian.png)

<p align="center"><sub>Hasil pembagian seimbang, lengkap dengan komposisi jenis kelamin di setiap kelompok.</sub></p>

> **Privasi sejak awal.** Anggota, hasil, dan riwayat disimpan di LocalStorage perangkat Anda. Tidak ada data yang dikirim ke server.

## Fitur

### Input dan anggota

- Input massal dengan satu nama per baris. Spasi berlebih dirapikan dan baris kosong diabaikan.
- Jenis kelamin dapat diisi langsung per baris dengan akhiran koma `L`/`P` atau `Laki-laki`/`Perempuan` tanpa membedakan huruf besar-kecil. Nama tanpa akhiran memakai dropdown jenis kelamin; koma lain tetap bagian nama (misalnya `Budi, S.Pd`).
- Deteksi nama ganda tanpa membedakan huruf besar dan kecil. Pratinjau nama ganda memakai nama tanpa akhiran jenis kelamin.
- Tambah, ubah, hapus, dan bersihkan anggota.
- Penghapusan anggota dapat diurungkan lewat notifikasi.
- Tanda **tidak hadir** per anggota. Anggota tetap tersimpan di daftar, tidak dihapus, dan tidak ikut dibagi saat kelompok dibuat.

### Pembagian kelompok

- Validasi jumlah kelompok: minimal 1, maksimal sama dengan jumlah anggota, dan hanya bilangan bulat.
- Dua mode pembagian: berdasarkan **jumlah kelompok** (bawaan) atau berdasarkan **maksimal orang per kelompok**. Pada mode maksimal orang per kelompok, jumlah kelompok dihitung otomatis sebagai pembulatan ke atas dari jumlah anggota hadir dibagi angka tersebut.
- Estimasi otomatis isi setiap kelompok sebelum pembagian dibuat, termasuk jumlah kelompok hasil perhitungan pada mode maksimal orang per kelompok.
- Animasi pengacakan nama dan indikator loading saat kelompok dibuat atau diacak ulang, dengan durasi singkat. Animasi dapat dilewati lewat tombol **Lewati animasi** atau tombol Escape, lalu fokus berpindah ke judul hasil.
- Pengacakan Fisher-Yates dengan pembagian seimbang. Selisih jumlah anggota antar kelompok maksimal satu.
- Hasil **Buat kelompok** atau **Acak ulang** yang menimpa hasil sebelumnya menampilkan tombol **Urungkan** pada notifikasi. Tombol tersebut mengembalikan kelompok, jumlah kelompok, mode pembagian, riwayat, dan sesi aktif seperti semula.
- Setiap anggota yang hadir muncul tepat satu kali. Tidak ada anggota yang hilang atau terduplikasi.
- Kartu kelompok muncul bergiliran dengan animasi ringan setelah pembagian dibuat atau sesi riwayat dibuka.
- Penambahan, penghapusan, dan perpindahan anggota dianimasikan halus tanpa menggeser fokus pengguna. Semua animasi dinonaktifkan saat `prefers-reduced-motion` aktif.
- Nama kelompok kustom dipertahankan saat acak ulang bila jumlah kelompok tetap sama.
- Anggota dapat dipindahkan antarkelompok atau diurutkan ulang dengan seret dan lepas (drag & drop), termasuk lewat ikon titik di layar sentuh.
- Pengguna keyboard dapat memfokuskan nama lalu memakai tombol panah untuk memindahkan anggota antar kelompok atau mengubah urutannya. Setiap kelompok selalu menyisakan minimal satu anggota.
- Peringatan jelas ketika daftar anggota atau jumlah kelompok berubah setelah hasil dibuat.

### Opsi lanjutan

Panel lipat **Opsi lanjutan** tersedia di bawah pengaturan jumlah kelompok. Pilihan di dalamnya tersimpan bersama data dan disalin ke setiap sesi riwayat:

- **Hindari pasangan berulang** memakai riwayat sesi lain untuk meminimalkan pasangan yang pernah sekelompok. Aturan bersama/terpisah dan keseimbangan tetap diprioritaskan.
- **Aturan "harus bersama" dan "jangan sekelompok"** dapat ditambah dan dihapus untuk anggota yang hadir. Aturan ganda, bentrok, atau tidak masuk akal ditolak dengan pesan langsung. Jika aturan mustahil dipenuhi saat kelompok dibuat, panel terbuka dan pesan penyebabnya ditampilkan tanpa menghasilkan kelompok.
- **Ketua kelompok acak** memilih satu ketua per kelompok dengan label **Ketua**. Ketua tersimpan di riwayat dan ikut tercantum saat menyalin, membagikan, atau mencetak hasil.
- **Topik tugas acak** memilih topik untuk setiap kelompok dari kumpulan topik bawaan. Topik disimpan bersama hasil kelompok dan ikut tercantum di kartu, salinan, berbagi, unduhan TXT, serta cetakan.
- **Topik tugas kustom** diisi satu topik per baris. Bila dibiarkan kosong, DeTim memakai 20 topik bawaan. Daftar topik kustom tersimpan di opsi lanjutan, salinan opsi pada riwayat, dan cadangan JSON.

### Mode presentasi

- Tombol **Mode presentasi** di bagian hasil membuka dialog presentasi yang menampilkan kelompok satu per satu, lalu membuka anggota kelompok tersebut satu per satu.
- Navigasi memakai tombol **Sebelumnya** dan **Berikutnya**, tombol panah kiri/kanan, PageUp/PageDown, Home/End, serta Escape untuk menutup. Fokus dikembalikan ke tombol pemicu setelah dialog ditutup.
- Setelah semua kelompok dan anggotanya terbuka, konfeti ringan ditampilkan sekali. Konfeti dan animasi lain nonaktif saat `prefers-reduced-motion` aktif.

### Ekspor dan berbagi

- Salin semua hasil atau salin satu kelompok saja.
- Bagikan semua hasil sebagai teks rapi melalui Web Share API; bila berbagi tidak tersedia, hasil disalin otomatis ke clipboard (tombol **Bagikan**).
- Unduh hasil sebagai TXT.
- Cetak atau simpan sebagai PDF melalui dialog cetak browser.
- Ekspor seluruh data (anggota, hasil, riwayat, opsi lanjutan, dan tema) sebagai cadangan JSON, lalu impor kembali kapan saja. Sebelum menimpa data saat ini, DeTim memvalidasi isi berkas dan meminta konfirmasi.

### Mode offline (PWA)

- DeTim dapat dipasang sebagai aplikasi web (PWA) dan dibuka kembali saat offline setelah kunjungan pertama.
- Web App Manifest, ikon, dan service worker disediakan tanpa pustaka eksternal. Service worker hanya didaftarkan pada protokol HTTP/HTTPS, bukan saat dibuka langsung sebagai `file://`.

### Riwayat dan pengelolaan data

- Riwayat maksimal 20 sesi. Sesi dapat dibuka kembali, dihapus satu per satu, atau dibersihkan seluruhnya. Setiap sesi menyimpan mode pembagian dan daftar topik kustom yang dipakai.
- **Daftar kelas tersimpan**: simpan daftar anggota saat ini dengan nama, lalu muat kembali atau hapus dengan konfirmasi. Nama daftar tidak boleh kosong atau sama (tanpa membedakan huruf besar-kecil), dan daftar anggota harus berisi minimal satu nama.
- Reset sesi mengosongkan anggota, hasil, mode pembagian, dan opsi lanjutan tanpa menghapus riwayat, daftar kelas tersimpan, maupun tema. Hapus semua data menghapus seluruh data DeTim, termasuk daftar kelas tersimpan.
- Cadangan JSON dapat diimpor untuk memulihkan data, dengan konfirmasi sebelum menimpa data yang ada.
- Mode gelap yang tersimpan dan diterapkan ke seluruh komponen.
- Tata letak responsif dari lebar 320 piksel hingga desktop.
- Penanganan penyimpanan lokal yang tidak tersedia, penuh, atau berisi data rusak.
- Nama pengguna dirender dengan `textContent`, bukan HTML, sehingga input tidak dapat menyisipkan markup atau skrip.

## Screenshot

Tangkapan layar berikut diambil dari DeTim V2.0 menggunakan Playwright dengan mesin Chromium headless. Tampilan desktop menggunakan viewport 1440×1000, halaman awal diambil sebagai full-page, dan tampilan mobile menggunakan 390×844. Klik gambar untuk membuka versi penuh.

### Alur utama

| Input massal dan deteksi nama ganda | Anggota terdaftar dengan penanda jenis kelamin |
| :---: | :---: |
| [![Input massal dan deteksi nama ganda](Screenshot/02-input-massal-dan-duplikat.png)](Screenshot/02-input-massal-dan-duplikat.png) | [![Anggota terdaftar dengan penanda jenis kelamin](Screenshot/03-anggota-terdaftar.png)](Screenshot/03-anggota-terdaftar.png) |

| Menentukan jumlah kelompok | Hasil dengan nama kelompok kustom |
| :---: | :---: |
| [![Menentukan jumlah kelompok](Screenshot/07-jumlah-kelompok-dan-estimasi.png)](Screenshot/07-jumlah-kelompok-dan-estimasi.png) | [![Hasil dengan nama kelompok kustom](Screenshot/11-hasil-nama-kustom.png)](Screenshot/11-hasil-nama-kustom.png) |

| Menyalin semua hasil | Riwayat pembagian |
| :---: | :---: |
| [![Menyalin semua hasil](Screenshot/14-salin-semua.png)](Screenshot/14-salin-semua.png) | [![Riwayat pembagian](Screenshot/18-riwayat.png)](Screenshot/18-riwayat.png) |

### Fitur lanjutan

| Menandai anggota tidak hadir | Opsi lanjutan dan aturan pasangan |
| :---: | :---: |
| [![Menandai anggota tidak hadir](Screenshot/27-anggota-tidak-hadir.png)](Screenshot/27-anggota-tidak-hadir.png) | [![Opsi lanjutan dan aturan pasangan](Screenshot/28-opsi-lanjutan-dan-aturan.png)](Screenshot/28-opsi-lanjutan-dan-aturan.png) |

| Hasil dengan ketua dan topik tugas | Animasi pengacakan dan tombol Lewati animasi |
| :---: | :---: |
| [![Hasil dengan ketua dan topik tugas](Screenshot/29-hasil-ketua-dan-topik.png)](Screenshot/29-hasil-ketua-dan-topik.png) | [![Animasi pengacakan dan tombol Lewati animasi](Screenshot/36-animasi-pengacakan.png)](Screenshot/36-animasi-pengacakan.png) |

| Ekspor cadangan JSON | Konfirmasi impor JSON |
| :---: | :---: |
| [![Ekspor cadangan JSON](Screenshot/33-kelola-cadangan-json.png)](Screenshot/33-kelola-cadangan-json.png) | [![Konfirmasi impor JSON](Screenshot/34-impor-konfirmasi.png)](Screenshot/34-impor-konfirmasi.png) |

### Mode presentasi

| Mode presentasi kelompok | Membuka anggota kelompok satu per satu |
| :---: | :---: |
| [![Mode presentasi kelompok](Screenshot/30-presentasi-kelompok.png)](Screenshot/30-presentasi-kelompok.png) | [![Membuka anggota kelompok satu per satu](Screenshot/31-presentasi-anggota.png)](Screenshot/31-presentasi-anggota.png) |

| Konfeti di akhir presentasi | Mode presentasi di layar ponsel |
| :---: | :---: |
| [![Konfeti di akhir presentasi](Screenshot/32-presentasi-konfeti.png)](Screenshot/32-presentasi-konfeti.png) | [![Mode presentasi di layar ponsel](Screenshot/35-presentasi-ponsel.png)](Screenshot/35-presentasi-ponsel.png) |

### Tampilan mobile

| Formulir di layar ponsel | Hasil kelompok di layar ponsel |
| :---: | :---: |
| [![Formulir di layar ponsel](Screenshot/25-mobile-form.png)](Screenshot/25-mobile-form.png) | [![Hasil kelompok di layar ponsel](Screenshot/26-mobile-hasil.png)](Screenshot/26-mobile-hasil.png) |

<details>
<summary><strong>Lihat galeri lengkap — 36 screenshot</strong></summary>

#### 1. Memulai dan Menambah Anggota

| 01 · Halaman awal | 02 · Input massal dan deteksi nama ganda |
| :---: | :---: |
| [![Halaman awal](Screenshot/01-halaman-awal.png)](Screenshot/01-halaman-awal.png) | [![Input massal dan deteksi nama ganda](Screenshot/02-input-massal-dan-duplikat.png)](Screenshot/02-input-massal-dan-duplikat.png) |

| 03 · Anggota terdaftar dengan penanda jenis kelamin | 04 · Mengubah nama dan jenis kelamin anggota |
| :---: | :---: |
| [![Anggota terdaftar dengan penanda jenis kelamin](Screenshot/03-anggota-terdaftar.png)](Screenshot/03-anggota-terdaftar.png) | [![Mengubah nama dan jenis kelamin anggota](Screenshot/04-ubah-anggota.png)](Screenshot/04-ubah-anggota.png) |

| 05 · Menghapus anggota dan mengurungkannya | 06 · Konfirmasi hapus semua anggota |
| :---: | :---: |
| [![Menghapus anggota dan mengurungkannya](Screenshot/05-hapus-anggota-urungkan.png)](Screenshot/05-hapus-anggota-urungkan.png) | [![Konfirmasi hapus semua anggota](Screenshot/06-konfirmasi-hapus-anggota.png)](Screenshot/06-konfirmasi-hapus-anggota.png) |

<p align="center">
  <a href="Screenshot/27-anggota-tidak-hadir.png"><img src="Screenshot/27-anggota-tidak-hadir.png" alt="Menandai anggota tidak hadir" width="540"></a><br>
  <sub>27 · Menandai anggota tidak hadir</sub>
</p>

#### 2. Mengatur Kelompok dan Membuat Hasil

| 07 · Menentukan jumlah kelompok | 08 · Validasi jumlah kelompok |
| :---: | :---: |
| [![Menentukan jumlah kelompok](Screenshot/07-jumlah-kelompok-dan-estimasi.png)](Screenshot/07-jumlah-kelompok-dan-estimasi.png) | [![Validasi jumlah kelompok](Screenshot/08-validasi-jumlah-kelompok.png)](Screenshot/08-validasi-jumlah-kelompok.png) |

| 09 · Hasil pembagian kelompok | 10 · Mengubah nama kelompok |
| :---: | :---: |
| [![Hasil pembagian kelompok](Screenshot/09-hasil-pembagian.png)](Screenshot/09-hasil-pembagian.png) | [![Mengubah nama kelompok](Screenshot/10-ubah-nama-kelompok.png)](Screenshot/10-ubah-nama-kelompok.png) |

| 11 · Hasil dengan nama kelompok kustom | 12 · Hasil ditandai kedaluwarsa |
| :---: | :---: |
| [![Hasil dengan nama kelompok kustom](Screenshot/11-hasil-nama-kustom.png)](Screenshot/11-hasil-nama-kustom.png) | [![Hasil ditandai kedaluwarsa](Screenshot/12-hasil-kedaluwarsa.png)](Screenshot/12-hasil-kedaluwarsa.png) |

| 13 · Acak ulang dengan data terbaru | 28 · Opsi lanjutan dan aturan pasangan |
| :---: | :---: |
| [![Acak ulang dengan data terbaru](Screenshot/13-acak-ulang-data-terbaru.png)](Screenshot/13-acak-ulang-data-terbaru.png) | [![Opsi lanjutan dan aturan pasangan](Screenshot/28-opsi-lanjutan-dan-aturan.png)](Screenshot/28-opsi-lanjutan-dan-aturan.png) |

| 29 · Hasil dengan ketua dan topik tugas | 36 · Animasi pengacakan dan tombol Lewati animasi |
| :---: | :---: |
| [![Hasil dengan ketua dan topik tugas](Screenshot/29-hasil-ketua-dan-topik.png)](Screenshot/29-hasil-ketua-dan-topik.png) | [![Animasi pengacakan dan tombol Lewati animasi](Screenshot/36-animasi-pengacakan.png)](Screenshot/36-animasi-pengacakan.png) |

#### 3. Menyalin, Mengunduh, dan Mencetak

| 14 · Menyalin semua hasil | 15 · Menyalin satu kelompok |
| :---: | :---: |
| [![Menyalin semua hasil](Screenshot/14-salin-semua.png)](Screenshot/14-salin-semua.png) | [![Menyalin satu kelompok](Screenshot/15-salin-kelompok.png)](Screenshot/15-salin-kelompok.png) |

| 16 · Mengunduh hasil sebagai TXT | 17 · Pratinjau cetak dan simpan PDF |
| :---: | :---: |
| [![Mengunduh hasil sebagai TXT](Screenshot/16-unduh-txt.png)](Screenshot/16-unduh-txt.png) | [![Pratinjau cetak dan simpan PDF](Screenshot/17-cetak-pratinjau.png)](Screenshot/17-cetak-pratinjau.png) |

#### 4. Mode Presentasi

| 30 · Mode presentasi kelompok | 31 · Membuka anggota kelompok satu per satu |
| :---: | :---: |
| [![Mode presentasi kelompok](Screenshot/30-presentasi-kelompok.png)](Screenshot/30-presentasi-kelompok.png) | [![Membuka anggota kelompok satu per satu](Screenshot/31-presentasi-anggota.png)](Screenshot/31-presentasi-anggota.png) |

<p align="center">
  <a href="Screenshot/32-presentasi-konfeti.png"><img src="Screenshot/32-presentasi-konfeti.png" alt="Konfeti di akhir presentasi" width="540"></a><br>
  <sub>32 · Konfeti di akhir presentasi</sub>
</p>

#### 5. Riwayat, Cadangan, dan Pengelolaan Data

| 18 · Riwayat pembagian | 19 · Membuka sesi dari riwayat |
| :---: | :---: |
| [![Riwayat pembagian](Screenshot/18-riwayat.png)](Screenshot/18-riwayat.png) | [![Membuka sesi dari riwayat](Screenshot/19-buka-sesi-riwayat.png)](Screenshot/19-buka-sesi-riwayat.png) |

| 20 · Konfirmasi hapus satu sesi | 21 · Konfirmasi hapus semua riwayat |
| :---: | :---: |
| [![Konfirmasi hapus satu sesi](Screenshot/20-hapus-sesi-dialog.png)](Screenshot/20-hapus-sesi-dialog.png) | [![Konfirmasi hapus semua riwayat](Screenshot/21-hapus-riwayat-dialog.png)](Screenshot/21-hapus-riwayat-dialog.png) |

| 22 · Pengelolaan data di footer | 23 · Konfirmasi reset sesi |
| :---: | :---: |
| [![Pengelolaan data di footer](Screenshot/22-pengelolaan-data.png)](Screenshot/22-pengelolaan-data.png) | [![Konfirmasi reset sesi](Screenshot/23-reset-sesi-dialog.png)](Screenshot/23-reset-sesi-dialog.png) |

| 24 · Konfirmasi hapus semua data | 33 · Ekspor cadangan JSON |
| :---: | :---: |
| [![Konfirmasi hapus semua data](Screenshot/24-hapus-semua-data-dialog.png)](Screenshot/24-hapus-semua-data-dialog.png) | [![Ekspor cadangan JSON](Screenshot/33-kelola-cadangan-json.png)](Screenshot/33-kelola-cadangan-json.png) |

<p align="center">
  <a href="Screenshot/34-impor-konfirmasi.png"><img src="Screenshot/34-impor-konfirmasi.png" alt="Konfirmasi impor JSON" width="540"></a><br>
  <sub>34 · Konfirmasi impor JSON</sub>
</p>

#### 6. Tampilan Mobile

| 25 · Formulir di layar ponsel | 26 · Hasil kelompok di layar ponsel |
| :---: | :---: |
| [![Formulir di layar ponsel](Screenshot/25-mobile-form.png)](Screenshot/25-mobile-form.png) | [![Hasil kelompok di layar ponsel](Screenshot/26-mobile-hasil.png)](Screenshot/26-mobile-hasil.png) |

<p align="center">
  <a href="Screenshot/35-presentasi-ponsel.png"><img src="Screenshot/35-presentasi-ponsel.png" alt="Mode presentasi di layar ponsel" width="540"></a><br>
  <sub>35 · Mode presentasi di layar ponsel</sub>
</p>

</details>

Panduan langkah demi langkah untuk setiap alur tersedia di **[Screenshot/PANDUAN.md](Screenshot/PANDUAN.md)**. Untuk galeri interaktif, buka `Screenshot/index.html` di browser setelah mengunduh repo.

## Menjalankan Aplikasi

Tidak ada instalasi, build, atau dependensi runtime.

### Cara langsung

Buka `index.html` di browser. Aplikasi dapat digunakan langsung dari berkas lokal, termasuk penyimpanan data dan font. Cara ini sudah diuji di Microsoft Edge berbasis Chromium.

Beberapa browser membatasi LocalStorage atau clipboard pada alamat `file://`. Jika fitur salin atau penyimpanan tidak berjalan, gunakan server lokal.

### Server lokal

Dari folder proyek, jalankan salah satu perintah berikut:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser.

Alternatif dengan Node.js:

```bash
npx serve .
```

Server lokal hanya menyajikan berkas statis. Tidak ada backend aplikasi.

### Mode offline (PWA)

Untuk mencoba mode offline dan pemasangan PWA, jalankan aplikasi lewat server lokal di `http://localhost` (atau HTTPS). Setelah halaman pertama selesai dimuat, service worker menyimpan semua berkas aplikasi ke cache browser.

1. Buka `http://localhost:8000` di browser desktop atau ponsel.
2. Muat ulang sekali agar service worker aktif, lalu hentikan server atau pilih mode **Offline** di DevTools.
3. Muat ulang halaman. DeTim tetap terbuka dan dapat dipakai; data tetap tersimpan di LocalStorage perangkat.
4. Di browser yang mendukung, gunakan menu **Install app** / **Tambahkan ke layar utama** untuk memasang DeTim.

Pembukaan langsung lewat `file://` tidak mendaftarkan service worker, sehingga mode offline tidak tersedia pada cara tersebut. Aplikasi tetap berfungsi normal tanpa service worker.

## Cara Menggunakan

1. Tempel atau ketik daftar nama di kolom input, satu nama per baris. Tambahkan akhiran `, L`/`, P` atau `, Laki-laki`/`, Perempuan` bila ingin mengisi jenis kelamin langsung; koma lain tetap bagian nama.
2. Klik **Tambahkan anggota**. Nama ganda akan dilewati dan jumlahnya diberitahukan. Akhiran jenis kelamin pada baris mengalahkan pilihan dropdown, sedangkan nama tanpa akhiran memakai dropdown tersebut.
3. Periksa daftar anggota. Gunakan tombol pensil untuk mengubah nama dan jenis kelamin, tombol hadir/tidak hadir, dan tombol hapus untuk membuang anggota. Untuk menyimpan daftar saat ini, isi nama di **Daftar kelas tersimpan** lalu klik **Simpan**; daftar dapat dimuat kembali atau dihapus dengan konfirmasi.
4. Tentukan pembagian: pilih mode **Jumlah kelompok** lalu isi angka 1 sampai jumlah anggota hadir, atau pilih mode **Maksimal orang per kelompok** agar jumlah kelompok dihitung otomatis dengan pembulatan ke atas.
5. Klik **Buat kelompok**. Hasil muncul sebagai kartu kelompok yang dapat disalin atau dicetak. Bila hasil sebelumnya tertimpa, gunakan tombol **Urungkan** pada notifikasi untuk mengembalikannya.
6. Buka **Opsi lanjutan** bila perlu, lalu aktifkan **Hindari pasangan berulang**, **Ketua kelompok acak**, **Topik tugas acak**, atau tambahkan aturan **harus bersama** / **jangan sekelompok**. Isi **Topik tugas kustom** dengan satu topik per baris bila ingin memakai topik sendiri; kosongkan untuk memakai 20 topik bawaan. Opsi topik kustom, ketua, dan aturan ikut tersimpan serta disalin ke riwayat.
7. Untuk mengubah anggota kelompok, seret nama ke kelompok lain atau ke posisi lain di kelompok yang sama. Di layar sentuh, seret ikon titik di kiri nama. Pengguna keyboard dapat memfokuskan nama lalu memakai tombol panah: kiri/kanan memindahkan ke kelompok sebelah, atas/bawah mengubah urutan. Perpindahan dapat diurungkan lewat notifikasi.
8. Gunakan **Acak ulang** untuk susunan baru. Bila jumlah kelompok sama, nama kelompok yang sudah diubah tetap dipertahankan. Hasil sebelumnya juga dapat dikembalikan lewat tombol **Urungkan** pada notifikasi.
9. Klik **Mode presentasi** untuk membuka kelompok dan anggotanya satu per satu. Gunakan tombol **Berikutnya**/**Sebelumnya** atau tombol panah, PageUp/PageDown, Home/End, dan Escape untuk menutup.
10. Buka bagian **Riwayat** untuk menampilkan kembali sesi sebelumnya.
11. Gunakan **Salin semua**, **Bagikan**, **Unduh TXT**, atau **Cetak** pada bagian hasil. Untuk PDF, pilih **Save as PDF** di dialog cetak browser.
12. Di panel pengelolaan data, gunakan **Ekspor JSON** untuk mengunduh cadangan, atau **Impor JSON** untuk memulihkan cadangan. Impor yang valid meminta konfirmasi sebelum menimpa data saat ini.
13. Gunakan **Reset sesi** untuk mengosongkan anggota dan hasil tanpa menghapus riwayat, daftar kelas tersimpan, maupun tema. Gunakan **Hapus semua data** untuk menghapus seluruh data DeTim, termasuk daftar kelas tersimpan dan tema.

Jika daftar anggota atau jumlah kelompok diubah setelah hasil dibuat, DeTim menandai hasil lama sebagai kedaluwarsa. Hasil lama tidak ditampilkan sebagai hasil terbaru. Klik **Acak ulang dengan data terbaru** untuk membuat susunan baru.

Nama yang masih berada di kolom input dan belum ditambahkan akan menghalangi pembuatan kelompok. DeTim meminta nama tersebut ditambahkan lebih dulu agar tidak ada anggota yang terlewat tanpa pemberitahuan.

## Ekspor dan Cetak

| Aksi | Hasil |
| --- | --- |
| **Salin semua** | Menyalin seluruh kelompok dalam format teks yang mudah dibaca. Catatan hasil kedaluwarsa ikut disertakan bila relevan. |
| **Salin** pada kartu | Menyalin satu kelompok saja. |
| **Unduh TXT** | Menghasilkan berkas bernama `DeTim-Hasil-Kelompok-YYYY-MM-DD.txt`. |
| **Cetak** | Menampilkan lembar cetak khusus berisi nama kelompok, ketua, topik, semua anggota, tanggal, dan keterangan hasil kedaluwarsa bila ada. Navigasi, formulir, tombol, dan dekorasi layar tidak ikut tercetak. |
| **Ekspor JSON** | Mengunduh seluruh data aplikasi sebagai `DeTim-Data-YYYY-MM-DD.json`. |
| **Impor JSON** | Membaca dan memvalidasi berkas cadangan DeTim (maksimal 5 MB), meminta konfirmasi, lalu mengganti seluruh data saat ini. |

Dialog cetak browser dapat dipakai untuk menyimpan hasil sebagai PDF tanpa pustaka tambahan.

Ketua kelompok, topik tugas (termasuk hasil pemilihan dari topik kustom), dan aturan pasangan yang tersimpan ikut tercantum pada salinan, berbagi, unduhan TXT, dan cetakan. Cadangan JSON juga menyimpan mode pembagian dan daftar kelas tersimpan. Berkas impor harus berupa cadangan JSON DeTim versi 1 atau 2. Berkas rusak, versi tidak didukung, atau struktur data yang tidak valid ditolak dengan pesan yang jelas tanpa mengubah data saat ini.

## Penyimpanan Lokal

DeTim memakai satu kunci LocalStorage:

```text
detim_app_data
```

Data disimpan sebagai JSON berversi (versi 2). Perubahan anggota, hasil, mode pembagian, daftar kelas tersimpan, riwayat, opsi lanjutan, dan tema disimpan otomatis bila penyimpanan tersedia. Data versi 1 dari rilis lama tetap dibaca dan dimigrasikan otomatis.

Contoh struktur ringkas:

```json
{
  "version": 2,
  "members": [
    { "name": "Dennis Naufal Orlando", "gender": "male" },
    { "name": "Andi Saputra", "gender": "" },
    { "name": "Budi Santoso", "gender": "male", "absent": true }
  ],
  "groupCount": 1,
  "groupMode": "count",
  "maxPerGroup": 5,
  "groups": [
    {
      "id": "g1",
      "name": "Kelompok 1",
      "leader": "Dennis Naufal Orlando",
      "topic": "Literasi keuangan",
      "members": [{ "name": "Dennis Naufal Orlando", "gender": "male" }]
    }
  ],
  "history": [],
  "activeSessionId": null,
  "savedClasses": [
    {
      "id": "class-1",
      "name": "X IPA 1",
      "createdAt": "2026-11-17T03:30:00.000Z",
      "updatedAt": "2026-11-17T03:30:00.000Z",
      "members": [{ "name": "Dennis Naufal Orlando", "gender": "male" }]
    }
  ],
  "options": {
    "avoidRepeatedPairs": false,
    "leaders": true,
    "topics": true,
    "customTopics": ["Literasi keuangan", "Energi terbarukan"],
    "rules": {
      "together": [],
      "separate": []
    }
  },
  "settings": {
    "theme": "light"
  }
}
```

`activeSessionId` menunjuk sesi riwayat yang sedang ditampilkan. `groupMode` berisi `"count"` untuk jumlah kelompok atau `"perGroup"` untuk maksimal orang per kelompok dengan nilai `maxPerGroup`. Data riwayat menyimpan id sesi, nama sesi, tanggal, daftar anggota, jumlah kelompok, mode pembagian, hasil kelompok, dan salinan opsi lanjutan. `customTopics` hanya muncul bila berisi topik kustom; tanpa field itu DeTim memakai 20 topik bawaan. `savedClasses` berisi daftar kelas tersimpan beserta salinan anggota, jenis kelamin, dan penanda tidak hadir. `leader` dan `topic` bersifat opsional; keduanya hanya muncul bila fitur ketua atau topik aktif saat kelompok dibuat. Riwayat dibatasi 20 sesi dan sesi tertua dibuang saat batas terlampaui.

Data hanya tersimpan di profil browser perangkat tersebut. Menghapus data situs dari browser juga menghapus data DeTim. Tidak ada sinkronisasi antarperangkat. Gunakan **Ekspor JSON** untuk membuat cadangan dan **Impor JSON** untuk memulihkannya di perangkat atau browser lain. Isi berkas cadangan sama dengan struktur di atas; impor memvalidasi versi 1/2, tipe data, serta membuang entri yang tidak valid, lalu meminta konfirmasi sebelum menimpa data saat ini. Ukuran berkas impor dibatasi 5 MB.

Jika JSON rusak atau strukturnya tidak dikenali, DeTim memulai dari keadaan kosong, menampilkan peringatan, dan tidak menimpa data lama sampai pengguna melakukan perubahan. Jika penyimpanan tidak tersedia, aplikasi tetap dapat dipakai selama tab terbuka dengan peringatan yang jelas. Jika kuota penyimpanan penuh, perubahan tetap ada di tab tersebut dan pengguna diminta menghapus sebagian riwayat.

## Teknologi

- HTML5 untuk struktur halaman.
- CSS3 untuk desain, mode gelap, tampilan cetak, dan tata letak responsif.
- JavaScript ES6+ tanpa framework, dibagi ke beberapa modul dengan namespace `window.DeTim`.
- LocalStorage untuk data aplikasi.
- Clipboard API dengan fallback `document.execCommand("copy")`.
- Web Share API dengan fallback salin ke clipboard.
- Blob dan object URL untuk unduhan TXT dan JSON; File API untuk membaca berkas impor.
- Browser Print API untuk cetak dan simpan sebagai PDF.
- Web App Manifest, ikon PNG, dan Service Worker untuk pemasangan PWA dan mode offline.

Tidak ada React, Vue, Angular, Next.js, backend, database, autentikasi, proses build, atau dependensi runtime eksternal.

Font Inter disematkan sebagai data URI di `css/fonts.css`. Berkas sumber `assets/fonts/inter-latin-var.woff2` dan lisensi SIL Open Font License disertakan di folder yang sama.

## Struktur Proyek

```text
DeTim/
├── index.html
├── manifest.webmanifest          (manifest PWA)
├── sw.js                         (service worker offline)
├── README.md
├── assets/
│   ├── brand/
│   │   ├── logo.svg
│   │   └── logo-512.png
│   ├── fonts/
│   │   ├── inter-latin-var.woff2
│   │   └── OFL.txt
│   └── icons/
│       ├── apple-touch-icon.png
│       ├── favicon-32.png
│       ├── favicon.svg
│       ├── icon-192.png
│       ├── icon-512.png
│       ├── icon-maskable-192.png
│       └── icon-maskable-512.png
├── css/
│   ├── fonts.css                (font Inter tersemat)
│   ├── style.css                (token warna, tipografi, layout dasar)
│   ├── components.css           (komponen, dialog, presentasi, toast, tampilan cetak)
│   └── responsive.css           (breakpoint, target sentuh, reduced motion)
├── js/
│   ├── storage.js               (LocalStorage, validasi, ekspor/impor, restore)
│   ├── grouping.js              (Fisher-Yates, pembagian, aturan, ketua dan topik acak)
│   ├── members.js               (normalisasi nama, akhiran jenis kelamin, duplikat, edit, hapus)
│   ├── history.js               (sesi, mode pembagian, tanggal, upsert, hapus)
│   ├── classes.js               (daftar kelas tersimpan: simpan, muat, hapus)
│   ├── export.js                (clipboard, berbagi, TXT, JSON, tampilan cetak)
│   └── app.js                   (inisialisasi, render, presentasi, PWA, event, tema)
├── Screenshot/
│   ├── 01-halaman-awal.png
│   ├── ...                      (26 tangkapan layar)
│   ├── 26-mobile-hasil.png
│   ├── PANDUAN.md               (panduan langkah demi langkah)
│   ├── index.html               (galeri screenshot)
│   └── shots.json               (metadata screenshot)
└── tests/
    └── core.test.cjs            (tes logika inti dengan Node.js)
```

## Pengujian

Tes logika inti dapat dijalankan dengan Node.js 20 atau lebih baru:

```bash
node tests/core.test.cjs
```

Saat ini: **63 passed, 0 failed**.

Tes tersebut mencakup:

- pengacakan dan seluruh kombinasi ukuran kelompok,
- pemindahan anggota antarkelompok dan pengurutan ulang tanpa mengosongkan kelompok,
- validasi jumlah kelompok,
- mode maksimal orang per kelompok: validasi, konversi jumlah kelompok dengan pembulatan ke atas, dan pemeriksaan ukuran kelompok,
- normalisasi nama dan deteksi duplikat,
- akhiran jenis kelamin per baris (`L`/`P`, `Laki-laki`/`Perempuan`), prioritas atas dropdown, koma lain dalam nama, dan pratinjau nama tanpa akhiran,
- edit dan hapus anggota, termasuk penanda tidak hadir yang tetap tersimpan,
- daftar kelas tersimpan: validasi nama, pencegahan duplikat, salin anggota, muat, hapus, normalisasi data, dan cadangan JSON,
- pembuatan, pembaruan, pembatasan 20 sesi, dan penghapusan riwayat,
- validasi data LocalStorage, data rusak, kuota penuh, dan penyimpanan tidak tersedia,
- opsi lanjutan: aturan bersama/terpisah, penolakan aturan bentrok dan mustahil, penghindaran pasangan berulang berdasarkan riwayat, ketua kelompok acak, topik tugas acak, topik kustom beserta fallback 20 topik bawaan, serta kompatibilitas data lama,
- ekspor/impor JSON: serialisasi, validasi berkas rusak, versi salah, tipe data salah, data kosong tidak valid, dan kompatibilitas topik/ketua/mode pembagian/daftar kelas,
- struktur HTML untuk panel opsi, mode pembagian, topik kustom, daftar kelas tersimpan, tombol JSON, dialog presentasi, serta kelengkapan manifest PWA dan daftar precache service worker.

Pengujian browser tahap awal menjalankan 39 skenario dengan Playwright dan Microsoft Edge. Cakupannya meliputi input massal, validasi, pembagian seimbang, acak ulang, nama kelompok kustom, edit dan hapus, undo, persistensi setelah reload, mode gelap, clipboard, unduhan TXT, cetak dan PDF, riwayat, reset, hapus semua data, data kedaluwarsa, penyimpanan rusak, kuota penuh, penyimpanan tidak tersedia, keamanan rendering, keyboard, serta tata letak responsif. Tidak ada error konsol atau error halaman pada pengujian HTTP maupun pembukaan langsung sebagai berkas lokal.

Pengujian browser Tahap 3 mencakup topik acak, ekspor dan impor JSON (termasuk konfirmasi, pembatalan, berkas tidak valid, dan ukuran berlebih), mode presentasi dengan keyboard dan pengembalian fokus, konfeti setelah semua kelompok terbuka, `prefers-reduced-motion`, tata letak ponsel 390×844, serta pendaftaran service worker dan pemuatan ulang saat offline melalui server lokal.

Pengujian browser V2.5 menggunakan Playwright dengan Chromium headless untuk kelima fitur baru: urungkan pembuatan/acak ulang kelompok (termasuk pemulihan jumlah kelompok, mode pembagian, riwayat, dan sesi aktif), akhiran jenis kelamin pada input massal, topik tugas kustom beserta fallback topik bawaan, mode maksimal orang per kelompok, serta daftar kelas tersimpan (simpan, muat, hapus dengan konfirmasi, reset sesi, dan hapus semua data). Pengujian juga mencakup persistensi setelah reload, precache service worker `detim-offline-v5`, mode terang dan gelap, tampilan ponsel 390×844 serta 320×568 tanpa overflow horizontal, target sentuh minimal 44 piksel, alur keyboard, dan pembukaan langsung melalui `file://` tanpa error konsol.

## Tema dan Aksesibilitas

- Mode gelap tetap didukung lewat token warna dan tema tersimpan, tanpa tombol tema di header.
- Palet DeTim memakai tiga warna: `#930031` untuk warna utama, `#FFA500` untuk aksen, dan `#FFF2A7` untuk sorotan. Latar memakai turunan krem netral agar tampilan lebih tenang; mode gelap memakai turunan gelap dari palet yang sama.
- Warna mode gelap memakai token terpisah, bukan pembalikan warna otomatis.
- Semua tombol memiliki label yang jelas, termasuk tombol ikon.
- Navigasi keyboard didukung, termasuk skip link, fokus yang terlihat, edit anggota dan nama kelompok dengan Enter, serta Escape untuk membatalkan edit atau dialog.
- Dialog **Mode presentasi** dapat dikendalikan dengan tombol panah, PageUp/PageDown, Home/End, dan Escape; fokus awal berada di judul dialog dan dikembalikan ke tombol pemicu setelah ditutup. Status langkah diumumkan lewat area `aria-live`.
- Perubahan status diumumkan melalui area `aria-live`.
- Kontras teks memenuhi WCAG AA pada pasangan warna utama di kedua tema. Batas kolom input, stepper jumlah kelompok, dan tombol sekunder memenuhi kontras non-teks 3:1.
- Pemeriksaan axe-core menghasilkan 0 pelanggaran pada mode terang, mode gelap, dialog konfirmasi, dan tampilan mobile.
- Animasi dinonaktifkan atau dipersingkat saat pengguna mengaktifkan `prefers-reduced-motion`; konfeti mode presentasi tidak dibuat sama sekali.
- Tata letak diuji pada lebar 320, 390, 768, 1024, dan 1440 piksel tanpa overflow horizontal. Target sentuh pada perangkat sentuh berukuran minimal 44 x 44 piksel.

## Batasan yang Diketahui

- Data tidak disinkronkan antarperangkat atau antarbrowser. Tidak ada akun atau cadangan cloud.
- Riwayat dibatasi 20 sesi. Sesi tertua otomatis dihapus saat batas terlampaui.
- Nama kelompok kustom dipertahankan berdasarkan posisi hanya jika jumlah kelompok saat acak ulang sama. Jika jumlah kelompok berubah, nama kembali ke nama default.
- Membuka sesi riwayat mengganti daftar anggota dan hasil yang sedang aktif. Nama yang masih ada di kolom input dan belum ditambahkan akan hilang.
- Penghapusan sesi aktif atau seluruh riwayat tidak menghapus hasil yang sedang tampil. Hasil tersebut tetap ada setelah halaman dimuat ulang, tetapi tidak lagi tercatat sebagai sesi riwayat.
- Clipboard dan dialog cetak bergantung pada izin serta dukungan browser. Jika clipboard diblokir, DeTim menampilkan pesan error dan tidak mengklaim berhasil.
- LocalStorage dapat dibatasi oleh mode privat, kebijakan browser, atau kuota perangkat.
- Pembukaan langsung melalui `file://` sudah diuji di Chromium. Sebagian browser lain dapat membatasi LocalStorage atau clipboard pada alamat berkas, sehingga server lokal lebih disarankan.
- Mode offline (service worker) hanya berjalan pada `http://localhost`, `127.0.0.1`, atau HTTPS sesuai kebijakan browser; tidak aktif saat halaman dibuka lewat `file://`. Kunjungan pertama tetap memerlukan koneksi, dan pembaruan service worker baru aktif setelah halaman dimuat ulang.
- Impor JSON mengganti seluruh data saat ini setelah konfirmasi dan tidak dapat diurungkan. Berkas harus berformat cadangan DeTim versi 1 atau 2 dan berukuran maksimal 5 MB. Entri yang tidak lolos validasi dibuang; impor ditolak bila seluruh isi berkas tidak valid.
- Daftar kelas tersimpan disimpan di perangkat yang sama seperti data lainnya dan tidak disinkronkan. Nama daftar kelas harus unik tanpa membedakan huruf besar-kecil; menyimpan dengan nama yang sudah ada ditolak.
- Tombol **Urungkan** pada notifikasi pembuatan/acak ulang hanya tersedia selama notifikasi masih tampil dan belum ada hasil baru lain yang dibuat. Undo mengembalikan kelompok, jumlah kelompok, mode pembagian, riwayat, dan sesi aktif, tetapi tidak mengubah daftar anggota atau opsi lanjutan saat ini.
- Topik tugas diacak dari daftar topik kustom bila diisi, atau dari 20 topik bawaan bila kosong. Bila jumlah kelompok melebihi jumlah topik yang tersedia, topik dapat terulang, tetapi tidak berurutan sama untuk kelompok yang bersebelahan.
- Konfeti hanya muncul setelah semua kelompok dan anggota dibuka dalam mode presentasi, dan tidak dibuat saat `prefers-reduced-motion` aktif.
- Aksesibilitas telah diuji dengan axe-core dan alur keyboard, tetapi ini bukan audit sertifikasi WCAG formal.

## Lisensi Font

Font Inter dilisensikan di bawah SIL Open Font License 1.1. Teks lisensi tersedia di `assets/fonts/OFL.txt`.

## Versi

DeTim V2.5 mencakup fitur Tahap 1–3 dari V2.0 (penanda ketidakhadiran, opsi lanjutan dengan pasangan berulang, aturan pasangan, ketua acak, dan topik acak, animasi, berbagi, ekspor/impor JSON, mode presentasi dengan konfeti, serta mode offline/PWA) ditambah lima fitur baru: urungkan pembuatan/acak ulang kelompok, jenis kelamin per baris saat input massal, topik tugas kustom, mode maksimal orang per kelompok, dan daftar kelas tersimpan.
