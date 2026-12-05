# Riwayat Perubahan (Changelog) — Frontend

Semua perubahan penting pada frontend **Bimbel Raya** dicatat di berkas ini.
Formatnya mengacu pada [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/).
Riwayat sisi server ada di `CHANGELOG.md` repositori **bimbelraya-backend**.

## Penomoran versi

Versi ditulis `MAJOR.MINOR` dan dipakai bersama oleh frontend dan backend.

| Jenis versi | Contoh | Kapan dipakai |
|---|---|---|
| **MAJOR** (`X.0`) | `1.0`, `2.0`, `3.0` | Perubahan **besar** pada tampilan atau pengalaman pengguna (UI/UX). Dirilis **bersamaan** di frontend dan backend: backend ikut memakai angka yang sama, walaupun perubahan di sisinya kecil atau tidak ada |
| **MINOR** (`X.1`, `X.2`, ...) | `2.1`, `2.2` | Perubahan yang bukan perubahan besar, misalnya perbaikan atau penyempurnaan di satu sisi saja (paling sering hanya backend) |

Aturan tambahan:
- Nomor MINOR berikutnya **selalu melanjutkan nomor terakhir yang pernah dipakai di repositori mana pun**, sehingga tidak ada angka kembar. Contoh: frontend `2.0` lalu backend `2.1` dan `2.2`; jika setelah itu frontend punya perbaikan kecil, nomornya `2.3`.
- Rilis yang hanya menyentuh backend **tidak dicatat di berkas ini** (lihat changelog backend). Karena itu loncatan nomor di sini, misalnya dari `2.0` ke `2.3`, adalah hal yang wajar.
- Saat perubahan besar UI/UX berikutnya, versi MAJOR naik (misalnya `3.0`) dan angka MINOR kembali ke nol.
- Setiap rilis diberi tanda (tag) di Git, misalnya `v1.0`.

Kategori yang dipakai pada setiap rilis: **Ditambahkan**, **Diubah**, **Diperbaiki**, **Dihapus**, dan **Keamanan** (hanya garis besar, tanpa rincian teknis).

## [Belum dirilis]

## [8.1] — 2026-12-05

Rilis frontend: pemeliharaan halaman hanya berlaku di situs asli. Tidak ada perubahan backend (tetap `8.0`).

### Diubah
- Pengalihan ke halaman "Sedang Perbaikan Sistem" kini hanya berlaku di situs asli (produksi). Saat pengembangan di komputer lokal, halaman Presensi, Perpanjang Kontrak, Berkas, Lowongan Tentor, dan Reward tetap tampil normal walau saklar Pemeliharaan di dashboard admin dinyalakan, sehingga bisa dikerjakan dan diuji selama situs asli sedang dipelihara. Saklar tetap tersimpan di database yang sama

## [8.0] — 2026-12-01

Rilis bersama backend `8.0`: Riwayat Presensi per bulan, kamera presensi yang lebih hemat, dan fitur Pemeliharaan halaman.

### Ditambahkan
- Riwayat Presensi kini tampil per bulan, dimulai dari bulan berjalan. Tombol **Sebelumnya** dan **Berikutnya** di atas tabel untuk berpindah bulan (Berikutnya nonaktif di bulan berjalan), sehingga isi tiap bulan terpisah dan tidak tercampur. Unduhan PNG Absen Kehadiran mencetak bulan yang sedang tampil, dan nama filenya memuat bulannya
- **Pemeliharaan halaman**: section baru di dashboard admin berisi saklar ON/OFF untuk lima halaman (Presensi, Perpanjang Kontrak, Berkas, Lowongan Tentor, dan Reward Bulanan Tentor). Saat ON, halaman itu menampilkan halaman "Sedang Perbaikan Sistem" dengan animasi roda gigi dan kunci inggris, dan kembali normal saat OFF. Daftar saklar dibatasi tiga baris dan digulir di dalam kotaknya. Animasi dimatikan otomatis bagi pengguna yang memilih gerakan minimal

### Diubah
- Kamera di halaman Presensi tidak lagi menyala otomatis. Kotak kamera menampilkan "Kamera belum aktif" dengan tombol **Aktifkan Kamera**, dan kamera serta deteksi wajah baru dimuat saat tombol ditekan. Foto dari galeri tetap bisa dipakai tanpa menyalakan kamera, dan Ambil Ulang Foto langsung menyalakan kamera
- Kamera lebih hemat memori dan baterai: resolusi dan frekuensi gambar dibatasi, deteksi wajah berhenti saat tab disembunyikan, dan semua sumber daya dilepas saat kamera dimatikan atau halaman ditutup

## [7.8] — 2026-11-29

Rilis bersama backend `7.8`: tombol Hapus pada Riwayat Presensi tentor, dan perbaikan unduhan PNG Absen Kehadiran.

### Ditambahkan
- Tombol **Hapus** di setiap baris Riwayat Presensi (kolom Aksi), supaya tentor bisa menghapus presensi yang salah lalu membuatnya ulang. Sebelum dihapus muncul jendela konfirmasi, dan foto presensi ikut terhapus dari penyimpanan. Kolom Aksi hanya tampil di layar dan tidak ikut terunduh ke PNG

### Diperbaiki
- Tombol Download PNG kini selalu menghasilkan gambar Absen Kehadiran yang utuh dan rapi di mobile, tablet, desktop, dan large desktop. Sebelumnya hasilnya mengikuti lebar layar sehingga di HP portrait kolom di sisi kanan terpotong, dan ukuran hurufnya tidak seragam

## [7.7] — 2026-11-26

Rilis frontend saja (backend tetap `7.6`): penyempurnaan tombol asisten AI tentor dan halaman Tentang Sistem.

### Ditambahkan
- Halaman Tentang Sistem, bagian "Untuk tentor", kini memuat poin Asisten AI (bertanya seputar SOP, presensi, dan kontrak, dengan jatah 10 pertanyaan per hari)

### Diubah
- Awan sapaan "Hai! Aku asisten AI Bimbel Raya siap membantumu!" kini tampil sekali saja, saat tentor baru masuk dan website pertama kali dibuka. Saat halaman di-refresh atau tentor kembali ke beranda, tombol langsung timbul dari kecil ke ukuran normalnya
- Saat tentor pindah ke halaman lain, tombol asisten AI mengecil lalu menghilang, dan timbul lagi dari kecil saat kembali ke beranda tentor. Animasi ini dimatikan otomatis bagi pengguna yang memilih gerakan minimal

## [7.6] — 2026-11-25

Rilis bersama backend `7.6`: asisten AI di dashboard tentor.

### Ditambahkan
- Bubble chat asisten AI khusus tentor di dashboard, di sudut kanan bawah. Awan chat bertuliskan "Hai! Aku asisten AI Bimbel Raya siap membantumu!" naik dari bawah, lalu menutup menjadi ikon. Asisten ini terpisah dari asisten di landing page: ikon dan warnanya berbeda, dan pengetahuannya berasal dari SOP Bimbel Raya serta cara memakai aplikasi tentor
- Jendela chat menampilkan sisa pertanyaan hari ini (jatah 10 pertanyaan per hari per akun). Saat jatah habis, kolom ketik dinonaktifkan
- Setiap pesan di dalam chat muncul dengan animasi mantul yang halus, dan dimatikan otomatis bagi pengguna yang memilih gerakan minimal

## [7.5] — 2026-11-25

Rilis bersama backend `7.5`: data tentor di e-kartu, tombol navbar landing page, dan navbar dashboard tentor.

### Ditambahkan
- Sisi depan e-kartu anggota kini menampilkan Kode Tentor, Panggilan, dan Nomor Telepon sesuai data tentor yang diisi admin di Data Tentor, jadi isinya berbeda untuk tiap akun. Nomor telepon tampil sebagai angka saja, tanpa awalan `wa.me/`

### Diubah
- Navbar landing page: tombol Daftar Sekarang di sudut kanan atas diganti dua tombol, Kebijakan Privasi dan Tentang Sistem, dengan ukuran yang lebih kecil di HP. Tombol Daftar Sekarang di section ajakan bergabung tetap ada
- Navbar dashboard tentor kini bergaya kaca biru tembus pandang dengan kilau di bagian atas

### Diperbaiki
- Navbar dashboard tentor kini benar-benar menempel di atas saat halaman di-scroll. Sebelumnya tidak menempel karena aturan penahan geser samping yang dipasang landing page untuk seluruh aplikasi

## [7.4] — 2026-11-16

Rilis bersama frontend `7.4`: tanggal presensi tentor sebulan penuh. Tidak ada perubahan skema database. Mengikuti urutan nomor, `7.2` dan `7.3` (frontend) tidak dipakai di sini.

### Diubah
- Tanggal presensi tentor kini bebas dipilih di bulan berjalan (zona waktu Jakarta), dari tanggal 1 sampai akhir bulan, termasuk tanggal yang belum tiba. Sebelumnya hanya hari ini dan sampai 2 hari ke belakang. Tanggal di luar bulan berjalan ditolak oleh server

## [7.3] — 2026-11-14

Rilis frontend: ilustrasi pada section Jam Layanan dan Siap Bergabung Bersama Kami, serta tampilan carousel hero yang lebih bergaya 3D.

### Ditambahkan
- Ilustrasi di kiri dan kanan section Jam Layanan dan Siap Bergabung Bersama Kami. Di HP dan tablet gambar tampil di bawah isi section, di desktop di kedua sisi isi.

### Diubah
- Carousel foto di hero: kartu samping kini miring menghadap ke tengah dan makin redup menjauhi tengah, tanpa sudut membulat dan bayangan kotak.

## [7.2] — 2026-11-10

Rilis frontend: deteksi wajah pada foto presensi lebih akurat. Tidak ada perubahan backend.

### Diperbaiki
- Foto presensi dengan 2 orang yang sebelumnya tidak terdeteksi, terutama saat cahaya redup atau membelakangi cahaya, kini lebih mudah terdeteksi. Pemeriksaan jumlah wajah dilakukan bertahap: percobaan pertama lebih peka, dan bila wajah masih kurang, percobaan kedua memeriksa salinan foto yang dicerahkan dan dikontraskan otomatis. Berlaku untuk foto dari kamera dan dari galeri

### Diubah
- Pemantauan wajah di kamera kini berjalan berurutan (tidak lagi bertumpuk), sehingga lebih ringan di HP

## [7.1] — 2026-11-06

Rilis bersama backend `7.1`: verifikasi email pada pendaftaran tentor.

### Ditambahkan
- Tautan **Verifikasi Email** di bawah kolom Email pada halaman Daftar, yang muncul setelah format email valid (`@gmail.com` atau `@yahoo.com`). Ditekan, sistem mengirim email berisi tombol **Verifikasikan Email**. Tersedia tombol kirim ulang dengan hitung mundur 60 detik
- Setelah tombol di email ditekan, halaman Daftar yang masih terbuka otomatis menampilkan ceklis di ujung kanan kolom Email dan teks **Email sudah terverifikasi**. Statusnya juga dicek saat pengguna kembali ke tab pendaftaran
- Halaman publik **Verifikasi Email** (`/verifikasi-email`) yang terbuka dari tombol di email, menampilkan hasil verifikasi atau penjelasan bila link tidak valid atau sudah kedaluwarsa

### Diubah
- Tombol Daftar Tentor baru aktif setelah email terverifikasi. Bila email diubah sesudah diverifikasi, verifikasi diminta ulang

## [7.0] — 2026-11-05

Rilis bersama backend `7.0`: penyegaran halaman akun tentor dan penambahan halaman informasi. Mengikuti urutan nomor, `6.9` tidak dipakai.

### Ditambahkan
- Tombol **menu** di sudut kanan navbar dashboard tentor yang membuka daftar **Kebijakan Privasi** dan **Tentang Sistem**. Menu tertutup bila area di luarnya ditekan atau tombol Esc ditekan
- Halaman publik **Kebijakan Privasi** (`/privasi`) dan **Tentang Sistem** (`/tentang`) yang dapat dibuka tanpa login, dengan tombol Kembali dan tampilan yang menyesuaikan semua ukuran layar

### Diubah
- Navbar dashboard tentor kini seragam di semua ukuran layar: profil di kiri, logo di tengah, dan menu di kanan. Sebelumnya di HP logo berada di sudut kanan
- Pesan gagal masuk di halaman Masuk kini memakai ruang di antara kolom Password dan tombol, sehingga jaraknya tidak lagi lebar
- Halaman Biodata tentor menampilkan kolom **Password** berupa titik-titik (password asli tidak dapat ditampilkan karena hanya tersimpan dalam bentuk sandi satu arah). Kolom **Password Baru** dengan tombol mata baru muncul setelah tombol Edit Profil ditekan
- Halaman Daftar kini hanya menerima email berakhiran `@gmail.com` atau `@yahoo.com`, dengan pesan langsung saat mengetik

## [6.8] — 2026-11-04

Rilis frontend: foto presensi dari galeri dan perapian judul Absen Kehadiran. Tidak ada perubahan backend. Mengikuti urutan nomor, `6.7` (backend) tidak dipakai di sini.

### Ditambahkan
- Tombol **Pilih dari Galeri** di bawah tombol Ambil Foto pada halaman Presensi tentor, untuk memakai foto yang sudah ada di galeri. Foto dari galeri juga diperiksa otomatis dan hanya diterima bila terdeteksi minimal 2 wajah, sama seperti foto dari kamera. Foto yang tidak memenuhi syarat ditolak dengan pesan yang jelas, dan foto besar diperkecil otomatis sebelum dikirim

### Diubah
- Judul "ABSEN KEHADIRAN" pada tabel riwayat presensi kini tepat di tengah secara horizontal di semua ukuran layar, termasuk pada gambar PNG yang diunduh

## [6.6] — 2026-11-02

Rilis frontend: penyempurnaan tampilan Laporan Presensi. Tidak ada perubahan backend. Mengikuti urutan nomor, `6.5` (backend) tidak dipakai di sini.

### Diubah
- Jarak antar baris keterangan pada kartu presensi di halaman Laporan Presensi admin (absensi, siswa, dan materi) kini seragam dan lebih rapat, dan jarak antara nama tentor dan keterangan di sebelah kanannya pada layar desktop dikurangi. Berlaku untuk tab harian dan rekap bulanan

## [6.4] — 2026-10-31

Rilis bersama backend `6.4`: bulan Reward Tentor menunggu pengumuman. Mengikuti urutan nomor backend, nomor `6.2` dan `6.3` tidak dipakai di sini.

### Diubah
- Halaman Reward Tentor untuk admin kini terbuka pada bulan reward yang ditentukan server: bulan yang belum diumumkan tidak dilewati walau kalender sudah berganti bulan, dan bulan yang baru diumumkan tetap tampil selama 2 hari sebelum otomatis berganti ke bulan berikutnya. Tombol Sebelumnya dan Berikutnya tetap bisa dipakai untuk melihat bulan lain
- Halaman Reward Bulanan Tentor dan notifikasi juara di dashboard tentor mengikuti bulan reward yang sama dengan admin

## [6.1] — 2026-10-29

Penyempurnaan halaman Berkas di admin dan tentor.

### Diubah
- Seluruh baris file dapat diklik untuk membuka pratinjau di tab baru, bukan hanya nama file. Tombol aksi tetap berfungsi seperti sebelumnya

## [6.0] — 2026-10-28

Rilis bersama backend `6.0`: halaman Berkas untuk berbagi file dari admin ke tentor.

### Ditambahkan
- Halaman **Berkas** untuk admin (`/admin/berkas`), bergaya Google Drive: membuat folder bertingkat, mengunggah beberapa file sekaligus ke dalam folder atau di luar folder, mengubah nama, dan menghapus. Jalur folder (breadcrumb) tampil di atas, dan tombol atau gesture Back naik satu folder. Section **Berkas** ditambahkan di dashboard admin, di bawah Presensi Tentor
- Halaman **Berkas** untuk tentor (`/tentor/berkas/:id`): melihat folder dan file dari admin, serta mengunduh file dengan nama aslinya. Tentor tidak dapat mengunggah, mengubah nama, atau menghapus. Kartu **Berkas** ditambahkan di dashboard tentor, di bawah Perpanjang Kontrak
- Daftar berkas menyesuaikan ukuran layar: kolom Ukuran dan Diunggah tampil di desktop, sedangkan di HP keterangannya berada di bawah nama
- Pesan yang jelas bila file ditolak, misalnya lebih dari 5 MB, jenis file tidak didukung, atau nama kembar

## [5.2] — 2026-10-28

Rilis frontend: foto profil nyata di Biodata dan dashboard tentor. Tidak ada perubahan backend.

### Diubah
- Foto profil di halaman Biodata tentor kini menampilkan foto yang sama dengan di e-kartu anggota. Bila foto belum diunggah, tetap berupa inisial nama
- Tombol profil di navbar dashboard tentor kini juga menampilkan foto yang sama dengan di e-kartu pada semua ukuran layar, dan tetap berupa inisial bila belum ada foto
- Tombol profil di navbar dashboard tentor diperbesar pada semua ukuran layar (HP, tablet, desktop, dan desktop besar) agar lebih jelas

## [5.1] — 2026-10-27

Rilis frontend: penyempurnaan dashboard tentor dan halaman Reward Bulanan Tentor. Tidak ada perubahan backend.

### Ditambahkan
- Kotak ucapan di halaman Reward Bulanan Tentor: isinya sama dengan notifikasi juara di dashboard dan menyesuaikan peringkat (juara 1, juara 2, juara 3, atau juara 4 dan seterusnya), dengan warna dan ikon berbeda untuk tiap peringkat. Pada HP dan tablet kotak berada di bawah daftar, pada desktop berada di sisi kanan daftar

### Diubah
- Ikon pada empat tombol utama di dashboard tentor kini berwarna putih
- Tampilan "Reward bulan ini belum diumumkan" di halaman Reward Bulanan Tentor kini berupa kartu bergaya dengan ikon bergerak, bukan teks polos

## [5.0] — 2026-10-27

Rilis bersama backend `5.0`: penyegaran dashboard tentor dengan ringkasan dan e-kartu anggota.

### Ditambahkan
- Tiga kotak ringkasan di dashboard tentor: **Presensi Bulanan** (jumlah presensi bulan berjalan dari Riwayat Presensi), **Aktivitas Login** (jumlah login), dan **Kartu Tanda Anggota**
- **E-kartu anggota virtual** yang terbuka dalam modal: sisi depan memuat foto profil bulat, nama lengkap, dan posisi "Tentor Bimbel Raya"; sisi belakang memuat logo dan syarat dan ketentuan. Kartu berputar saat ditekan, dengan latar dan motif bernuansa Bimbel Raya
- Foto profil tentor dapat diunggah dan diganti langsung dari e-kartu; sebelum ada foto dipakai avatar

### Diubah
- Sapaan "Haii! Selamat …" dipindah dari navbar ke bagian isi dashboard tentor, di kiri atas di atas kotak ringkasan
- Modal e-kartu hanya bisa ditutup dengan tombol Close atau tombol/gesture Back (tidak menutup saat area luar ditekan), dan Back tidak membuat pengguna keluar dari halaman dashboard


## [4.0] — 2026-10-25

Rilis bersama backend `4.0`: percakapan chat yang lebih hidup, jalur WhatsApp yang lebih mudah, dan pengamanan perpanjangan kontrak tentor.

### Ditambahkan
- Tombol WhatsApp pada bagian Kontak Kami di halaman utama, dengan pesan pembuka yang sudah terisi
- Kolom **Konfirmasi** pada daftar lowongan: tombol WhatsApp per baris dengan pesan berisi detail lowongan itu, dan nonaktif otomatis saat statusnya sudah diambil

### Diubah
- Asisten chat menampilkan sapaan awal dengan jeda singkat, memberi animasi masuk pada setiap pesan, dan menampilkan titik mengetik bergelombang saat asisten menjawab
- Banner kontrak di dashboard tentor tampil mulai sisa kontrak 3 hari, sama dengan saat perpanjangan dibuka
- Susunan kartu Kontak Kami menjadi dua kolom pada layar tablet ke atas

### Keamanan
- Persetujuan Surat Kontrak dan perpanjangan kontrak di halaman tentor terkunci selama sisa kontrak lebih dari 3 hari, disertai keterangan tanggal dibukanya. Kunci ini juga ditegakkan di server

## [3.1] — 2026-10-24

Rilis frontend: penyempurnaan pesan pendaftaran dan penjaga API agar tidak tertidur. Tidak ada perubahan backend.

### Ditambahkan
- Penjadwal otomatis di Cloudflare yang menghubungi API setiap 5 menit agar server tidak tertidur, sehingga pengunjung tidak lagi menunggu server bangun

### Diubah
- Pesan pendaftaran anak yang dikirim ke WhatsApp tidak lagi memuat catatan alamat (NOTE) di bagian bawah


## [3.0] — 2026-10-22

Rilis bersama backend `3.0`: pendaftaran anak lewat formulir terarah. Tidak ada perubahan backend.

### Ditambahkan
- Alur **Pendaftaran Anak** di halaman utama menggantikan tautan langsung ke WhatsApp: pilih jenjang (SD, SMP, atau SMA), pilih daerah, lalu isi formulir sesuai jenjang
- Pesan pendaftaran dikirim ke WhatsApp admin dalam format baku yang terisi otomatis dari isian formulir
- Pemeriksaan isian langsung saat mengetik, termasuk aturan Request Mapel: SD bebas, SMP maksimal 2 mapel, SMA maksimal 1 mapel, dan "semua mapel" tidak diterima untuk SMP dan SMA
- Pelindung isian: batas panjang tiap kolom dan pembuangan karakter pemformat WhatsApp agar format pesan tidak rusak

### Diubah
- Tombol **Pendaftaran Anak** tidak lagi langsung membuka WhatsApp

## [2.3] — 2026-10-22

Rilis frontend: penyempurnaan tampilan. Tidak ada perubahan backend.

### Diubah
- Seluruh emoji pada tampilan diganti dengan ikon garis yang seragam dan profesional, mencakup halaman publik, masuk, daftar, portal tentor, dan portal admin (dashboard, tabel data, laporan, kamera presensi, dan tombol aksi)
- Tombol aksi pada baris tabel Data Tentor (Edit, Reset Password, Hapus) dan Data Walimurid (Edit, Hapus) diperkecil di semua ukuran layar agar tidak memakan banyak ruang
- Tombol navigasi tanggal dan bulan memakai ikon panah, bukan karakter teks

### Diperbaiki
- Saat modal Riwayat Generate Kode Tentor terbuka, halaman dashboard admin di belakangnya tidak lagi ikut bergulir

## [2.2] — 2026-10-20

Rilis frontend: pengeditan data tentor dan walimurid, serta perlindungan Surat Kontrak. Mengikuti backend `2.1`, nomor `2.1` sendiri tidak dipakai di sini.

### Ditambahkan
- Tombol **Edit** pada baris yang sudah tersimpan di tabel Data Tentor dan Data Walimurid: admin dapat memperbaiki data yang salah input lalu menyimpannya, atau membatalkan perubahan. Kode Tentor tetap terkunci, sedangkan Kode Walimurid boleh diganti

### Keamanan
- Isi Surat Kontrak Kerja Tentor di halaman Perpanjang Kontrak kini dilindungi: teks tidak bisa diseleksi, disalin, atau dicetak, isi surat tertutup saat jendela kehilangan fokus atau ada upaya tangkap layar, dan setiap tampilan diberi watermark berisi nama, kode, serta waktu akses tentor

## [2.0] — 2026-10-19

Rilis bersama backend `2.0`: Reward Tentor bulanan dan modal loading universal.

### Ditambahkan
- Modal loading universal: tampil otomatis pada setiap proses yang berhubungan dengan server (masuk, daftar, simpan, ubah, hapus, dan memuat data), dengan pesan sesuai aksi serta keterangan bila server sedang bangun dari mode tidur
- **Reward Tentor** untuk admin: halaman penilaian performa tentor per bulan dengan 8 kriteria (nilai 1 sampai 10), total nilai otomatis, tiga peringkat teratas ditandai hijau, biru, dan kuning di tabel dan di grafik, serta navigasi bulan yang menyimpan isian tiap bulan. Tombol **UMUMKAN** muncul setelah semua nilai terisi
- Section **Reward Tentor** di dashboard admin
- Kotak keempat di dashboard admin: jumlah lowongan tentor yang masih tersedia, diperbarui otomatis
- **Reward Bulanan Tentor** untuk tentor: halaman daftar peringkat tentor bulan ini, dengan baris milik tentor yang sedang masuk ditandai hijau
- Section **Reward Bulanan Tentor** di dashboard tentor
- Notifikasi juara di dashboard tentor: kartu melayang dengan ucapan sesuai peringkat (juara 1, 2, 3, atau belum terpilih), tampil sekitar 90 menit setelah pengumuman dan bisa ditutup dengan tombol OK

### Diubah
- Batas waktu tunggu permintaan ke server diperpanjang agar server yang sedang bangun tidak memutus proses
- Kartu statistik dashboard admin kini berjumlah empat dan tersusun 2×2

## [1.1] — 2026-10-18

Rilis bersama backend `1.1`: asisten chat lebih interaktif. Perubahan utama ada di backend.

### Diubah
- Asisten chat mengirim riwayat percakapan yang lebih panjang (hingga 10 pesan terakhir) agar jawaban lebih nyambung

## [1.0] — 2026-10-18

Rilis pertama. Seluruh fitur utama sistem tersedia.

### Ditambahkan

**Halaman publik**
- Landing page: pengenalan, keunggulan, program per jenjang (Mengaji, TK, SD, SMP, SMA), cara bergabung, testimoni, area layanan, dan kontak
- Halaman lowongan tentor yang datanya diambil dari server
- Asisten chat berbasis AI: percakapan dengan riwayat singkat, catatan penggunaan, serta pengunci scroll halaman saat chat terbuka

**Akun dan sesi**
- Masuk untuk tentor dan admin, serta pendaftaran tentor memakai kode dari admin
- Kewajiban mengganti password sementara setelah password direset admin
- Perpanjangan sesi otomatis selama pengguna aktif, peringatan saat sesi hampir berakhir, dan sinkronisasi sesi antar tab
- Perlindungan anti-bot yang tidak mengganggu pada chat, masuk, dan pendaftaran

**Portal tentor**
- Dashboard, biodata (ubah profil, ganti email dan password, hapus akun), serta status masa kontrak
- Perpanjangan kontrak disertai persetujuan surat kontrak tentor
- **Les Siswa**: tentor mengelola daftar siswa yang diajar
- **Presensi per siswa**: foto kehadiran dari kamera dengan validasi foto di browser, dan riwayat per siswa
- Unduhan **Absen Kehadiran** (PNG) lengkap dengan kop berisi nama siswa, kelas, dan walimurid

**Portal admin**
- Dashboard ringkasan, pembuatan kode tentor, dan riwayat kode
- Pengelolaan data tentor (termasuk reset password), data walimurid, dan data lowongan
- **Laporan presensi**: harian dengan pembaruan otomatis untuk hari ini, serta rekap bulanan yang memisahkan jumlah hari dan jumlah pertemuan, lengkap dengan rincian per siswa

**Teknis**
- Seluruh pemanggilan ke backend lewat satu klien HTTP dengan penanganan sesi dan galat yang seragam
- Pustaka validasi foto dan ekspor gambar dipasang lewat npm (bukan CDN), dengan model deteksi wajah disajikan dari situs sendiri
- Dokumentasi sistem (`README.md`) dan contoh konfigurasi (`.env.example`)

### Keamanan
- Header keamanan HTTP pada situs
- Pemisahan jelas antara konfigurasi publik dan rahasia (variabel `VITE_*` tidak pernah berisi rahasia)