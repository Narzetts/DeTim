# Panduan Penggunaan DeTim

Dokumentasi ini berisi tangkapan layar setiap fitur DeTim V2.0 beserta cara menggunakannya. Semua gambar diambil dari aplikasi yang berjalan di `http://127.0.0.1:8123`.

## Daftar isi

1. Memulai dan Menambah Anggota
2. Mengatur Kelompok dan Membuat Hasil
3. Menyalin, Mengunduh, dan Mencetak
4. Mode Presentasi
5. Riwayat, Cadangan, dan Pengelolaan Data
6. Tampilan Mobile

## 1. Memulai dan Menambah Anggota

### Halaman awal

![Halaman awal](01-halaman-awal.png)

Tampilan pertama DeTim saat belum ada anggota, hasil, maupun riwayat.

**Cara menggunakan:**

1. Buka index.html atau alamat server lokal DeTim.
2. Kolom nama, pengaturan kelompok, bagian hasil, riwayat, dan pengelolaan data tersedia dalam satu halaman.
3. Data yang tersimpan di perangkat akan dipulihkan otomatis saat halaman dibuka kembali.

### Input massal dan deteksi nama ganda

![Input massal dan deteksi nama ganda](02-input-massal-dan-duplikat.png)

Beberapa nama dimasukkan sekaligus. DeTim mendeteksi jumlah nama, menandai duplikat, dan menyiapkan jenis kelamin untuk nama baru.

**Cara menggunakan:**

1. Ketik atau tempel satu nama per baris di kolom Nama anggota.
2. Pilih Laki-laki, Perempuan, atau Belum diisi untuk nama yang akan ditambahkan.
3. Nama ganda atau yang sudah terdaftar akan dilewati dan diberitahukan sebelum ditambahkan.

### Anggota terdaftar dengan penanda jenis kelamin

![Anggota terdaftar dengan penanda jenis kelamin](03-anggota-terdaftar.png)

Sembilan anggota berhasil masuk ke daftar. Badge L dan P membantu memeriksa komposisi jenis kelamin.

**Cara menggunakan:**

1. Klik Tambahkan anggota untuk memindahkan nama dari kolom input ke daftar.
2. Periksa jumlah anggota dan badge jenis kelamin di panel Anggota terdaftar.
3. Gunakan tombol pensil untuk mengubah data atau tombol hapus untuk membuang anggota.

### Mengubah nama dan jenis kelamin anggota

![Mengubah nama dan jenis kelamin anggota](04-ubah-anggota.png)

Form edit muncul langsung di baris anggota. Nama dan jenis kelamin dapat diperbaiki tanpa menghapus anggota.

**Cara menggunakan:**

1. Klik ikon pensil pada baris anggota.
2. Ubah nama, pilih jenis kelamin, lalu klik ikon centang untuk menyimpan atau ikon silang untuk membatalkan.
3. Tekan Escape untuk membatalkan perubahan dengan cepat.

### Menghapus anggota dan mengurungkannya

![Menghapus anggota dan mengurungkannya](05-hapus-anggota-urungkan.png)

Anggota yang dihapus memunculkan notifikasi dengan tombol Urungkan selama beberapa detik.

**Cara menggunakan:**

1. Klik ikon tempat sampah pada baris anggota.
2. Jika tidak sengaja terhapus, klik Urungkan pada notifikasi untuk mengembalikannya.
3. Untuk menghapus seluruh daftar, gunakan tombol Hapus semua di panel anggota.

### Konfirmasi hapus semua anggota

![Konfirmasi hapus semua anggota](06-konfirmasi-hapus-anggota.png)

Tindakan yang berdampak besar selalu meminta konfirmasi, termasuk penghapusan seluruh anggota.

**Cara menggunakan:**

1. Klik Hapus semua di panel Anggota terdaftar.
2. Periksa pesan konfirmasi, lalu pilih Hapus semua atau Batal.

### Menandai anggota tidak hadir

![Menandai anggota tidak hadir](27-anggota-tidak-hadir.png)

Anggota yang tidak hadir ditandai lewat ikon orang di baris anggota. Namanya tetap tersimpan, tetapi tidak ikut dibagi ke kelompok.

**Cara menggunakan:**

1. Klik ikon orang pada baris anggota untuk menandai tidak hadir.
2. Baris anggota menampilkan lencana Tidak hadir; klik ikonnya lagi untuk menandai hadir kembali.
3. Jumlah hadir dan tidak hadir tampil di ringkasan daftar anggota dan ikut menentukan batas jumlah kelompok.

## 2. Mengatur Kelompok dan Membuat Hasil

### Menentukan jumlah kelompok

![Menentukan jumlah kelompok](07-jumlah-kelompok-dan-estimasi.png)

Jumlah kelompok dapat diatur lewat tombol plus/minus atau diketik langsung. DeTim menampilkan estimasi isi tiap kelompok.

**Cara menggunakan:**

1. Masukkan jumlah kelompok yang diinginkan, misalnya 3.
2. Angka harus bulat, minimal 1, dan tidak melebihi jumlah anggota.
3. Baca estimasi seperti Setiap kelompok berisi 3 anggota sebelum membuat hasil.

### Validasi jumlah kelompok

![Validasi jumlah kelompok](08-validasi-jumlah-kelompok.png)

DeTim menolak jumlah kelompok yang melebihi jumlah anggota dan menampilkan pesan kesalahan yang jelas.

**Cara menggunakan:**

1. Jika jumlah kelompok tidak valid, kolom ditandai merah dan pesan muncul di bawahnya.
2. Perbaiki jumlah kelompok sebelum menekan Buat kelompok.
3. Pembagian tidak akan dijalankan sampai jumlahnya valid.

### Hasil pembagian kelompok

![Hasil pembagian kelompok](09-hasil-pembagian.png)

Anggota dibagi otomatis dan seimbang. Setiap kartu menampilkan nama kelompok, jumlah anggota, komposisi jenis kelamin, dan daftar nama.

**Cara menggunakan:**

1. Klik Buat kelompok setelah daftar anggota dan jumlah kelompok siap.
2. Hasil muncul sebagai kartu yang bisa disalin, dinamai ulang, atau diacak ulang.
3. Setiap anggota muncul tepat satu kali dengan selisih jumlah antar kelompok maksimal satu.

### Mengubah nama kelompok

![Mengubah nama kelompok](10-ubah-nama-kelompok.png)

Nama kelompok dapat disesuaikan langsung dari kartu hasil, misalnya menjadi nama tim atau proyek.

**Cara menggunakan:**

1. Klik ikon pensil di kartu kelompok.
2. Ketik nama baru, lalu tekan Enter atau klik ikon centang.
3. Klik ikon silang atau tekan Escape untuk membatalkan.

### Hasil dengan nama kelompok kustom

![Hasil dengan nama kelompok kustom](11-hasil-nama-kustom.png)

Nama kelompok baru tetap dipakai saat hasil diacak ulang dengan jumlah kelompok yang sama.

**Cara menggunakan:**

1. Setelah nama diubah, kartu hasil langsung menampilkan nama baru.
2. Nama kustom dipertahankan saat Acak ulang dipakai tanpa mengubah jumlah kelompok.
3. Nama kelompok juga ikut tersimpan di riwayat.

### Hasil ditandai kedaluwarsa

![Hasil ditandai kedaluwarsa](12-hasil-kedaluwarsa.png)

Jika daftar anggota atau jumlah kelompok berubah setelah hasil dibuat, hasil lama ditandai kedaluwarsa agar tidak dianggap terbaru.

**Cara menggunakan:**

1. Ubah jumlah kelompok atau daftar anggota setelah hasil dibuat.
2. DeTim menampilkan status Kedaluwarsa dan banner peringatan di bagian hasil.
3. Klik Acak ulang dengan data terbaru untuk membuat susunan yang sesuai.

### Acak ulang dengan data terbaru

![Acak ulang dengan data terbaru](13-acak-ulang-data-terbaru.png)

Hasil diperbarui memakai data terbaru, status kembali Sesuai data, dan sesi aktif di riwayat ikut diperbarui.

**Cara menggunakan:**

1. Klik Acak ulang di bagian hasil untuk mendapatkan susunan baru.
2. Jika hasil kedaluwarsa, klik Acak ulang dengan data terbaru pada banner.
3. Nama kelompok kustom dipertahankan bila jumlah kelompok tidak berubah.

### Opsi lanjutan dan aturan pasangan

![Opsi lanjutan dan aturan pasangan](28-opsi-lanjutan-dan-aturan.png)

Panel Opsi lanjutan menyediakan penghindaran pasangan berulang, ketua kelompok acak, topik tugas acak, serta aturan pasangan yang harus bersama atau tidak boleh sekelompok.

**Cara menggunakan:**

1. Buka Opsi lanjutan lalu centang opsi yang dibutuhkan.
2. Pilih dua anggota dan jenis aturan (Harus bersama atau Jangan sekelompok), lalu klik Tambah aturan.
3. Aturan yang aktif tampil sebagai daftar dan dapat dihapus lewat tombol silang.

### Hasil dengan ketua dan topik tugas

![Hasil dengan ketua dan topik tugas](29-hasil-ketua-dan-topik.png)

Ketua kelompok ditandai lencana Ketua pada tiap kartu dan setiap kelompok mendapat topik tugas acak. Tombol Bagikan tersedia di samping Salin semua.

**Cara menggunakan:**

1. Aktifkan Ketua kelompok acak dan Topik tugas acak di Opsi lanjutan.
2. Buat atau acak ulang kelompok; ketua dan topik muncul di setiap kartu.
3. Gunakan Bagikan untuk mengirim hasil lewat Web Share API atau menyalinnya bila berbagi tidak tersedia.

### Animasi pengacakan dan tombol Lewati animasi

![Animasi pengacakan dan tombol Lewati animasi](36-animasi-pengacakan.png)

Saat membuat atau mengacak ulang kelompok, DeTim menampilkan animasi singkat beserta progres. Tombol Lewati animasi atau Escape langsung menuju hasil.

**Cara menggunakan:**

1. Klik Buat kelompok atau Acak ulang.
2. Ikuti animasi pengacakan; nama dan jumlah anggota tiap kelompok diseimbangkan otomatis.
3. Klik Lewati animasi atau tekan Escape untuk langsung menampilkan hasil dengan fokus di judul Hasil pembagian.

## 3. Menyalin, Mengunduh, dan Mencetak

### Menyalin semua hasil

![Menyalin semua hasil](14-salin-semua.png)

Seluruh kelompok disalin dalam format teks yang rapi, termasuk keterangan bila hasil kedaluwarsa.

**Cara menggunakan:**

1. Klik Salin semua pada bagian hasil.
2. Tempel teks ke aplikasi pesan, dokumen, atau catatan.
3. Notifikasi mengonfirmasi bahwa semua kelompok berhasil disalin.

### Menyalin satu kelompok

![Menyalin satu kelompok](15-salin-kelompok.png)

Setiap kartu memiliki tombol salin sendiri untuk mengambil daftar anggota satu kelompok saja.

**Cara menggunakan:**

1. Klik ikon salin di kartu kelompok yang diinginkan.
2. Tempel hasilnya ke pesan atau dokumen.
3. Gunakan Salin semua jika membutuhkan seluruh kelompok sekaligus.

### Mengunduh hasil sebagai TXT

![Mengunduh hasil sebagai TXT](16-unduh-txt.png)

Hasil dapat diunduh sebagai berkas teks dengan nama tanggal otomatis, misalnya DeTim-Hasil-Kelompok-2026-11-17.txt.

**Cara menggunakan:**

1. Klik Unduh TXT pada bagian hasil.
2. Berkas TXT tersimpan melalui unduhan browser.
3. Berkas dapat dibuka di aplikasi teks apa pun atau dilampirkan ke pesan.

### Pratinjau cetak dan simpan PDF

![Pratinjau cetak dan simpan PDF](17-cetak-pratinjau.png)

Tampilan cetak khusus berisi judul, sesi, tanggal, semua kelompok, anggota, serta ketua dan topik tugas bila opsi tersebut aktif, tanpa navigasi atau tombol aplikasi.

**Cara menggunakan:**

1. Klik Cetak pada bagian hasil.
2. Di dialog cetak browser, pilih printer atau Save as PDF.
3. Atur ukuran kertas dan margin, lalu cetak atau simpan.

## 4. Mode Presentasi

### Mode presentasi kelompok

![Mode presentasi kelompok](30-presentasi-kelompok.png)

Dialog mode presentasi menampilkan kelompok satu per satu dengan nama kelompok, jumlah anggota, dan topik tugas.

**Cara menggunakan:**

1. Klik Mode presentasi di bagian hasil.
2. Gunakan tombol Berikutnya atau Sebelumnya, atau tombol panah, PageUp/PageDown, Home/End.
3. Tekan Escape atau tombol silang untuk menutup presentasi.

### Membuka anggota kelompok satu per satu

![Membuka anggota kelompok satu per satu](31-presentasi-anggota.png)

Setelah kelompok ditampilkan, menekan Berikutnya membuka daftar anggota satu per satu. Ketua kelompok ditandai lencana Ketua.

**Cara menggunakan:**

1. Tekan Berikutnya atau tombol panah kanan untuk membuka anggota berikutnya.
2. Nama ketua kelompok menampilkan lencana Ketua.
3. Gunakan Sebelumnya atau tombol panah kiri untuk kembali ke tampilan kelompok.

### Konfeti di akhir presentasi

![Konfeti di akhir presentasi](32-presentasi-konfeti.png)

Setelah seluruh kelompok dan anggotanya dibuka, konfeti ringan ditampilkan sekali dan tombol berubah menjadi Selesai.

**Cara menggunakan:**

1. Lanjutkan presentasi sampai kelompok terakhir dan seluruh anggotanya terbuka.
2. Konfeti muncul sekali; animasi ini tidak dijalankan saat prefers-reduced-motion aktif.
3. Tekan Selesai atau Escape untuk menutup dialog.

## 5. Riwayat, Cadangan, dan Pengelolaan Data

### Riwayat pembagian

![Riwayat pembagian](18-riwayat.png)

Setiap hasil baru disimpan sebagai sesi riwayat. Sesi aktif ditandai Sedang ditampilkan dan maksimal 20 sesi disimpan.

**Cara menggunakan:**

1. Buka bagian Riwayat untuk melihat sesi yang pernah dibuat.
2. Klik Buka untuk menampilkan kembali susunan lama.
3. Klik ikon tempat sampah untuk menghapus satu sesi.

### Membuka sesi dari riwayat

![Membuka sesi dari riwayat](19-buka-sesi-riwayat.png)

Sesi lama dapat dibuka kembali beserta anggota, jumlah kelompok, hasil, dan nama kelompok kustomnya.

**Cara menggunakan:**

1. Temukan sesi di bagian Riwayat.
2. Klik Buka pada baris sesi.
3. DeTim memuat sesi tersebut sebagai hasil aktif dan menandainya Sedang ditampilkan.

### Konfirmasi hapus satu sesi

![Konfirmasi hapus satu sesi](20-hapus-sesi-dialog.png)

Penghapusan satu sesi riwayat juga meminta konfirmasi dan menjelaskan dampaknya bila sesi sedang ditampilkan.

**Cara menggunakan:**

1. Klik ikon tempat sampah pada baris riwayat.
2. Periksa pesan konfirmasi.
3. Klik Hapus sesi untuk melanjutkan atau Batal untuk membatalkan.

### Konfirmasi hapus semua riwayat

![Konfirmasi hapus semua riwayat](21-hapus-riwayat-dialog.png)

Seluruh riwayat dapat dibersihkan sekaligus. Hasil yang sedang ditampilkan tetap ada, tetapi tidak lagi tercatat.

**Cara menggunakan:**

1. Klik Hapus semua riwayat di bagian Riwayat.
2. Baca penjelasan pada dialog.
3. Klik Hapus riwayat untuk mengosongkan riwayat atau Batal untuk membatalkan.

### Pengelolaan data di footer

![Pengelolaan data di footer](22-pengelolaan-data.png)

Reset sesi mengosongkan pekerjaan saat ini, sedangkan Hapus semua data menghapus anggota, hasil, riwayat, dan preferensi.

**Cara menggunakan:**

1. Gulir ke bagian Pengelolaan data di footer.
2. Pilih Reset sesi untuk memulai pekerjaan baru tanpa menghapus riwayat.
3. Pilih Hapus semua data untuk membersihkan seluruh data DeTim dari perangkat.

### Konfirmasi reset sesi

![Konfirmasi reset sesi](23-reset-sesi-dialog.png)

Reset sesi menghapus anggota, hasil, dan jumlah kelompok saat ini, tetapi mempertahankan riwayat dan tema.

**Cara menggunakan:**

1. Klik Reset sesi.
2. Periksa cakupan tindakan pada dialog.
3. Klik Reset sesi untuk melanjutkan atau Batal untuk membatalkan.

### Konfirmasi hapus semua data

![Konfirmasi hapus semua data](24-hapus-semua-data-dialog.png)

Tindakan paling menyeluruh menghapus semua data DeTim dari perangkat dan tidak dapat dibatalkan.

**Cara menggunakan:**

1. Klik Hapus semua data.
2. Baca peringatan bahwa tindakan tidak dapat dibatalkan.
3. Klik Hapus semua data untuk melanjutkan atau Batal untuk membatalkan.

### Ekspor cadangan JSON

![Ekspor cadangan JSON](33-kelola-cadangan-json.png)

Tombol Ekspor JSON mengunduh cadangan berisi anggota, hasil, riwayat, opsi lanjutan, dan aturan dalam satu berkas JSON.

**Cara menggunakan:**

1. Gulir ke Pengelolaan data di footer.
2. Klik Ekspor JSON; berkas cadangan dengan nama bertanggal akan terunduh.
3. Simpan berkas cadangan untuk dipulihkan lewat Impor JSON.

### Konfirmasi impor JSON

![Konfirmasi impor JSON](34-impor-konfirmasi.png)

Berkas cadangan divalidasi lebih dahulu, lalu DeTim meminta konfirmasi karena impor mengganti seluruh data saat ini.

**Cara menggunakan:**

1. Klik Impor JSON lalu pilih berkas cadangan DeTim.
2. DeTim memvalidasi berkas dan menampilkan ringkasan isi cadangan.
3. Klik Impor dan timpa untuk mengganti data saat ini atau Batal untuk membatalkan.

## 6. Tampilan Mobile

### Formulir di layar ponsel

![Formulir di layar ponsel](25-mobile-form.png)

Tata letak responsif menumpuk formulir dan daftar anggota secara vertikal dengan target sentuh yang nyaman.

**Cara menggunakan:**

1. Buka DeTim di ponsel atau perkecil lebar jendela browser.
2. Kolom nama, pilihan jenis kelamin, dan tombol tersusun penuh agar mudah disentuh.
3. Gulir ke bawah untuk melihat anggota, hasil, dan riwayat.

### Hasil kelompok di layar ponsel

![Hasil kelompok di layar ponsel](26-mobile-hasil.png)

Kartu kelompok tersusun satu kolom sehingga nama anggota tetap terbaca tanpa gulir horizontal. Tombol Mode presentasi dan Bagikan tersedia di bagian hasil.

**Cara menggunakan:**

1. Setelah membuat kelompok, gulir ke bagian Hasil pembagian.
2. Setiap kartu kelompok tampil selebar layar.
3. Gunakan tombol salin atau pensil pada tiap kartu, serta Mode presentasi dan Bagikan di bagian hasil.

### Mode presentasi di layar ponsel

![Mode presentasi di layar ponsel](35-presentasi-ponsel.png)

Dialog presentasi menyesuaikan lebar layar ponsel: kartu kelompok, topik, dan anggota tetap terbaca dengan tombol navigasi besar.

**Cara menggunakan:**

1. Buka Mode presentasi dari bagian hasil di ponsel.
2. Navigasi kelompok dan anggota memakai tombol Sebelumnya/Berikutnya yang ramah sentuh.
3. Tutup presentasi lewat tombol silang.

---

Dibuat otomatis dari aplikasi DeTim.
