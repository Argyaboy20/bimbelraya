# Bimbel Raya — Frontend

Aplikasi web **Bimbel Raya**, layanan bimbingan belajar privat dengan home visit.
Repositori ini berisi sisi tampilan (frontend): halaman publik, portal tentor, dan portal admin.
Sisi server ada di repositori terpisah: **bimbelraya-backend**.

**Versi saat ini: 8.1** — lihat [Riwayat versi](#riwayat-versi) dan [CHANGELOG.md](Changelog.md).

## Fitur

**Halaman publik**
- Profil bimbel, program per jenjang (TK, SD, SMP, SMA, dan mengaji), area layanan, testimoni, dan cara bergabung
- Daftar lowongan tentor
- Asisten chat berbasis AI untuk pertanyaan umum seputar bimbel
- Halaman **Kebijakan Privasi** dan **Tentang Sistem**

**Portal tentor**
- Pendaftaran dan masuk akun
- Biodata dan perpanjangan kontrak (disertai persetujuan surat kontrak)
- **Les Siswa**: tentor mengelola daftar siswa yang diajar
- **Presensi per siswa** dengan foto kehadiran dari kamera atau galeri, dan validasi foto (minimal 2 wajah) langsung di browser
- Riwayat presensi per siswa yang tampil per bulan (dengan tombol Sebelumnya dan Berikutnya) dan unduhan **Absen Kehadiran** bulan yang tampil dalam bentuk gambar PNG
- **Berkas**: membuka pratinjau dan mengunduh file (modul, soal, dan lainnya) yang disiapkan admin
- **Asisten AI tentor**: bubble chat di dashboard untuk bertanya soal SOP, presensi, dan kontrak, dengan jatah 10 pertanyaan per hari

**Portal admin**
- Dashboard ringkasan dan pembuatan kode tentor
- Pengelolaan data tentor, data walimurid, dan data lowongan
- **Laporan presensi**: harian (diperbarui otomatis untuk hari ini) dan rekap bulanan per siswa
- **Berkas**: mengunggah dan mengelola file dalam folder bertingkat untuk dibagikan ke tentor
- **Pemeliharaan**: saklar ON/OFF untuk mengalihkan halaman tentor tertentu (Presensi, Perpanjang Kontrak, Berkas, Lowongan Tentor, Reward) ke tampilan "Sedang Perbaikan Sistem"
- Nama file dan bagian lain di baris file dapat diklik untuk membuka pratinjau di tab baru

## Teknologi

| Bagian | Teknologi |
|---|---|
| Kerangka kerja | Vue 3 (Composition API, `<script setup>`) |
| Build tool | Vite |
| Routing | Vue Router |
| State | Pinia |
| Validasi foto di browser | `@vladmandic/face-api` (model disimpan di `public/models`) |
| Ekspor gambar | `html2canvas-pro` |
| Ikon | `lucide-vue-next` |
| Kualitas kode | ESLint, oxlint, Prettier |

## Prasyarat

- Node.js `^20.19.0` atau `>=22.12.0`
- npm
- Backend Bimbel Raya yang berjalan (lihat README repositori backend)

## Menjalankan secara lokal

```bash
# 1. Pasang dependensi
npm install

# 2. Siapkan konfigurasi
cp .env.example .env.development    # Windows: copy .env.example .env.development
#    lalu isi nilainya (lihat bagian Konfigurasi)

# 3. Jalankan server pengembangan
npm run dev
```

Aplikasi berjalan di `http://localhost:5173`. Pastikan backend juga menyala dan mengizinkan alamat tersebut.

## Konfigurasi

Variabel lingkungan dibaca oleh Vite pada saat **build**, dan semua variabel berawalan `VITE_` akan terlihat oleh pengunjung.
Karena itu, **jangan pernah menaruh rahasia** di berkas `.env` frontend.

| Variabel | Wajib | Keterangan |
|---|---|---|
| `VITE_API_URL` | Ya | Alamat dasar API backend, tanpa garis miring di akhir |
| `VITE_TURNSTILE_SITE_KEY` | Tidak | Kunci publik widget anti-bot. Jika kosong, widget tidak dipakai |

Contoh ada di `.env.example`. Berkas `.env*` yang berisi nilai asli tidak boleh di-commit.

## Skrip npm

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan dengan hot reload |
| `npm run build` | Build produksi ke folder `dist/` |
| `npm run preview` | Pratinjau hasil build secara lokal |
| `npm run lint` | Menjalankan oxlint dan ESLint (dengan perbaikan otomatis) |
| `npm run format` | Merapikan kode dengan Prettier |

## Struktur proyek

Ringkasan struktur utama:

```
.
├── assets/          # Aset gambar (mis. logo)
├── public/          # Berkas statis (mis. model deteksi wajah di public/models)
├── src/
│   ├── api/         # Klien HTTP tunggal untuk memanggil backend
│   ├── components/  # Komponen yang dipakai ulang
│   ├── router/      # Definisi rute dan penjaga akses halaman
│   ├── stores/      # State global (Pinia): sesi, tentor, presensi, dan lainnya
│   ├── utils/       # Utilitas pendukung (sesi, anti-bot)
│   ├── views/       # Halaman: publik, tentor, dan admin
│   ├── App.vue
│   └── main.js
├── index.html
├── vite.config.js
└── package.json
```

Prinsip yang dipakai:
- Semua pemanggilan ke backend lewat satu pintu (`src/api`), sehingga penanganan sesi dan galat seragam.
- Logika bisnis dan validasi akhir ada di backend. Validasi di frontend hanya untuk kenyamanan pengguna.

## Build dan deploy

```bash
npm run build
```

Hasilnya ada di folder `dist/`, berupa aset statis yang bisa disajikan oleh layanan hosting statis mana pun.
Karena aplikasi ini *single-page*, hosting harus mengarahkan semua alamat yang tidak ditemukan ke `index.html`.

Variabel `VITE_*` harus sudah diisi **sebelum** build dijalankan. Jika nilainya berubah, lakukan build ulang.

## Riwayat versi

Frontend dan backend memakai penomoran versi yang sama (`MAJOR.MINOR`):
versi **MAJOR** (`1.0`, `2.0`, `3.0`, ...) untuk perubahan besar tampilan atau pengalaman pengguna yang dirilis bersamaan di kedua sisi,
dan versi **MINOR** (`2.1`, `2.2`, ...) untuk perubahan yang lebih kecil. Aturan lengkapnya ada di [CHANGELOG.md](CHANGELOG.md).

| Versi | Tanggal | Ringkasan |
|---|---|---|
| **1.0** | 2026-10-18 | Rilis pertama: halaman publik dengan asisten chat AI, portal tentor (Les Siswa, presensi per siswa, Absen Kehadiran PNG), portal admin (data induk dan laporan presensi), serta perpanjangan sesi dan perlindungan anti-bot |
| **1.1** | 2026-10-18 | Asisten chat AI lebih interaktif: jawaban nyambung, tanpa sapaan berulang, plus pengetahuan proses pendaftaran dan perkiraan waktu pencarian tentor |
| **2.0** | 2026-10-19 | Reward Tentor bulanan (penilaian performa oleh admin, peringkat, dan notifikasi juara untuk tentor), jumlah lowongan live di dashboard admin, serta modal loading universal |
| **2.2** | 2026-10-20 | Tombol Edit untuk data tentor dan data walimurid, serta perlindungan isi Surat Kontrak Tentor (tidak bisa disalin atau dicetak, tertutup saat fokus hilang, dan diberi watermark) |
| **2.3** | 2026-10-22 | Penyempurnaan tampilan: seluruh emoji diganti ikon garis yang profesional, tombol aksi tabel lebih ringkas, dan dashboard admin tidak ikut bergulir saat modal Riwayat Generate terbuka |
| **3.0** | 2026-10-22 | Pendaftaran anak lewat formulir bertahap di halaman utama (jenjang, daerah, lalu isian sesuai jenjang) dengan pemeriksaan isian langsung dan pesan baku yang terkirim ke WhatsApp admin |
| **3.1** | 2026-10-24 | Penjadwal otomatis yang menjaga API tidak tertidur, dan pesan pendaftaran anak tanpa catatan alamat di bagian bawah |
| **4.0** | 2026-10-25 | Chat asisten lebih hidup (animasi pesan dan titik mengetik), tombol WhatsApp di Kontak Kami dan kolom Konfirmasi di daftar lowongan, serta pengamanan perpanjangan kontrak tentor (dibuka 3 hari sebelum kontrak berakhir) |
| **5.0** | 2026-10-27 | Dashboard tentor lebih kaya: sapaan pindah ke isi halaman, tiga kotak ringkasan (Presensi Bulanan, Aktivitas Login, Kartu Tanda Anggota), serta e-kartu anggota virtual yang bisa dibalik dengan foto profil yang dapat diunggah |
| **5.1** | 2026-10-27 | Penyempurnaan frontend: ikon tombol utama dashboard tentor berwarna putih, tampilan "belum diumumkan" yang lebih menarik, dan kotak ucapan sesuai peringkat di halaman Reward Bulanan Tentor |
| **5.2** | 2026-10-28 | Foto profil nyata (dari e-kartu) tampil di Biodata dan di tombol profil dashboard tentor, dengan inisial sebagai cadangan, serta tombol profil yang lebih besar di semua ukuran layar |
| **6.0** | 2026-10-28 | Halaman Berkas bergaya Google Drive: admin mengelola folder bertingkat dan unggahan file (maksimal 5 MB), tentor melihat dan mengunduhnya |
| **6.1** | 2026-10-29 | Penyempurnaan Berkas: seluruh baris file dapat diklik untuk membuka pratinjau, sementara tombol aksi tetap berfungsi |
| **6.4** | 2026-10-31 | Bulan Reward Tentor menunggu pengumuman: halaman admin dan tentor tidak berganti ke bulan berikutnya sebelum bulan itu diumumkan, dan setelah diumumkan tetap tampil 2 hari sebelum berganti otomatis |
| **6.6** | 2026-11-02 | Penyempurnaan tampilan Laporan Presensi admin: jarak antar baris keterangan di kartu presensi lebih seragam dan lebih rapat |
| **6.8** | 2026-11-04 | Foto presensi kini bisa dipilih dari galeri (tetap wajib terdeteksi minimal 2 wajah), dan judul Absen Kehadiran tepat di tengah di semua ukuran layar |
| **7.0** | 2026-11-05 | Menu navbar tentor dengan halaman Kebijakan Privasi dan Tentang Sistem, navbar yang seragam di semua ukuran layar, kolom Password di Biodata yang baru menampilkan Password Baru saat Edit Profil, pesan gagal masuk yang lebih rapat, dan pendaftaran yang hanya menerima email Gmail atau Yahoo |
| **7.1** | 2026-11-06 | Verifikasi email pada pendaftaran tentor: tautan Verifikasi Email di halaman Daftar, email berisi tombol verifikasi, dan halaman konfirmasi `/verifikasi-email` |
| **7.2** | 2026-11-10 | Deteksi 2 wajah pada foto presensi lebih akurat, termasuk saat cahaya redup, untuk foto dari kamera maupun galeri |
| **7.3** | 2026-11-14 | Ilustrasi pada Jam Layanan dan Siap Bergabung, hero carousel bergaya 3D |
| **7.4** | 2026-11-16 | Rilis bersama backend 7.4: tanggal presensi tentor bebas di bulan berjalan (tanggal 1 sampai akhir bulan), tidak lagi hanya 2 hari ke belakang. Urutan riwayat presensi diperbaiki |
| **7.5** | 2026-11-25 | Rilis bersama backend 7.5: e-kartu anggota menampilkan Kode Tentor, Panggilan, dan Nomor Telepon dari Data Tentor; tombol Kebijakan Privasi dan Tentang Sistem di navbar landing page; navbar dashboard tentor bergaya kaca biru dan menempel di atas saat di-scroll |
| **7.6** | 2026-11-25 | Rilis bersama backend 7.6: asisten AI khusus tentor di dashboard (bubble chat di kanan bawah dengan animasi awan, berbasis SOP, jatah 10 pertanyaan per hari) |
| **7.7** | 2026-11-26 | Rilis frontend saja (backend tetap 7.6): awan sapaan asisten AI tentor hanya tampil sekali per sesi, tombolnya timbul dari kecil dan mengecil saat pindah halaman, serta poin Asisten AI di halaman Tentang Sistem |
| **7.8** | 2026-11-29 | Rilis bersama backend 7.8: tombol Hapus per baris di Riwayat Presensi tentor (presensi dan fotonya terhapus, dengan konfirmasi), serta unduhan PNG Absen Kehadiran yang selalu utuh dan seragam di semua ukuran layar |
| **8.0** | 2026-12-01 | Rilis bersama backend 8.0: Riwayat Presensi per bulan dengan tombol Sebelumnya dan Berikutnya, kamera presensi yang tidak menyala otomatis (tombol Aktifkan Kamera) dan lebih hemat memori, serta Pemeliharaan halaman yang diatur admin lewat saklar ON/OFF |
| **8.1** | 2026-12-05 | Rilis frontend saja (backend tetap 8.0): halaman yang sedang dipelihara hanya dialihkan ke tampilan pemeliharaan di situs asli (produksi); di komputer lokal tetap tampil normal untuk dikerjakan |

## Kontribusi

- Catat setiap perubahan penting di `CHANGELOG.md` (bagian **Belum dirilis**) saat mengerjakannya.
- Gunakan Prettier dan ESLint (`npm run format` dan `npm run lint`) sebelum commit.
- Tulis pesan commit yang singkat dan jelas, dalam Bahasa Indonesia.
- Jangan meng-commit berkas `.env`, kunci, atau data nyata pengguna.

## Keamanan

Jika menemukan celah keamanan, **jangan** membuat issue publik.
Hubungi pengelola secara langsung (lihat bagian Kontak).

## Kontak

Pengelola: _bimbelrayaid@gmail.com_

## Lisensi

Hak cipta © 2026 Bimbel Raya. Seluruh hak dilindungi. _(sesuaikan jika repositori ini ingin dilisensikan secara terbuka)_