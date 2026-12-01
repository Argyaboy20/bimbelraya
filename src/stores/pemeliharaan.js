import { defineStore } from 'pinia'
import { api } from '@/api/http'

// Halaman tentor yang bisa dialihkan ke halaman pemeliharaan (kunci sama dengan di server)
export const HALAMAN_PEMELIHARAAN = [
  { kunci: 'presensi', nama: 'Presensi' },
  { kunci: 'kontrak', nama: 'Perpanjang Kontrak' },
  { kunci: 'berkas', nama: 'Berkas' },
  { kunci: 'lowongan', nama: 'Lowongan Tentor' },
  { kunci: 'reward', nama: 'Reward Bulanan Tentor' },
]

export const usePemeliharaanStore = defineStore('pemeliharaan', {
  state: () => ({
    // true = halaman dialihkan ke tampilan pemeliharaan
    status: { presensi: false, kontrak: false, berkas: false, lowongan: false, reward: false },
    siap: false, // sudah pernah mencoba memuat dari server (berhasil atau tidak)
  }),

  actions: {
    // Dibaca siapa saja (tanpa login dan tanpa modal loading). Kalau gagal, status lama tetap dipakai.
    async muat() {
      try {
        const data = await api('/api/pemeliharaan', { auth: false, loading: false })
        this.status = { ...this.status, ...data }
      } catch {
        // gangguan sesaat: halaman tetap tampil normal
      } finally {
        this.siap = true
      }
    },

    // Khusus admin. Melempar ApiError kalau ditolak server.
    async ubah(kunci, aktif) {
      const data = await api(`/api/pemeliharaan/${kunci}`, {
        method: 'PATCH',
        body: { aktif },
        loading: false,
      })
      this.status = { ...this.status, ...data }
    },
  },
})