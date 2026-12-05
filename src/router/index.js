import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { defineComponent, h } from 'vue'
import { usePemeliharaanStore } from '@/stores/pemeliharaan'
import PemeliharaanPage from '@/views/Pemeliharaan.vue'

// Publik
import LandingPage from '@/views/LandingPage.vue'
import LoginPage from '@/views/LoginPage.vue'
import SignInPage from '@/views/SignInPage.vue'
import LoginAdmin from '@/views/LoginAdmin.vue'
import LowonganTentor from '@/views/Lowongan.vue'
import PrivasiPage from '@/views/Privasi.vue'
import TentangPage from '@/views/Tentang.vue'
import VerifikasiEmail from '@/views/VerifikasiEmail.vue'

// Admin
import AdminDashboard from '@/views/admin/Dashboard.vue'
import DataTentor from '@/views/admin/DataTentor.vue'
import DataWaliMurid from '@/views/admin/DataWaliMurid.vue'
import LaporanPresensi from '@/views/admin/LaporanPresensi.vue'
import DataLowongan from '@/views/admin/DataLowongan.vue'
import AdminReward from '@/views/admin/Reward.vue'
import AdminBerkas from '@/views/admin/Berkas.vue'

// Tentor
import DashboardTentor from '@/views/tentor/DashboardTentor.vue'
import TentorBiodata from '@/views/tentor/Biodata.vue'
import TentorPresensi from '@/views/tentor/Presensi.vue'
import PerpanjangKontrak from '@/views/tentor/PerpanjangKontrak.vue'
import TentorReward from '@/views/tentor/RewardTentor.vue'
import TentorBerkas from '@/views/tentor/Berkas.vue'

// Pemeliharaan hanya berlaku di produksi (hasil build). Di npm run dev (local) halaman selalu tampil normal,
// walau saklarnya ON di database yang dipakai bersama.
const PEMELIHARAAN_AKTIF = import.meta.env.PROD

// Pembungkus: kalau halaman sedang dipelihara (saklar ON di dashboard admin), tampilkan halaman pemeliharaan.
// Kalau tidak, tampilkan halaman aslinya. Dibuat sekali di sini, bukan di dalam routes.
const denganPemeliharaan = (kunci, nama, Komponen) =>
  defineComponent({
    name: `Pemeliharaan_${kunci}`,
    setup() {
      const store = usePemeliharaanStore()
      return () => (PEMELIHARAAN_AKTIF && store.status[kunci] ? h(PemeliharaanPage, { nama }) : h(Komponen))
    },
  })

const LowonganDipelihara = denganPemeliharaan('lowongan', 'Lowongan Tentor', LowonganTentor)
const PresensiDipelihara = denganPemeliharaan('presensi', 'Presensi', TentorPresensi)
const KontrakDipelihara = denganPemeliharaan('kontrak', 'Perpanjang Kontrak', PerpanjangKontrak)
const RewardDipelihara = denganPemeliharaan('reward', 'Reward Bulanan Tentor', TentorReward)
const BerkasDipelihara = denganPemeliharaan('berkas', 'Berkas', TentorBerkas)

const routes = [
  // ===== PUBLIK =====
  {
    path: '/',
    component: LandingPage, // ← buka pertama kali langsung ke sini
    meta: { title: 'Bimbel Raya' },
  },
  {
    path: '/login',
    component: LoginPage,
    meta: { title: 'Bimbel Raya - Masuk Akun' },
  },
  {
    path: '/daftar',
    component: SignInPage,
    meta: { title: 'Bimbel Raya - Daftar Tentor' },
  },
  {
    // BARU: halaman login khusus admin, publik tapi terpisah dari login tentor
    path: '/loginadmin',
    component: LoginAdmin,
    meta: { title: 'Bimbel Raya - Portal Admin' },
  },
  {
    path: '/lowongan',
    component: LowonganDipelihara,
    meta: { title: 'Bimbel Raya - Lowongan Tentor', pemeliharaan: 'lowongan' },
  },
  {
    path: '/privasi',
    component: PrivasiPage,
    meta: { title: 'Bimbel Raya - Kebijakan Privasi' },
  },
  {
    path: '/tentang',
    component: TentangPage,
    meta: { title: 'Bimbel Raya - Tentang Sistem' },
  },
  {
    path: '/verifikasi-email',
    component: VerifikasiEmail,
    meta: { title: 'Bimbel Raya - Verifikasi Email' },
  },

  // ===== ADMIN (butuh login + role admin) =====
  {
    path: '/admin',
    redirect: '/admin/dashboard',
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      {
        path: 'dashboard',
        component: AdminDashboard,
        meta: { requiresAuth: true, role: 'admin', title: 'Dashboard Admin' },
      },
      {
        path: 'tentor',
        component: DataTentor,
        meta: { requiresAuth: true, role: 'admin', title: 'Data Tentor' },
      },
      {
        path: 'walimurid',
        component: DataWaliMurid,
        meta: { requiresAuth: true, role: 'admin', title: 'Data Wali Murid' },
      },
      {
        path: 'presensi',
        component: LaporanPresensi,
        meta: { requiresAuth: true, role: 'admin', title: 'Laporan Presensi' },
      },
      {
        path: 'lowongan',
        component: DataLowongan,
        meta: { requiresAuth: true, role: 'admin', title: 'Kelola Lowongan' },
      },
       {
        path: 'reward',
        component: AdminReward,
        meta: { requiresAuth: true, role: 'admin', title: 'Reward Tentor' },
      },
            {
        path: 'berkas',
        component: AdminBerkas,
        meta: { requiresAuth: true, role: 'admin', title: 'Berkas Bimbel Raya' },
      },
    ],
  },

  // ===== TENTOR (butuh login + role tentor) =====
  {
    path: '/tentor',
    redirect: (to) => {
      // Redirect ke dashboard tentor sesuai kode yang sedang login
      const auth = useAuthStore()
      return `/tentor/dashboardtentor/${auth.kodeTentor}`
    },
    meta: { requiresAuth: true, role: 'tentor' },
    children: [
      {
        path: 'dashboardtentor/:id',
        component: DashboardTentor,
        meta: { requiresAuth: true, role: 'tentor', title: 'Bimbel Raya - Dashboard Tentor' },
      },
      {
        // :id = kode tentor, dummy sekarang "1001", nanti diisi otomatis dari auth.kodeTentor
        // saat komponen membuat link (lihat DashboardTentor.vue)
        path: 'biodata/:id',
        component: TentorBiodata,
        meta: { requiresAuth: true, role: 'tentor', title: 'Bimbel Raya - Biodata Tentor' },
      },
      {
        path: 'presensi/:id',
        component: PresensiDipelihara,
        meta: { requiresAuth: true, role: 'tentor', title: 'Bimbel Raya - Presensi Tentor', pemeliharaan: 'presensi' },
      },
      {
        path: 'kontrak/:id',
        component: KontrakDipelihara,
        meta: { requiresAuth: true, role: 'tentor', title: 'Bimbel Raya - Perpanjang Kontrak', pemeliharaan: 'kontrak' },
      },
      {
        path: 'rewardtentor/:id',
        component: RewardDipelihara,
        meta: { requiresAuth: true, role: 'tentor', title: 'Bimbel Raya - Reward Bulanan Tentor', pemeliharaan: 'reward' },
      },
      {
        path: 'berkas/:id',
        component: BerkasDipelihara,
        meta: { requiresAuth: true, role: 'tentor', title: 'Bimbel Raya - Berkas Tentor', pemeliharaan: 'berkas' },
      },
    ],
  },

  // ===== CATCH ALL (halaman tidak ditemukan) =====
  {
    path: '/:pathMatch(.*)*',
    redirect: '/', // kalau url salah, balik ke landing
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// ===== PROTEKSI ROUTING + JUDUL TAB DINAMIS =====
router.beforeEach(async (to) => {
  document.title = to.meta.title || 'Bimbel Raya'

  const auth = useAuthStore()

  // Restore session dari localStorage DULU sebelum cek apapun
  // supaya refresh halaman tidak paksa logout / tembus proteksi
  if (!auth.isLoggedIn) {
    auth.restoreSession()
  }

  // Halaman yang bisa dipelihara: ambil status terbaru dari server sebelum halaman dibuka.
  // Dibatasi 4 detik supaya server yang lambat bangun tidak menahan navigasi; gagal = halaman tampil normal.
  if (PEMELIHARAAN_AKTIF && to.meta.pemeliharaan) {
    await Promise.race([usePemeliharaanStore().muat(), new Promise((selesai) => setTimeout(selesai, 4000))])
  }

  if (!to.meta.requiresAuth) return true

  // Belum login sama sekali → arahkan sesuai area yang dituju
  if (!auth.isLoggedIn) {
    return to.path.startsWith('/admin') ? '/daftar' : '/login' // /loginadmin tetap tersembunyi
  }

  // Sudah login tapi role salah → redirect ke halaman rolenya
  if (to.meta.role && auth.role !== to.meta.role) {
    if (auth.role === 'tentor') return `/tentor/dashboardtentor/${auth.kodeTentor}`
    if (auth.role === 'admin') return '/admin/dashboard'
    return '/login'
  }

  // Tentor hanya boleh membuka halaman dengan kodenya sendiri
  if (auth.role === 'tentor' && to.params.id && to.params.id !== auth.kodeTentor) {
    return `/tentor/dashboardtentor/${auth.kodeTentor}`
  }

  return true
})

export default router
