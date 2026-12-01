<!-- Presensi.vue -->
<template>
  <div class="presensi-page">
    <!-- ===== HEADER ===== -->
    <div class="presensi-header">
      <router-link :to="`/tentor/dashboardtentor/${kodeTentor}`" class="back-link">
        ‹ Kembali
      </router-link>
      <h1 class="header-title">Presensi</h1>
      <p class="header-sub">Isi presensi setiap kali selesai mengajar</p>
    </div>

    <div class="presensi-content">
            <!-- ===== BIODATA SISWA ===== -->
      <form class="presensi-form" novalidate @submit.prevent="tambahSiswa">
        <h2 class="section-title">Biodata Siswa</h2>
        <div class="field-group">
          <label class="field-label" for="namaSiswa">Nama Siswa</label>
          <input
            id="namaSiswa"
            type="text"
            class="field-input"
            :class="{ 'is-error': sentuh.namaSiswa && namaSiswaError }"
            v-model="siswaForm.namaSiswa"
            @input="siswaForm.namaSiswa = bersihkanNama(siswaForm.namaSiswa)"
            @blur="sentuh.namaSiswa = true"
            maxlength="100"
            autocomplete="off"
            placeholder="Contoh: Budi Santoso"
          />
          <p v-if="sentuh.namaSiswa && namaSiswaError" class="field-alert">{{ namaSiswaError }}</p>
        </div>
        <div class="field-group">
          <label class="field-label" for="kelasSiswa">Kelas</label>
          <input
            id="kelasSiswa"
            type="text"
            class="field-input"
            :class="{ 'is-error': sentuh.kelas && kelasError }"
            v-model="siswaForm.kelas"
            @input="siswaForm.kelas = bersihkanKelas(siswaForm.kelas)"
            @blur="sentuh.kelas = true"
            maxlength="30"
            autocomplete="off"
            placeholder="Contoh: 5 SD atau XII IPA 2"
          />
          <p v-if="sentuh.kelas && kelasError" class="field-alert">{{ kelasError }}</p>
        </div>
        <div class="field-group">
          <label class="field-label" for="namaWali">Nama Walimurid</label>
          <input
            id="namaWali"
            type="text"
            class="field-input"
            :class="{ 'is-error': sentuh.namaWalimurid && namaWaliError }"
            v-model="siswaForm.namaWalimurid"
            @input="siswaForm.namaWalimurid = bersihkanNama(siswaForm.namaWalimurid)"
            @blur="sentuh.namaWalimurid = true"
            maxlength="100"
            autocomplete="off"
            placeholder="Contoh: Ibu Rina"
          />
          <p v-if="sentuh.namaWalimurid && namaWaliError" class="field-alert">{{ namaWaliError }}</p>
        </div>
        <button type="submit" class="btn-submit" :disabled="!siswaValid || sedangMenambah">
          Tambah ke Les Siswa
        </button>
      </form>

      <!-- ===== LES SISWA ===== -->
      <div class="presensi-form">
        <h2 class="section-title">Les Siswa</h2>
        <p v-if="daftarSiswa.length === 0" class="empty-row">
          Belum ada siswa. Tambahkan lewat Biodata Siswa di atas.
        </p>
        <ol v-else class="siswa-list">
          <li v-for="(s, i) in daftarSiswa" :key="s.id">
            <button
              type="button"
              class="siswa-item"
              :class="{ 'is-selected': s.id === lesIdTerpilih }"
              @click="pilihSiswa(s.id)"
            >
              <span class="siswa-no">{{ i + 1 }}</span>
              <span class="siswa-info">
                <strong>{{ s.namaSiswa }}</strong>
                <small>Kelas {{ s.kelas }} · Wali: {{ s.namaWalimurid }}</small>
              </span>
              <span v-if="s.id === lesIdTerpilih" class="siswa-check"><Check size="1.1em" class="ikon-inline" /> Dipilih</span>
            </button>
            <button
              type="button"
              class="siswa-hapus"
              :disabled="s.jumlahPresensi > 0 || sedangMenghapus"
              :title="s.jumlahPresensi > 0 ? 'Sudah punya presensi, tidak bisa dihapus' : 'Hapus siswa'"
              @click="hapusSiswa(s)"
            >
              Hapus
            </button>
          </li>
        </ol>
      </div>

      <!-- ===== FORM PRESENSI ===== -->
      <form class="presensi-form" @submit.prevent="requestSubmit">
        <p v-if="siswaTerpilih" class="presensi-untuk">
          Presensi untuk: <strong>{{ siswaTerpilih.namaSiswa }}</strong> · Kelas {{ siswaTerpilih.kelas }}
        </p>
        <p v-else class="presensi-kunci">
          Pilih siswa dari daftar Les Siswa terlebih dahulu untuk mengisi presensi.
        </p>
        <fieldset class="form-fieldset" :disabled="!siswaTerpilih">
          <!-- 1. Hari & Tanggal -->
          <div class="field-group">
            <label class="field-label">Hari, Tanggal</label>
            <div class="date-row">
              <input
                type="date"
                class="field-input date-input"
                v-model="form.tanggal"
                @change="touched.tanggal = true"
                :min="minTanggal"
                :max="maxTanggal"
              />
              <button type="button" class="btn-today" @click="setToday">Hari Ini</button>
            </div>
            <p class="date-preview">{{ formattedTanggal }}</p>
            <p v-if="touched.tanggal && tanggalError" class="field-alert">{{ tanggalError }}</p>
          </div>

          <!-- 2. Materi -->
          <div class="field-group">
            <label class="field-label">Materi</label>
            <textarea
              class="field-textarea"
              :class="{ 'is-error': touched.materi && materiError }"
              v-model="form.materi"
              @input="onMateriInput"
              @blur="touched.materi = true"
              rows="5"
              placeholder="Tuliskan materi yang diajarkan hari ini..."
            ></textarea>
            <div class="materi-footer">
              <p v-if="touched.materi && materiError" class="field-alert">{{ materiError }}</p>
              <p class="word-counter" :class="{ 'over-limit': jumlahKata > 1500 }">
                {{ jumlahKata }}/1500 kata
              </p>
            </div>
          </div>

          <!-- 3. Foto Kegiatan Les (kamera live + deteksi wajah) -->
          <UploadFoto
            v-if="siswaTerpilih"
            :key="lesIdTerpilih"
            v-model="form.foto"
            label="Foto Kegiatan Les"
            description="Foto berupa selfie boleh berupa kegiatan les atau bersama walimurid"
            :min-faces="2"
            camera-facing="user"
          />
        </fieldset>
        <!-- 4. Tombol Konfirmasi -->
        <button type="submit" class="btn-submit" :disabled="!isFormValid || isSaving">
          Konfirmasi Presensi
        </button>
      </form>

      <!-- ===== TABEL RIWAYAT PRESENSI ===== -->
      <div class="riwayat-section">
        <div class="riwayat-header">
          <h2 class="section-title">Riwayat Presensi</h2>
          <button
            type="button"
            class="btn-download"
            :disabled="riwayat.length === 0"
            @click="downloadPNG"
          >
            <Download size="1.15em" class="ikon-inline" /> Download PNG
          </button>
        </div>

        <div class="bulan-nav">
          <button type="button" class="btn-bulan" :disabled="!siswaTerpilih" @click="bulanSebelumnya">
            <ChevronLeft :size="16" /> Sebelumnya
          </button>
          <span class="bulan-label">{{ namaBulan(bulanTerpilih) }}</span>
          <button
            type="button"
            class="btn-bulan"
            :disabled="!siswaTerpilih || !bisaBerikutnya"
            @click="bulanBerikutnya"
          >
            Berikutnya <ChevronRight :size="16" />
          </button>
        </div>

        <div class="table-wrapper" ref="tableRef">
          <div v-if="siswaTerpilih" class="kop-absen">
            <div class="kop-atas">
              <img :src="logoBimbel" alt="Logo Bimbel Raya" class="kop-logo" />
              <h3 class="kop-judul">ABSEN KEHADIRAN</h3>
              <span class="kop-spacer"></span>
            </div>
            <div class="kop-data">
              <span class="kop-label">Nama</span>
              <span class="kop-isi">: {{ siswaTerpilih.namaSiswa }}</span>
              <span class="kop-label">Kelas</span>
              <span class="kop-isi">: {{ siswaTerpilih.kelas }}</span>
              <span class="kop-label">Wali Murid</span>
              <span class="kop-isi">: {{ siswaTerpilih.namaWalimurid }}</span>
            </div>
          </div>
          <table class="riwayat-table">
            <thead>
              <tr>
                <th class="col-no">No</th>
                <th>Hari, Tanggal</th>
                <th>Materi</th>
                <th class="col-kehadiran">Kehadiran</th>
                <th class="col-aksi">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="riwayat.length === 0">
                <td colspan="5" class="empty-row">
                {{ siswaTerpilih ? `Belum ada presensi di ${namaBulan(bulanTerpilih)}` : 'Pilih siswa untuk melihat riwayat presensi' }}
                </td>
              </tr>
              <tr v-for="(item, index) in riwayat" :key="index">
                <td class="col-no">{{ index + 1 }}</td>
                <td>{{ item.hariTanggalDisplay }}</td>
                <td class="col-materi">{{ item.materi }}</td>
                <td class="col-kehadiran">
                  <span v-if="item.kehadiran" class="check-yes"><Check :size="16" :stroke-width="3" color="#16a34a" /></span>
                </td>
                <td class="col-aksi">
                  <button
                    type="button"
                    class="baris-hapus"
                    :disabled="sedangHapusPresensi"
                    @click="mintaHapusPresensi(item)"
                  >
                    <Trash2 :size="13" /> Hapus
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Salinan tabel khusus PNG: lebar dan ukuran huruf tetap, tidak ikut ukuran layar -->
        <div v-if="siswaTerpilih" ref="eksporRef" class="ekspor-absen" aria-hidden="true">
          <div class="ekspor-atas">
            <img :src="logoBimbel" alt="" class="ekspor-logo" />
            <h3 class="ekspor-judul">ABSEN KEHADIRAN</h3>
            <span class="ekspor-spacer"></span>
          </div>
          <div class="ekspor-data">
            <span class="ekspor-label">Nama</span>
            <span class="ekspor-isi">: {{ siswaTerpilih.namaSiswa }}</span>
            <span class="ekspor-label">Kelas</span>
            <span class="ekspor-isi">: {{ siswaTerpilih.kelas }}</span>
            <span class="ekspor-label">Wali Murid</span>
            <span class="ekspor-isi">: {{ siswaTerpilih.namaWalimurid }}</span>
          </div>
          <table class="ekspor-table">
            <thead>
              <tr>
                <th class="e-no">No</th>
                <th class="e-tgl">Hari, Tanggal</th>
                <th>Materi</th>
                <th class="e-hadir">Kehadiran</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in riwayat" :key="index">
                <td class="e-no">{{ index + 1 }}</td>
                <td class="e-tgl">{{ item.hariTanggalDisplay }}</td>
                <td class="e-materi">{{ item.materi }}</td>
                <td class="e-hadir">
                  <Check v-if="item.kehadiran" :size="20" :stroke-width="3" color="#16a34a" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ===== MODAL KONFIRMASI ===== -->
    <div v-if="showConfirmModal" class="modal-overlay" @click.self="showConfirmModal = false">
      <div class="modal-box">
        <p class="modal-title">Sudah benar mau presensi sekarang?</p>
        <p class="modal-sub">
          <template v-if="siswaTerpilih">
            Presensi untuk <strong>{{ siswaTerpilih.namaSiswa }}</strong> (kelas {{ siswaTerpilih.kelas }}).
          </template>
          Pastikan tanggal, materi, dan foto sudah sesuai sebelum konfirmasi.
        </p>
        <div class="modal-btn-row">
          <button class="modal-btn btn-belum" @click="showConfirmModal = false">Belum</button>
          <button class="modal-btn btn-sudah" :disabled="isSaving" @click="submitPresensi">
            Sudah
          </button>
        </div>
      </div>
    </div>

    <!-- ===== MODAL HAPUS PRESENSI ===== -->
    <div v-if="presensiAkanDihapus" class="modal-overlay" @click.self="presensiAkanDihapus = null">
      <div class="modal-box">
        <p class="modal-title">Hapus presensi ini?</p>
        <p class="modal-sub">
          Presensi <strong>{{ presensiAkanDihapus.hariTanggalDisplay }}</strong>
          <template v-if="siswaTerpilih"> untuk {{ siswaTerpilih.namaSiswa }}</template>
          akan dihapus beserta fotonya. Foto yang sudah terhapus tidak bisa dikembalikan, tetapi presensi baru bisa
          dibuat lagi.
        </p>
        <div class="modal-btn-row">
          <button class="modal-btn btn-belum" :disabled="sedangHapusPresensi" @click="presensiAkanDihapus = null">
            Batal
          </button>
          <button class="modal-btn btn-hapus-ya" :disabled="sedangHapusPresensi" @click="hapusPresensi">
            Hapus
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { usePresensiStore } from '@/stores/presensi'
import UploadFoto from '@/components/UploadFoto.vue'
import { ApiError } from '@/api/http'
import { Check, ChevronLeft, ChevronRight, Download, Trash2 } from 'lucide-vue-next'
import logoBimbel from '../../../assets/logobimbel.png'

defineOptions({ name: 'TentorPresensi' })

const route = useRoute()
const presensiStore = usePresensiStore()
const kodeTentor = route.params.id

// ===== HELPER TANGGAL =====
// Hari ini menurut zona waktu Jakarta (sama seperti server), format YYYY-MM-DD
const hariIniKey = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())

// Tanggal pertama dan terakhir bulan dari sebuah tanggal (YYYY-MM-DD)
const awalBulan = (key) => key.slice(0, 7) + '-01'
const akhirBulan = (key) => {
  const [tahun, bulan] = key.split('-').map(Number)
  return new Date(Date.UTC(tahun, bulan, 0)).toISOString().slice(0, 10)
}
// Bulan dalam bentuk YYYY-MM (zona Jakarta)
const bulanIni = () => hariIniKey().slice(0, 7)
const geserBulan = (kunci, n) => {
  const [tahun, bulan] = kunci.split('-').map(Number)
  return new Date(Date.UTC(tahun, bulan - 1 + n, 1)).toISOString().slice(0, 7)
}
const namaBulan = (kunci) =>
  new Date(kunci + '-01T00:00:00Z').toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

const formatHariTanggal = (dateKeyStr) => {
  if (!dateKeyStr) return ''
  const d = new Date(dateKeyStr + 'T00:00:00')
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// ===== STATE FORM =====
const form = reactive({
  tanggal: hariIniKey(),
  materi: '',
  foto: '',
})

const touched = reactive({
  tanggal: false,
  materi: false,
})

const setToday = () => {
  form.tanggal = hariIniKey()
  touched.tanggal = true
}

const formattedTanggal = computed(() => formatHariTanggal(form.tanggal))
// ===== LES SISWA =====
const daftarSiswa = computed(() => presensiStore.daftarSiswa)
const lesIdTerpilih = ref(null)
const bulanTerpilih = ref(bulanIni()) // bulan yang tampil di Riwayat Presensi
const bisaBerikutnya = computed(() => bulanTerpilih.value < bulanIni())
const siswaTerpilih = computed(() => daftarSiswa.value.find((s) => s.id === lesIdTerpilih.value) || null)

const siswaForm = reactive({ namaSiswa: '', kelas: '', namaWalimurid: '' })
const sentuh = reactive({ namaSiswa: false, kelas: false, namaWalimurid: false })

const bersihkanNama = (s) => s.replace(/[^A-Za-z\s]/g, '')
const bersihkanKelas = (s) => s.replace(/[^A-Za-z0-9\s.\-/]/g, '')
const rapikan = (s) => s.trim().replace(/\s+/g, ' ')

const namaSiswaError = computed(() => {
  const v = rapikan(siswaForm.namaSiswa)
  if (!v) return 'Nama siswa wajib diisi'
  if (v.length < 2) return 'Nama siswa minimal 2 huruf'
  return ''
})
const kelasError = computed(() => (rapikan(siswaForm.kelas) ? '' : 'Kelas wajib diisi'))
const namaWaliError = computed(() => {
  const v = rapikan(siswaForm.namaWalimurid)
  if (!v) return 'Nama walimurid wajib diisi'
  if (v.length < 2) return 'Nama walimurid minimal 2 huruf'
  return ''
})
const siswaValid = computed(() => !namaSiswaError.value && !kelasError.value && !namaWaliError.value)

const sedangMenambah = ref(false)
const sedangMenghapus = ref(false)

const kosongkanFormPresensi = () => {
  form.tanggal = hariIniKey()
  form.materi = ''
  form.foto = ''
  touched.tanggal = false
  touched.materi = false
}

const pesanGalat = (err, cadangan) => (err instanceof ApiError ? err.message : cadangan)

const tambahSiswa = async () => {
  sentuh.namaSiswa = sentuh.kelas = sentuh.namaWalimurid = true
  if (!siswaValid.value || sedangMenambah.value) return
  sedangMenambah.value = true
  try {
    await presensiStore.tambahSiswa({
      namaSiswa: rapikan(siswaForm.namaSiswa),
      kelas: rapikan(siswaForm.kelas),
      namaWalimurid: rapikan(siswaForm.namaWalimurid),
    })
    siswaForm.namaSiswa = ''
    siswaForm.kelas = ''
    siswaForm.namaWalimurid = ''
    sentuh.namaSiswa = sentuh.kelas = sentuh.namaWalimurid = false
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return // sesi habis, sudah dialihkan ke login
    alert(pesanGalat(err, 'Gagal menambah siswa. Coba lagi.'))
  } finally {
    sedangMenambah.value = false
  }
}

const pilihSiswa = async (id) => {
  if (lesIdTerpilih.value === id) return
  lesIdTerpilih.value = id
  bulanTerpilih.value = bulanIni() // siswa baru dipilih = mulai dari bulan berjalan
  kosongkanFormPresensi() // ganti siswa = form dan foto dikosongkan
  presensiStore.riwayatSaya = []
  try {
    await presensiStore.fetchSaya(id, bulanTerpilih.value)
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return
    alert(pesanGalat(err, 'Gagal memuat riwayat presensi.'))
  }
}

const gantiBulan = async (bulan) => {
  if (!lesIdTerpilih.value || bulan === bulanTerpilih.value) return
  bulanTerpilih.value = bulan
  presensiStore.riwayatSaya = []
  try {
    await presensiStore.fetchSaya(lesIdTerpilih.value, bulan)
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return // sesi habis, sudah dialihkan ke login
    alert(pesanGalat(err, 'Gagal memuat riwayat presensi.'))
  }
}
const bulanSebelumnya = () => gantiBulan(geserBulan(bulanTerpilih.value, -1))
const bulanBerikutnya = () => {
  if (bisaBerikutnya.value) gantiBulan(geserBulan(bulanTerpilih.value, 1))
}

const hapusSiswa = async (s) => {
  if (s.jumlahPresensi > 0 || sedangMenghapus.value) return
  if (!window.confirm(`Hapus ${s.namaSiswa} dari daftar Les Siswa?`)) return
  sedangMenghapus.value = true
  try {
    await presensiStore.hapusSiswa(s.id)
    if (lesIdTerpilih.value === s.id) {
      lesIdTerpilih.value = null
      kosongkanFormPresensi()
      presensiStore.riwayatSaya = []
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return
    alert(pesanGalat(err, 'Gagal menghapus siswa. Coba lagi.'))
  } finally {
    sedangMenghapus.value = false
  }
}

// ===== VALIDASI =====
// Aturan server: hari ini atau sampai 2 hari ke belakang, tidak boleh tanggal depan
const maxTanggal = computed(() => akhirBulan(hariIniKey()))
const minTanggal = computed(() => awalBulan(hariIniKey()))

const tanggalError = computed(() => {
  if (!form.tanggal) return 'Tanggal wajib diisi'
  if (form.tanggal < minTanggal.value || form.tanggal > maxTanggal.value) {
    return 'Tanggal hanya boleh berada di bulan ini'
  }
  return ''
})

// Materi: hanya huruf, spasi, dan tanda baca umum — angka tidak diperbolehkan
const onMateriInput = () => {
  form.materi = form.materi.replace(/[^a-zA-Z\s,.\!\?'"\-:;()]/g, '')
}

const jumlahKata = computed(() => {
  const trimmed = form.materi.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
})

const materiError = computed(() => {
  if (!form.materi.trim()) return 'Materi wajib diisi'
  if (jumlahKata.value > 1500) return 'Materi melebihi batas 1500 kata'
  return ''
})

const isFormValid = computed(() => {
  return !tanggalError.value && !materiError.value && form.foto !== '' && siswaTerpilih.value !== null
})

// ===== SUBMIT =====
const showConfirmModal = ref(false)
const requestSubmit = () => {
  touched.tanggal = true
  touched.materi = true
  if (!isFormValid.value) return
  showConfirmModal.value = true
}

const isSaving = ref(false)

const submitPresensi = async () => {
  if (isSaving.value) return
  isSaving.value = true
  try {
    await presensiStore.kirimPresensi({
      tanggal: form.tanggal,
      materi: form.materi.trim(),
      foto: form.foto,
      lesId: lesIdTerpilih.value,
    })

    // Reset form untuk entri berikutnya, tapi biarkan riwayat tetap tampil
    form.tanggal = hariIniKey()
    form.materi = ''
    form.foto = ''
    touched.tanggal = false
    touched.materi = false
    showConfirmModal.value = false
  } catch (err) {
    showConfirmModal.value = false // isian dan foto tetap, tinggal coba lagi
    if (err instanceof ApiError && err.status === 401) return // sesi habis, sudah dialihkan ke login
    let pesan = err instanceof ApiError ? err.message : 'Gagal mengirim presensi. Coba lagi.'
    if (err instanceof ApiError && err.data?.min) {
      pesan += ` (${formatHariTanggal(err.data.min)} sampai ${formatHariTanggal(err.data.max)})`
    }
    alert(pesan)
  } finally {
    isSaving.value = false
  }
}

// ===== HAPUS PRESENSI (per baris, lewat jendela konfirmasi) =====
const presensiAkanDihapus = ref(null)
const sedangHapusPresensi = ref(false)

const mintaHapusPresensi = (item) => {
  presensiAkanDihapus.value = item
}

const hapusPresensi = async () => {
  const item = presensiAkanDihapus.value
  if (!item || sedangHapusPresensi.value) return
  sedangHapusPresensi.value = true
  try {
    await presensiStore.hapusPresensi(item.id)
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return // sesi habis, sudah dialihkan ke login
    alert(pesanGalat(err, 'Gagal menghapus presensi. Coba lagi.'))
  } finally {
    sedangHapusPresensi.value = false
    presensiAkanDihapus.value = null
  }
}

// ===== RIWAYAT PRESENSI TENTOR INI =====
// Hanya presensi di bulan yang tampil, urut dari tanggal kecil ke besar; tanggal sama menurut waktu pengisian
const riwayat = computed(() =>
  siswaTerpilih.value
    ? presensiStore.riwayatSaya
        .filter((p) => p.tanggalKey.slice(0, 7) === bulanTerpilih.value)
        .sort((a, b) => (a.tanggalKey < b.tanggalKey ? -1 : a.tanggalKey > b.tanggalKey ? 1 : a.id - b.id))
    : [],
)

onMounted(async () => {
  try {
    await presensiStore.fetchSiswa()
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return // sesi habis, sudah dialihkan ke login
    alert(pesanGalat(err, 'Gagal memuat daftar siswa.'))
  }
})

// ===== DOWNLOAD TABEL SEBAGAI PNG =====
// Yang dicetak adalah salinan tabel khusus PNG (.ekspor-absen): lebar dan ukuran huruf tetap,
// jadi hasilnya sama di mobile, tablet, desktop, dan large desktop (tidak ikut lebar layar).
const tableRef = ref(null)
const eksporRef = ref(null)
const downloadPNG = async () => {
  if (riwayat.value.length === 0 || !siswaTerpilih.value || !eksporRef.value) return

  try {
    // html2canvas-pro dimuat saat dibutuhkan saja (dynamic import),
    // supaya tidak menambah beban awal saat halaman pertama dibuka.
    const { default: html2canvas } = await import('html2canvas-pro')

    // Tunggu logo dan font selesai dimuat supaya tidak kosong atau berganti huruf di gambar
    const logo = eksporRef.value.querySelector('.ekspor-logo')
    if (logo && !logo.complete) {
      await new Promise((selesai) => {
        logo.onload = selesai
        logo.onerror = selesai
      })
    }
    if (document.fonts?.ready) await document.fonts.ready

    const canvas = await html2canvas(eksporRef.value, {
      backgroundColor: '#ffffff',
      scale: 2,
      scrollX: 0,
      scrollY: 0,
      windowWidth: 1280,
      // Salinan yang dipotret tidak boleh bergantung pada stylesheet (kadang belum termuat di salinan,
      // terutama di HP): semua gaya yang sudah dihitung browser disalin langsung ke tiap elemen salinan.
      onclone: (doc) => {
        const salin = doc.querySelector('.ekspor-absen')
        const asli = eksporRef.value
        if (!salin || !asli) return
        const asliSemua = [asli, ...asli.querySelectorAll('*')]
        const salinSemua = [salin, ...salin.querySelectorAll('*')]
        asliSemua.forEach((el, i) => {
          const target = salinSemua[i]
          if (!target) return
          const gaya = window.getComputedStyle(el)
          for (let j = 0; j < gaya.length; j++) {
            const nama = gaya[j]
            target.style.setProperty(nama, gaya.getPropertyValue(nama))
          }
        })
        // Aslinya disembunyikan di luar layar; di salinan, geser ke pojok kiri atas
        salin.style.left = '0'
        salin.style.top = '0'
      },
    })
    const link = document.createElement('a')
    link.download = `absen-${siswaTerpilih.value.namaSiswa.toLowerCase().replace(/\s+/g, '-')}-${bulanTerpilih.value}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } catch {
    alert('Gagal membuat gambar. Pastikan koneksi internet stabil dan coba lagi.')
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  font-family: 'DM Sans', sans-serif;
  box-sizing: border-box;
}

.presensi-page {
  width: 100%;
  min-height: 100vh;
  background-color: #fdfaf3;
  background-image:
    radial-gradient(circle at 12% 18%, rgba(46, 135, 246, 0.14) 0%, transparent 42%),
    radial-gradient(circle at 88% 12%, rgba(243, 92, 43, 0.12) 0%, transparent 40%),
    radial-gradient(circle at 50% 92%, rgba(249, 236, 204, 0.5) 0%, transparent 58%);
}

/* ===== HEADER ===== */
.presensi-header {
  padding: 1.25rem 1rem 0.5rem;
  max-width: 640px;
  margin: 0 auto;
}
.back-link {
  display: inline-block;
  font-size: 0.8rem;
  font-weight: 600;
  color: #2e87f6;
  text-decoration: none;
  margin-bottom: 0.5rem;
}
.back-link:hover {
  text-decoration: underline;
}
.header-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.15rem;
}
.header-sub {
  font-size: 0.78rem;
  color: #6b7280;
  margin: 0;
}

/* ===== CONTENT ===== */
.presensi-content {
  max-width: 640px;
  margin: 0 auto;
  padding: 1rem 1rem 3rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* ===== FORM ===== */
.presensi-form {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(6px);
  border-radius: 20px;
  padding: 1.25rem;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.06);
}

.field-group {
  display: flex;
  flex-direction: column;
}
.field-label {
  font-size: 0.82rem;
  font-weight: 700;
  color: #374151;
  margin-bottom: 0.4rem;
}

/* Tanggal */
.date-row {
  display: flex;
  gap: 0.5rem;
}
.date-input {
  flex: 1;
}
.btn-today {
  padding: 0 0.9rem;
  border-radius: 10px;
  border: 1.5px solid #2e87f6;
  background: #fff;
  color: #2e87f6;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.2s,
    color 0.2s;
}
.btn-today:hover {
  background: #2e87f6;
  color: #fff;
}
.date-preview {
  font-size: 0.76rem;
  color: #6b7280;
  margin: 0.35rem 0 0;
}

.field-input {
  width: 100%;
  padding: 0.65rem 0.9rem;
  border-radius: 10px;
  border: 1.5px solid #e5e7eb;
  font-size: 0.88rem;
  outline: none;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
  font-family: inherit;
}
.field-input:focus {
  border-color: #2e87f6;
  box-shadow: 0 0 0 3px rgba(46, 135, 246, 0.12);
}

/* Materi */
.field-textarea {
  width: 100%;
  padding: 0.7rem 0.9rem;
  border-radius: 12px;
  border: 1.5px solid #e5e7eb;
  font-size: 0.86rem;
  outline: none;
  resize: vertical;
  min-height: 110px;
  font-family: inherit;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}
.field-textarea:focus {
  border-color: #2e87f6;
  box-shadow: 0 0 0 3px rgba(46, 135, 246, 0.12);
}
.field-textarea.is-error {
  border-color: #f35c2b;
}

.materi-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.35rem;
}
.word-counter {
  font-size: 0.72rem;
  color: #9ca3af;
  margin: 0;
  margin-left: auto;
}
.word-counter.over-limit {
  color: #f35c2b;
  font-weight: 700;
}

.field-alert {
  font-size: 0.74rem;
  color: #f35c2b;
  margin: 0;
}

.btn-submit {
  width: 100%;
  padding: 0.85rem;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #2e87f6 0%, #1d6fd4 100%);
  color: #fff;
  font-weight: 700;
  font-size: 0.92rem;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(46, 135, 246, 0.3);
  transition:
    transform 0.2s,
    box-shadow 0.2s,
    opacity 0.2s;
}
.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
}
.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

/* ===== RIWAYAT TABEL ===== */
.riwayat-section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.riwayat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.section-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}
.btn-download {
  padding: 0.5rem 0.9rem;
  border-radius: 10px;
  border: 1.5px solid #16a34a;
  background: #fff;
  color: #16a34a;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.2s,
    color 0.2s,
    opacity 0.2s;
}
.btn-download:hover:not(:disabled) {
  background: #16a34a;
  color: #fff;
}
.btn-download:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  border-color: #9ca3af;
  color: #9ca3af;
}
/* Navigasi bulan Riwayat Presensi. Mobile: nama bulan di baris atas, dua tombol di bawahnya. */
.bulan-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}
.bulan-label {
  grid-column: 1 / -1;
  order: -1;
  text-align: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: #1f2937;
}
.btn-bulan {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  padding: 0.5rem 0.7rem;
  border-radius: 10px;
  border: 1.5px solid #2e87f6;
  background: #fff;
  color: #2e87f6;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.2s,
    color 0.2s,
    opacity 0.2s;
}
.btn-bulan:hover:not(:disabled) {
  background: #2e87f6;
  color: #fff;
}
.btn-bulan:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  border-color: #9ca3af;
  color: #9ca3af;
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  padding: 0.25rem;
}

.riwayat-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 580px;
}
.riwayat-table th {
  background: #2e87f6;
  color: #fff;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.55rem 0.6rem;
  text-align: left;
}
.riwayat-table td {
  border-bottom: 1px solid #f0f0f0;
  padding: 0.55rem 0.6rem;
  font-size: 0.78rem;
  color: #374151;
  vertical-align: top;
}
.col-no {
  width: 40px;
  text-align: center;
  font-weight: 700;
  color: #2e87f6;
}
.col-kehadiran {
  width: 90px;
  text-align: center;
}
.col-materi {
  max-width: 260px;
  white-space: pre-wrap;
}
.check-yes {
  font-size: 1rem;
  display: inline-flex;
  align-items: center;
}
.empty-row {
  text-align: center;
  color: #9ca3af;
  font-size: 0.82rem;
  padding: 1.5rem 1rem;
}

/* ===== LES SISWA ===== */
.field-input.is-error {
  border-color: #f35c2b;
}
.siswa-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.siswa-list li {
  display: flex;
  gap: 0.5rem;
  align-items: stretch;
}
.siswa-item {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  text-align: left;
  padding: 0.6rem 0.75rem;
  border-radius: 12px;
  border: 1.5px solid #e5e7eb;
  background: #fff;
  cursor: pointer;
}
.siswa-item.is-selected {
  border-color: #2e87f6;
  background: #eef5ff;
}
.siswa-no {
  flex-shrink: 0;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  background: #f3f4f6;
  color: #374151;
  font-size: 0.76rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.siswa-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.siswa-info strong {
  font-size: 0.88rem;
  color: #1f2937;
}
.siswa-info small {
  font-size: 0.74rem;
  color: #6b7280;
}
.siswa-check {
  margin-left: auto;
  font-size: 0.74rem;
  font-weight: 700;
  color: #2e87f6;
  white-space: nowrap;
}
.siswa-hapus {
  padding: 0 0.75rem;
  border-radius: 12px;
  border: 1.5px solid #f3c4b6;
  background: #fff;
  color: #f35c2b;
  font-weight: 700;
  font-size: 0.76rem;
  cursor: pointer;
}
.siswa-hapus:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.col-aksi {
  width: 84px;
  text-align: center;
}
.baris-hapus {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.3rem 0.55rem;
  border-radius: 8px;
  border: 1.5px solid #f3c4b6;
  background: #fff;
  color: #f35c2b;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
.baris-hapus:hover:not(:disabled) {
  background: #f35c2b;
  color: #fff;
}
.baris-hapus:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.btn-hapus-ya {
  background: #f35c2b;
  color: #fff;
  box-shadow: 0 4px 12px rgba(243, 92, 43, 0.3);
}
.presensi-untuk {
  margin: 0;
  padding: 0.55rem 0.75rem;
  border-radius: 10px;
  background: #eef5ff;
  color: #1f2937;
  font-size: 0.82rem;
}
.presensi-kunci {
  margin: 0;
  padding: 0.55rem 0.75rem;
  border-radius: 10px;
  background: #fff4ed;
  color: #b8400f;
  font-size: 0.8rem;
}
.form-fieldset {
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}
.form-fieldset:disabled {
  opacity: 0.5;
}

/* ===== KOP ABSEN (tampil di layar dan ikut masuk PNG) ===== */
.kop-absen {
  padding: 0.75rem 0.75rem 0.5rem;
  background: #fff;
  min-width: 580px; /* sama dengan lebar minimal tabel, supaya judul di tengah tabel */
}
.kop-atas {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.6rem;
}
.kop-logo {
  width: 48px;
  height: 48px;
  object-fit: contain;
  flex-shrink: 0;
  justify-self: start;
}
.kop-spacer {
  width: 48px;
  flex-shrink: 0;
}
.kop-judul {
  white-space: nowrap;
  padding-left: 0.08em; /* mengimbangi jarak huruf di ujung kanan, supaya benar-benar di tengah */
  margin: 0;
  text-align: center;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #1f2937;
}
.kop-data {
  display: grid;
  grid-template-columns: max-content 1fr;
  column-gap: 0.5rem;
  row-gap: 0.2rem;
  font-size: 0.82rem;
  color: #1f2937;
}
.kop-label {
  font-weight: 600;
}
.kop-isi {
  overflow-wrap: anywhere;
}

/* ===== SALINAN TABEL UNTUK PNG =====
   Ukuran tetap dalam px: sengaja tidak memakai rem atau breakpoint, supaya PNG sama di semua layar. */
.ekspor-absen {
  position: fixed;
  left: -10000px;
  top: 0;
  width: 800px;
  padding: 8px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  color: #1f2937;
  pointer-events: none;
}
.ekspor-atas {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 8px 12px 0;
}
.ekspor-logo {
  width: 56px;
  height: 56px;
  object-fit: contain;
  justify-self: start;
}
.ekspor-spacer {
  width: 56px;
}
.ekspor-judul {
  margin: 0;
  padding-left: 0.08em;
  text-align: center;
  white-space: nowrap;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #1f2937;
}
.ekspor-data {
  display: grid;
  grid-template-columns: max-content 1fr;
  column-gap: 10px;
  row-gap: 6px;
  padding: 16px 12px;
  font-size: 16px;
  line-height: 1.4;
}
.ekspor-label {
  font-weight: 600;
}
.ekspor-isi {
  overflow-wrap: anywhere;
}
.ekspor-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}
.ekspor-table th {
  background: #2e87f6;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
  padding: 10px 12px;
  text-align: left;
}
.ekspor-table td {
  border-bottom: 1px solid #f0f0f0;
  color: #374151;
  font-size: 15px;
  line-height: 1.45;
  padding: 12px;
  vertical-align: top;
}
.ekspor-table .e-no {
  width: 52px;
  text-align: center;
  font-weight: 700;
}
.ekspor-table td.e-no {
  color: #2e87f6;
}
.ekspor-table .e-tgl {
  width: 200px;
}
.ekspor-table .e-hadir {
  width: 120px;
  text-align: center;
}
.ekspor-table .e-materi {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* ===== MODAL ===== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(3px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.modal-box {
  background: #fff;
  border-radius: 18px;
  padding: 1.75rem 1.5rem;
  width: 100%;
  max-width: 320px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
}
.modal-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.4rem;
}
.modal-sub {
  font-size: 0.8rem;
  color: #6b7280;
  margin: 0 0 1.25rem;
  line-height: 1.5;
}
.modal-btn-row {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.25rem;
}
.modal-btn {
  flex: 1;
  padding: 0.65rem;
  border-radius: 10px;
  border: none;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s;
}
.modal-btn:hover {
  transform: translateY(-1px);
}
.btn-belum {
  background: #f3f4f6;
  color: #374151;
}
.btn-sudah {
  background: #2e87f6;
  color: #fff;
  box-shadow: 0 4px 12px rgba(46, 135, 246, 0.3);
}

.ikon-inline {
  display: inline-block;
  vertical-align: -0.18em;
  margin-right: 0.2rem;
}

/* =====================================================
   BREAKPOINTS
   @media 641px  : tablet
   @media 768px  : desktop
   @media 1024px : large desktop
   ===================================================== */

@media (min-width: 641px) {
  .presensi-header {
    padding: 1.5rem 1.25rem 0.6rem;
  }
  .header-title {
    font-size: 1.25rem;
  }
  .presensi-content {
    padding: 1.1rem 1.25rem 3.5rem;
    gap: 1.75rem;
  }
  .presensi-form {
    padding: 1.5rem;
    border-radius: 22px;
  }
  .field-input,
  .field-textarea {
    font-size: 0.9rem;
  }
  .btn-submit {
    font-size: 0.95rem;
    padding: 0.9rem;
  }
  /* Tablet: satu baris, di tengah */
  .bulan-nav {
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    width: 100%;
    max-width: 480px;
    margin: 0 auto;
  }
  .bulan-label {
    grid-column: auto;
    order: 0;
    font-size: 0.95rem;
  }
  .btn-bulan:first-child {
    justify-self: start;
  }
  .btn-bulan:last-child {
    justify-self: end;
  }
  .riwayat-table th,
  .riwayat-table td {
    font-size: 0.8rem;
    padding: 0.65rem 0.75rem;
  }
}

@media (min-width: 768px) {
  .presensi-header,
  .presensi-content {
    max-width: 720px;
  }
  .header-title {
    font-size: 1.35rem;
  }
  .bulan-nav {
    max-width: 560px;
  }
  .btn-bulan {
    font-size: 0.82rem;
    padding: 0.5rem 1rem;
  }
  .presensi-form {
    padding: 1.75rem 2rem;
  }
}

@media (min-width: 1024px) {
  .presensi-header,
  .presensi-content {
    max-width: 780px;
  }
  .presensi-form {
    padding: 2rem 2.25rem;
  }
  .bulan-nav {
    max-width: 640px;
  }
}
</style>