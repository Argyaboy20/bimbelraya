<!-- Dashboard.vue -->
<template>
  <div class="dashboard-page">
    <!-- ===== NAVBAR UNIVERSAL ADMIN ===== -->
    <Navbar />

    <div class="dashboard-content">
      <!-- ===== CARD STATISTIK (data dummy dikirim lewat props) ===== -->
      <CardStatistik
        :tentor-aktif="stats.tentorAktif"
        :walimurid-aktif="stats.walimuridAktif"
        :frekuensi-presensi="stats.frekuensiPresensi"
        :lowongan-aktif="stats.lowonganAktif"
      />

      <!-- ===== SECTION: PEMELIHARAAN ===== -->
      <section class="dashboard-section">
        <h2 class="section-title">Pemeliharaan</h2>
        <p class="section-desc">
          Alihkan halaman tentor ke tampilan pemeliharaan saat sedang diperbaiki. Saklar ON menampilkan halaman
          pemeliharaan, OFF mengembalikan halaman seperti biasa.
        </p>
        <ul class="pemeliharaan-list">
          <li v-for="h in HALAMAN_PEMELIHARAAN" :key="h.kunci" class="pemeliharaan-item">
            <span class="pemeliharaan-nama">{{ h.nama }}</span>
            <button
              type="button"
              class="switch"
              :class="{ on: pemeliharaanStore.status[h.kunci] }"
              role="switch"
              :aria-checked="pemeliharaanStore.status[h.kunci]"
              :aria-label="`Pemeliharaan ${h.nama}`"
              :disabled="sedangUbah !== null"
              @click="ubahPemeliharaan(h.kunci)"
            >
              <span class="switch-teks">{{ pemeliharaanStore.status[h.kunci] ? 'ON' : 'OFF' }}</span>
              <span class="switch-knob"></span>
            </button>
          </li>
        </ul>
      </section>

      <!-- ===== SECTION: BUAT KODE TENTOR ===== -->
      <section class="dashboard-section">
        <h2 class="section-title">Buat Kode Tentor</h2>
        <p class="section-desc">
          Generate kode unik 4 digit untuk tentor baru. Kode ini digunakan tentor saat mendaftar di
          halaman daftar dan akan menjadi ID mereka di database.
        </p>

        <!-- Area generate -->
        <div class="kode-box">
          <!-- State awal: tombol generate -->
          <div v-if="kodeState === 'idle'" class="kode-idle">
            <button class="btn-generate" @click="generateKode"><Sparkles :size="16" /> Generate Kode</button>
          </div>

          <!-- State loading: proses generate -->
          <div v-if="kodeState === 'loading'" class="kode-loading">
            <div class="spinner"></div>
            <p class="loading-text">Membuat kode tentor...</p>
          </div>

          <!-- State result: tampilkan kode + tombol tolak/setuju -->
          <div v-if="kodeState === 'result'" class="kode-result">
            <p class="kode-label">Kode Tentor yang Digenerate:</p>
            <div class="kode-display">{{ generatedKode }}</div>
            <div class="kode-actions">
              <button class="btn-kode tolak" @click="tolakKode"><X :size="14" /> TOLAK</button>
              <button class="btn-kode setuju" @click="setujuKode"><Check :size="14" /> SETUJU</button>
            </div>
          </div>
        </div>

        <!-- Riwayat Generate -->
        <button class="btn-riwayat" @click="showRiwayat = true"><ClipboardList :size="14" /> Riwayat Generate</button>
      </section>

      <!-- ===== MODAL RIWAYAT ===== -->
      <div v-if="showRiwayat" class="modal-overlay" @click.self="showRiwayat = false">
        <div class="modal-box">
          <div class="modal-header">
            <h3 class="modal-title">Riwayat Generate Kode Tentor</h3>
            <button class="modal-close" @click="showRiwayat = false"><X :size="18" /></button>
          </div>
          <div class="modal-body">
            <p v-if="tentorStore.kodeHistory.length === 0" class="riwayat-empty">
              Belum ada kode tentor yang di-generate
            </p>
            <div v-else class="riwayat-list">
              <div v-for="(item, i) in tentorStore.kodeHistory" :key="i" class="riwayat-item">
                <span class="riwayat-kode">{{ item.kode }}</span>
                <span class="riwayat-tanggal">{{ item.tanggal }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== SECTION: TENTOR YANG AKTIF ===== -->
      <section class="dashboard-section">
        <h2 class="section-title">Tentor yang Aktif</h2>
        <p class="section-desc">
          Pantau jumlah tentor yang sedang aktif mengajar beserta status kontraknya.
        </p>
        <router-link to="/admin/tentor" class="section-card card-blue">
          <span class="card-icon"><GraduationCap size="1em" /></span>
          <span class="card-text">DATA TENTOR</span>
          <span class="card-arrow"><ArrowRight size="1em" /></span>
        </router-link>
      </section>

      <!-- ===== SECTION: WALIMURID YANG AKTIF ===== -->
      <section class="dashboard-section">
        <h2 class="section-title">Walimurid yang Aktif</h2>
        <p class="section-desc">
          Lihat data wali murid yang terdaftar dan aktif menggunakan layanan bimbel.
        </p>
        <router-link to="/admin/walimurid" class="section-card card-orange">
          <span class="card-icon"><Users size="1em" /></span>
          <span class="card-text">DATA WALIMURID</span>
          <span class="card-arrow"><ArrowRight size="1em" /></span>
        </router-link>
      </section>

      <!-- ===== SECTION: PRESENSI TENTOR ===== -->
      <section class="dashboard-section">
        <h2 class="section-title">Presensi Tentor</h2>
        <p class="section-desc">
          Pantau laporan kehadiran tentor secara langsung dari seluruh sesi mengajar.
        </p>
        <router-link to="/admin/presensi" class="section-card card-cream">
          <span class="card-icon"><ClipboardList size="1em" /></span>
          <span class="card-text">LAPORAN PRESENSI</span>
          <span class="card-arrow"><ArrowRight size="1em" /></span>
        </router-link>
      </section>

      <!-- ===== SECTION: BERKAS ===== -->
      <section class="dashboard-section">
        <h2 class="section-title">Berkas</h2>
        <p class="section-desc">
          Unggah dan kelola file untuk para tentor, seperti modul dan soal latihan. Tentor hanya bisa
          mengunduhnya.
        </p>
        <router-link to="/admin/berkas" class="section-card card-charcoal">
          <span class="card-icon"><FolderOpen size="1em" /></span>
          <span class="card-text">KELOLA BERKAS</span>
          <span class="card-arrow"><ArrowRight size="1em" /></span>
        </router-link>
      </section>

      <!-- ===== SECTION: LOWONGAN TENTOR ===== -->
      <section class="dashboard-section">
        <h2 class="section-title">Lowongan Tentor</h2>
        <p class="section-desc">
          Kelola lowongan mengajar yang tampil di halaman publik untuk para tentor.
        </p>
        <router-link to="/admin/lowongan" class="section-card card-navy">
          <span class="card-icon"><Megaphone size="1em" /></span>
          <span class="card-text">KELOLA LOWONGAN</span>
          <span class="card-arrow"><ArrowRight size="1em" /></span>
        </router-link>
      </section>

      <!-- ===== SECTION: REWARD TENTOR ===== -->
      <section class="dashboard-section">
        <h2 class="section-title">Reward Tentor</h2>
        <p class="section-desc">
          Beri penilaian performa tentor tiap bulan dan umumkan tentor terbaiknya.
        </p>
        <router-link to="/admin/reward" class="section-card card-green">
          <span class="card-icon"><Trophy size="1em" /></span>
          <span class="card-text">KELOLA REWARD</span>
          <span class="card-arrow"><ArrowRight size="1em" /></span>
        </router-link>
      </section>

      <!-- ===== SECTION: KELUAR AKUN ===== -->
      <section class="logout-section">
        <button type="button" class="btn-logout" @click="showLogoutConfirm = true">
          <span class="card-icon"><LogOut size="1em" /></span>
          <span class="card-text">KELUAR AKUN</span>
        </button>
      </section>
    </div>

    <!-- ===== MODAL KONFIRMASI LOGOUT ===== -->
    <div v-if="showLogoutConfirm" class="modal-overlay" @click.self="showLogoutConfirm = false">
      <div class="modal-box modal-confirm">
        <div class="modal-body confirm-body">
          <p class="confirm-text">Mau beneran logout nih?</p>
          <div class="confirm-actions">
            <button type="button" class="btn-confirm btn-no" @click="showLogoutConfirm = false">
              Tidak
            </button>
            <button type="button" class="btn-confirm btn-yes" @click="handleLogout">Ya</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// give component a multi-word name to satisfy linter
defineOptions({ name: 'AdminDashboard' })
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Navbar from '@/components/Navbar.vue'
import CardStatistik from '@/components/CardStatistik.vue'
import {
  Sparkles,
  X,
  Check,
  ClipboardList,
  GraduationCap,
  Users,
  Megaphone,
  Trophy,
  FolderOpen,
  LogOut,
  ArrowRight,
} from 'lucide-vue-next'
import { useTentorStore } from '@/stores/tentor'
import { api, ApiError } from '@/api/http'
import { usePemeliharaanStore, HALAMAN_PEMELIHARAAN } from '@/stores/pemeliharaan'

const router = useRouter()
const authStore = useAuthStore()
const tentorStore = useTentorStore()

// ===== LOGOUT (dengan modal konfirmasi) =====
const showLogoutConfirm = ref(false)

const handleLogout = () => {
  authStore.logout()
  showLogoutConfirm.value = false
  router.push('/loginadmin')
}

// ===== STATISTIK + RIWAYAT KODE dari server =====
const stats = ref({ tentorAktif: 0, walimuridAktif: 0, frekuensiPresensi: 0, lowonganAktif: 0 })

// Angka Lowongan Tentor diperbarui otomatis (tanpa modal loading) selama tab terlihat
const POLLING_MS = 20_000
let timerLowongan = null
let sedangMemperbarui = false

const perbaruiLowongan = async () => {
  if (document.visibilityState !== 'visible' || sedangMemperbarui) return
  sedangMemperbarui = true
  try {
    const hasil = await api('/api/admin/statistik', { loading: false })
    stats.value.lowonganAktif = hasil.lowonganAktif
  } catch {
    // gangguan sesaat: angka lama tetap tampil, dicoba lagi pada putaran berikutnya
  } finally {
    sedangMemperbarui = false
  }
}

onBeforeUnmount(() => clearInterval(timerLowongan))

onMounted(async () => {
  timerLowongan = setInterval(perbaruiLowongan, POLLING_MS)
  pemeliharaanStore.muat() // terpisah dari statistik: kalau gagal, dashboard tetap tampil
  try {
    const [hasil] = await Promise.all([api('/api/admin/statistik'), tentorStore.fetchKodeHistory()])
    stats.value = hasil
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return // sesi habis, sudah dialihkan ke login
    alert(err instanceof ApiError ? err.message : 'Gagal memuat data dashboard.')
  }
})

// ===== KODE TENTOR GENERATOR (kode dibuat dan dicek server) =====
const kodeState = ref('idle') // 'idle' | 'loading' | 'result'
const generatedKode = ref('')
const showRiwayat = ref(false)
// Kunci scroll halaman utama selama modal Riwayat terbuka
watch(showRiwayat, (terbuka) => {
  document.body.style.overflow = terbuka ? 'hidden' : ''
})
onBeforeUnmount(() => {
  document.body.style.overflow = ''
})
const menyimpanKode = ref(false)

const pesanError = (err, cadangan) => (err instanceof ApiError ? err.message : cadangan)

// ===== PEMELIHARAAN HALAMAN TENTOR =====
const pemeliharaanStore = usePemeliharaanStore()
const sedangUbah = ref(null) // kunci halaman yang sedang disimpan

const ubahPemeliharaan = async (kunci) => {
  if (sedangUbah.value) return
  sedangUbah.value = kunci
  try {
    await pemeliharaanStore.ubah(kunci, !pemeliharaanStore.status[kunci])
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return // sesi habis, sudah dialihkan ke login
    alert(pesanError(err, 'Gagal mengubah status pemeliharaan. Coba lagi.'))
  } finally {
    sedangUbah.value = null
  }
}

// Generate: server memilih kode acak yang belum ada (belum disimpan)
const generateKode = async () => {
  kodeState.value = 'loading'
  try {
    generatedKode.value = await tentorStore.generateKodeBaru()
    kodeState.value = 'result'
  } catch (err) {
    alert(pesanError(err, 'Gagal membuat kode. Coba lagi.'))
    kodeState.value = 'idle'
  }
}

const tolakKode = () => {
  // Tolak: buang kode, kembali ke idle. TIDAK masuk ke database maupun riwayat
  generatedKode.value = ''
  kodeState.value = 'idle'
}

// Setuju: simpan kode ke database lewat server
const setujuKode = async () => {
  if (menyimpanKode.value) return
  menyimpanKode.value = true
  try {
    await tentorStore.setujuKode(generatedKode.value)
    generatedKode.value = ''
    kodeState.value = 'idle'
  } catch (err) {
    alert(pesanError(err, 'Gagal menyimpan kode. Coba lagi.'))
    if (err instanceof ApiError && err.status === 409) {
      generatedKode.value = ''
      kodeState.value = 'idle' // kode keburu terpakai → buat kode baru
    }
  } finally {
    menyimpanKode.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  font-family: 'DM Sans', sans-serif;
  box-sizing: border-box;
}

.dashboard-page {
  width: 100%;
  min-height: 100vh;
  /* Background kombinasi warna brand, bukan gradien penuh — campuran solid + sedikit blend */
  background-color: #fafafa;
  background-image:
    radial-gradient(circle at 10% 15%, rgba(46, 135, 246, 0.1) 0%, transparent 45%),
    radial-gradient(circle at 90% 10%, rgba(243, 92, 43, 0.1) 0%, transparent 40%),
    radial-gradient(circle at 50% 90%, rgba(46, 135, 246, 0.08) 0%, transparent 50%);
}

.dashboard-content {
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding-bottom: 2.5rem;
}

/* ===== SECTION ===== */
.dashboard-section {
  padding: 1.5rem 0.85rem 0;
}
.logout-section {
  padding: 4rem 0.85rem 0;
}
.section-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.3rem;
}
.section-desc {
  font-size: 0.78rem;
  color: #6b7280;
  margin-bottom: 0.85rem;
  line-height: 1.5;
}
/* ===== PEMELIHARAAN: daftar halaman dengan saklar ON/OFF =====
   Tinggi daftar dibatasi tepat 3 item; item ke-4 dan seterusnya digulir di dalam kotak daftar sendiri. */
.pemeliharaan-list {
  --tinggi-item: 3.4rem;
  --jarak-item: 0.45rem;
  list-style: none;
  margin: 0;
  padding: 0.1rem 0;
  display: flex;
  flex-direction: column;
  gap: var(--jarak-item);
  max-height: calc(var(--tinggi-item) * 3 + var(--jarak-item) * 2 + 0.2rem);
  overflow-y: auto;
  overscroll-behavior: contain;
}
.pemeliharaan-item {
  flex: 0 0 var(--tinggi-item);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0 0.9rem;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}
.pemeliharaan-nama {
  font-size: 0.85rem;
  font-weight: 700;
  color: #1f2937;
}
.switch {
  position: relative;
  flex-shrink: 0;
  width: 4rem;
  height: 1.9rem;
  padding: 0;
  border: none;
  border-radius: 9999px;
  background: #d1d5db;
  cursor: pointer;
  transition: background 0.25s;
}
.switch.on {
  background: #f35c2b;
}
.switch:disabled {
  opacity: 0.6;
  cursor: wait;
}
.switch-teks {
  position: absolute;
  top: 50%;
  right: 0.6rem;
  transform: translateY(-50%);
  font-size: 0.68rem;
  font-weight: 700;
  color: #6b7280;
}
.switch.on .switch-teks {
  right: auto;
  left: 0.6rem;
  color: #fff;
}
.switch-knob {
  position: absolute;
  top: 0.2rem;
  left: 0.2rem;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  transition: transform 0.25s cubic-bezier(0.34, 1.3, 0.64, 1);
}
.switch.on .switch-knob {
  transform: translateX(2.1rem);
}

/* ===== TOMBOL/CARD NAVIGASI ===== */
.section-card {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  width: 100%;
  padding: 0.9rem 1rem;
  border-radius: 14px;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.82rem;
  letter-spacing: 0.02em;
  color: #fff;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.section-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.15);
}
.card-icon {
  font-size: 1.2rem;
  display: inline-flex;
  align-items: center;
}
.card-text {
  flex: 1;
}
.card-arrow {
  font-size: 1rem;
  transition: transform 0.2s ease;
  display: inline-flex;
  align-items: center;
}
.section-card:hover .card-arrow {
  transform: translateX(4px);
}

.card-blue {
  background: linear-gradient(135deg, #2e87f6 0%, #1d6fd4 100%);
}
.card-orange {
  background: linear-gradient(135deg, #f35c2b 0%, #d6481c 100%);
}
.card-cream {
  background: linear-gradient(135deg, #f9eccc 0%, #f3dfa8 100%);
  color: #5a4a1f;
}
.card-navy {
  background: linear-gradient(145deg, #1e5aa8 0%, #123c75 100%);
  box-shadow: 0 8px 20px rgba(18, 60, 117, 0.3);
}
.card-green {
  background: linear-gradient(135deg, #22a559 0%, #178044 100%);
}
.card-charcoal {
  background: linear-gradient(135deg, #36454f 0%, #4A4A4A 100%);
}

/* ===== TOMBOL LOGOUT (sengaja dibuat kecil, beda dari section-card lain) ===== */
.btn-logout {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  width: fit-content;
  margin: 0 auto;
  padding: 0.5rem 1rem;
  border-radius: 10px;
  border: 1.5px solid #f35c2b;
  background: #fff;
  color: #f35c2b;
  font-weight: 700;
  font-size: 0.72rem;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.btn-logout .card-icon {
  font-size: 0.85rem;
}
.btn-logout:hover {
  background: #ff0000;
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 10px 22px rgba(243, 92, 43, 0.28);
}
.btn-logout:active {
  transform: translateY(0);
}

/* ===== SECTION KODE TENTOR ===== */
.kode-box {
  background: #fff;
  border-radius: 14px;
  padding: 1.25rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  margin-bottom: 0.85rem;
  min-height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Idle */
.btn-generate {
  padding: 0.75rem 2rem;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #2e87f6 0%, #1d6fd4 100%);
  color: #fff;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(46, 135, 246, 0.3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}
.btn-generate:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(46, 135, 246, 0.4);
}

/* Loading */
.kode-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}
.spinner {
  width: 36px;
  height: 36px;
  border: 3.5px solid #e5e7eb;
  border-top-color: #2e87f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.loading-text {
  font-size: 0.82rem;
  color: #6b7280;
  margin: 0;
}

/* Result */
.kode-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}
.kode-label {
  font-size: 0.78rem;
  color: #6b7280;
  margin: 0;
}
.kode-display {
  font-size: 2.5rem;
  font-weight: 700;
  letter-spacing: 0.4em;
  color: #1f2937;
  background: #f0f7ff;
  border: 2px dashed #2e87f6;
  border-radius: 12px;
  padding: 0.6rem 2rem;
}
.kode-actions {
  display: flex;
  gap: 0.75rem;
  width: 100%;
  max-width: 280px;
}
.btn-kode {
  flex: 1;
  padding: 0.65rem;
  border-radius: 10px;
  border: none;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  transition:
    opacity 0.2s,
    transform 0.2s;
}
.btn-kode:hover {
  opacity: 0.87;
  transform: translateY(-1px);
}
.btn-kode.tolak {
  background: #fee2e2;
  color: #b91c1c;
}
.btn-kode.setuju {
  background: linear-gradient(135deg, #2e87f6, #1d6fd4);
  color: #fff;
}

/* Riwayat button */
.btn-riwayat {
  background: none;
  border: 1.5px solid #d1d5db;
  border-radius: 10px;
  padding: 0.5rem 1rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: #374151;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  transition:
    border-color 0.2s,
    color 0.2s;
  margin-top: 0.25rem;
}
.btn-riwayat:hover {
  border-color: #2e87f6;
  color: #2e87f6;
}

/* ===== MODAL ===== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}
.modal-box {
  background: #fff;
  border-radius: 18px;
  width: 90%;
  max-width: 420px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e5e7eb;
}
.modal-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}
.modal-close {
  background: none;
  border: none;
  font-size: 1rem;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  transition: color 0.2s;
  display: inline-flex;
  align-items: center;
}
.modal-close:hover {
  color: #1f2937;
}
.modal-body {
  padding: 1rem 1.25rem;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.riwayat-empty {
  text-align: center;
  font-size: 0.82rem;
  color: #9ca3af;
  padding: 1.5rem 0;
}
.riwayat-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.riwayat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.65rem 0.9rem;
  background: #f9fafb;
  border-radius: 10px;
  border-left: 3px solid #2e87f6;
}
.riwayat-kode {
  font-size: 1rem;
  font-weight: 700;
  color: #1f2937;
  letter-spacing: 0.15em;
}
.riwayat-tanggal {
  font-size: 0.72rem;
  color: #6b7280;
}

/* ===== MODAL KONFIRMASI LOGOUT ===== */
.modal-confirm {
  max-width: 340px;
}
.confirm-body {
  padding: 1.75rem 1.5rem;
  text-align: center;
}
.confirm-text {
  font-size: 0.92rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1.25rem;
}
.confirm-actions {
  display: flex;
  gap: 0.75rem;
}
.btn-confirm {
  flex: 1;
  padding: 0.7rem;
  border-radius: 12px;
  border: none;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.btn-confirm:hover {
  transform: translateY(-2px);
}
.btn-no {
  background: #f3f4f6;
  color: #374151;
}
.btn-no:hover {
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.1);
}
.btn-yes {
  background: linear-gradient(135deg, #f35c2b 0%, #d6481c 100%);
  color: #fff;
}
.btn-yes:hover {
  box-shadow: 0 8px 18px rgba(243, 92, 43, 0.35);
}

/* =====================================================
   BREAKPOINTS (sama seperti LandingPage.vue, LoginPage.vue,
   SignInPage.vue, LoginAdmin.vue)
   @media 641px  : tablet
   @media 768px  : desktop
   @media 1024px : large desktop
   ===================================================== */

/* ===== TABLET (≥ 641px) ===== */
@media (min-width: 641px) {
  .dashboard-content {
    padding-bottom: 2.75rem;
  }

  .dashboard-section {
    padding: 1.75rem 1.1rem 0;
  }
  .section-title {
    font-size: 1.1rem;
  }
  .section-desc {
    font-size: 0.82rem;
    margin-bottom: 0.9rem;
  }
  .pemeliharaan-list {
    --tinggi-item: 3.75rem;
  }
  .pemeliharaan-nama {
    font-size: 0.92rem;
  }
  .section-card {
    gap: 0.8rem;
    padding: 1.1rem 1.25rem;
    font-size: 0.88rem;
  }
  .btn-logout {
    gap: 0.45rem;
    padding: 0.55rem 1.1rem;
    font-size: 0.76rem;
  }
  .btn-logout .card-icon {
    font-size: 0.9rem;
  }
  .card-icon {
    font-size: 1.25rem;
  }
  .card-arrow {
    font-size: 1.05rem;
  }

  .kode-box {
    padding: 1.75rem;
    min-height: 120px;
  }
  .btn-generate {
    padding: 0.85rem 2.5rem;
    font-size: 1rem;
  }
  .kode-display {
    font-size: 3rem;
    padding: 0.75rem 2.5rem;
  }
  .kode-actions {
    max-width: 320px;
  }
  .btn-kode {
    padding: 0.75rem;
    font-size: 0.88rem;
  }
  .btn-riwayat {
    font-size: 0.85rem;
    padding: 0.6rem 1.25rem;
  }
  .modal-box {
    max-width: 460px;
  }
  .modal-title {
    font-size: 1rem;
  }
  .riwayat-kode {
    font-size: 1.05rem;
  }
  .riwayat-tanggal {
    font-size: 0.76rem;
  }
}

/* ===== DESKTOP (≥ 768px) ===== */
@media (min-width: 768px) {
  .dashboard-content {
    padding-bottom: 3rem;
  }

  .dashboard-section {
    padding: 2.25rem 1.5rem 0;
  }
  .section-title {
    font-size: 1.2rem;
  }
  .section-desc {
    font-size: 0.85rem;
    margin-bottom: 1rem;
  }

  .section-card {
    gap: 0.85rem;
    padding: 1.25rem 1.5rem;
    font-size: 0.92rem;
  }
  .btn-logout {
    gap: 0.5rem;
    padding: 0.6rem 1.2rem;
    font-size: 0.8rem;
    border-radius: 11px;
  }
  .btn-logout .card-icon {
    font-size: 0.95rem;
  }
  .card-icon {
    font-size: 1.3rem;
  }
  .card-arrow {
    font-size: 1.1rem;
  }

  .kode-box {
    padding: 2rem;
    min-height: 140px;
  }
  .btn-generate {
    padding: 0.9rem 3rem;
    font-size: 1.05rem;
    border-radius: 14px;
  }
  .kode-label {
    font-size: 0.85rem;
  }
  .kode-display {
    font-size: 3.2rem;
    padding: 0.85rem 3rem;
    border-radius: 14px;
  }
  .kode-actions {
    max-width: 360px;
    gap: 1rem;
  }
  .btn-kode {
    padding: 0.8rem;
    font-size: 0.9rem;
    border-radius: 12px;
  }
  .btn-riwayat {
    font-size: 0.88rem;
    padding: 0.65rem 1.4rem;
    border-radius: 12px;
  }
  .modal-box {
    max-width: 500px;
  }
  .modal-header {
    padding: 1.25rem 1.5rem;
  }
  .modal-title {
    font-size: 1.05rem;
  }
  .modal-body {
    padding: 1.25rem 1.5rem;
  }
  .riwayat-item {
    padding: 0.75rem 1rem;
  }
  .riwayat-kode {
    font-size: 1.1rem;
  }
  .riwayat-tanggal {
    font-size: 0.78rem;
  }
  .spinner {
    width: 40px;
    height: 40px;
  }
  .loading-text {
    font-size: 0.88rem;
  }
}

/* ===== LARGE DESKTOP (≥ 1024px) ===== */
@media (min-width: 1024px) {
  .dashboard-content {
    padding-bottom: 3.5rem;
  }

  .dashboard-section {
    padding: 2.5rem 2.5rem 0;
  }
  .section-title {
    font-size: 1.3rem;
    margin-bottom: 0.4rem;
  }
  .section-desc {
    font-size: 0.9rem;
    margin-bottom: 1.1rem;
  }

  .section-card {
    gap: 0.9rem;
    padding: 1.35rem 1.75rem;
    font-size: 0.95rem;
  }
  .btn-logout {
    gap: 0.8rem;
    padding: 1.35rem 1.75rem;
    font-size: 0.95rem;
  }
  .card-icon {
    font-size: 1.4rem;
  }
  .card-arrow {
    font-size: 1.15rem;
  }

  .kode-box {
    padding: 2.25rem 2.5rem;
    min-height: 160px;
  }
  .btn-generate {
    padding: 1rem 3.5rem;
    font-size: 1.1rem;
  }
  .kode-display {
    font-size: 3.5rem;
    padding: 1rem 3.5rem;
    letter-spacing: 0.5em;
  }
  .kode-actions {
    max-width: 400px;
  }
  .btn-kode {
    padding: 0.85rem;
    font-size: 0.95rem;
  }
  .btn-riwayat {
    font-size: 0.9rem;
    padding: 0.7rem 1.5rem;
  }
  .modal-box {
    max-width: 520px;
  }
  .riwayat-kode {
    font-size: 1.15rem;
  }
  .riwayat-tanggal {
    font-size: 0.8rem;
  }
}
</style>
