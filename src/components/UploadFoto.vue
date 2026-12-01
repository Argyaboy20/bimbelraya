<!-- UploadFoto.vue -->
<template>
  <div class="upload-foto-wrap">
    <label class="upload-label">{{ label }}</label>
    <p v-if="description" class="upload-desc">{{ description }}</p>

    <div class="camera-box">
      <!-- ===== STATE: SUDAH ADA FOTO (preview hasil) ===== -->
      <img v-if="modelValue" :src="modelValue" alt="Hasil foto" class="preview-img" />

      <!-- ===== STATE: KAMERA LIVE ===== -->
      <template v-else>
        <!-- Kamera belum dinyalakan: tidak ada izin, video, atau deteksi sampai tombol ditekan -->
        <div v-if="!kameraAktif" class="camera-off">
          <Camera size="2rem" class="ikon-inline" />
          <p class="camera-off-teks">Kamera belum aktif</p>
          <button type="button" class="btn-aktifkan" @click="aktifkanKamera">
            <Camera size="1.15em" class="ikon-inline" /> Aktifkan Kamera
          </button>
          <p v-if="cameraError" class="camera-off-error">
            <CircleX size="1.15em" class="ikon-inline" /> {{ cameraError }}
          </p>
        </div>

        <template v-else>
          <video ref="videoEl" class="video-live" autoplay playsinline muted></video>

          <!-- Overlay status deteksi wajah -->
          <div class="face-status" :class="faceStatusClass">
            <span v-if="!cameraReady"><Camera size="1.15em" class="ikon-inline" /> Meminta akses kamera...</span>
            <span v-else-if="loadingModel"><ScanFace size="1.15em" class="ikon-inline" /> Memuat deteksi wajah...</span>
            <span v-else-if="!detectionAvailable">
              <TriangleAlert size="1.15em" class="ikon-inline" /> Deteksi wajah tidak tersedia, foto tetap bisa diambil manual
            </span>
            <span v-else-if="faceCount < minFaces">
              <User size="1.15em" class="ikon-inline" /> Terdeteksi {{ faceCount }} wajah — minimal {{ minFaces }} orang diperlukan
            </span>
            <span v-else> <CircleCheck size="1.15em" class="ikon-inline" /> Terdeteksi {{ faceCount }} wajah — siap diambil </span>
          </div>
        </template>
      </template>

      <canvas ref="canvasEl" class="hidden-canvas"></canvas>
    </div>

    <!-- ===== TOMBOL AKSI ===== -->
    <button
      v-if="!modelValue"
      type="button"
      class="btn-shutter"
      :disabled="!canCapture"
      @click="ambilFoto"
    >
      <Camera size="1.15em" class="ikon-inline" /> Ambil Foto
    </button>
    <button v-else type="button" class="btn-retake" @click="ambilUlang"><RefreshCw size="1.15em" class="ikon-inline" /> Ambil Ulang Foto</button>
    
    <!-- ===== PILIH DARI GALERI ===== -->
    <template v-if="!modelValue">
      <button type="button" class="btn-galeri" :disabled="memeriksaGaleri" @click="pilihDariGaleri">
        <Images size="1.15em" class="ikon-inline" />
        {{ memeriksaGaleri ? 'Memeriksa foto...' : 'Pilih dari Galeri' }}
      </button>
      <input ref="inputGaleri" type="file" accept="image/*" class="input-galeri" @change="saatFotoGaleri" />
      <p v-if="galeriError" class="galeri-error" role="alert">
        <CircleX size="1.15em" class="ikon-inline" /> {{ galeriError }}
      </p>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onUnmounted } from 'vue'
import { Camera, ScanFace, TriangleAlert, User, CircleCheck, CircleX, RefreshCw, Images } from 'lucide-vue-next'

const props = defineProps({
  label: { type: String, default: 'Upload Foto' },
  description: { type: String, default: '' },
  modelValue: { type: String, default: '' },
  // Minimal jumlah wajah yang harus terdeteksi sebelum tombol capture aktif.
  // Set 1 (default) kalau tidak butuh syarat jumlah orang.
  minFaces: { type: Number, default: 1 },
  cameraFacing: { type: String, default: 'user' },
})

const emit = defineEmits(['update:modelValue'])

const videoEl = ref(null)
const canvasEl = ref(null)
let mediaStream = null

const cameraReady = ref(false)
const kameraAktif = ref(false) // kamera hanya menyala setelah tombol Aktifkan Kamera ditekan
const cameraError = ref('')

// ===== FACE DETECTION STATE =====
const loadingModel = ref(false) // menjadi true hanya selama model dimuat (setelah kamera dinyalakan atau foto galeri dipilih)
const detectionAvailable = ref(false)
const faceCount = ref(0)
let detectInterval = null
let faceapi = null

// ===== DETEKSI WAJAH BERTAHAP =====
// Tahap 1: gambar apa adanya. Tahap 2 (hanya bila wajah masih kurang): salinan yang dicerahkan dan
// dikontraskan otomatis, dengan ambang lebih longgar. Cocok untuk foto redup atau membelakangi cahaya.
let pantauAktif = false
let kanvasCerah = null // satu kanvas dipakai ulang (bukan dibuat baru tiap putaran) lalu dibuang saat kamera mati

// Salinan gambar dengan kecerahan dan kontras diperbaiki (dibuat baru tiap panggilan)
const perbaikiCahaya = (sumber) => {
  const asliW = sumber.videoWidth || sumber.width
  const asliH = sumber.videoHeight || sumber.height
  const skala = Math.min(1, 640 / asliW)
  const w = Math.max(1, Math.round(asliW * skala))
  const h = Math.max(1, Math.round(asliH * skala))
  if (!kanvasCerah) kanvasCerah = document.createElement('canvas')
  const kanvas = kanvasCerah
  kanvas.width = w
  kanvas.height = h
  const ctx = kanvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(sumber, 0, 0, w, h)
  const gambar = ctx.getImageData(0, 0, w, h)
  const d = gambar.data

  // Sebaran kecerahan
  const hist = new Uint32Array(256)
  let jumlah = 0
  for (let i = 0; i < d.length; i += 4) {
    const v = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) | 0
    hist[v]++
    jumlah += v
  }
  const total = w * h
  const rata = jumlah / total / 255

  // Regangkan kontras (abaikan 2% paling gelap dan paling terang)
  let acc = 0
  let bawah = 0
  let atas = 255
  for (let v = 0; v < 256; v++) {
    acc += hist[v]
    if (acc >= total * 0.02) {
      bawah = v
      break
    }
  }
  acc = 0
  for (let v = 255; v >= 0; v--) {
    acc += hist[v]
    if (acc >= total * 0.02) {
      atas = v
      break
    }
  }
  const rentang = Math.max(40, atas - bawah)

  // Terangkan bila gambar gelap (gamma < 1 mencerahkan)
  const gamma = rata < 0.5 ? Math.min(1, Math.max(0.35, Math.log(0.5) / Math.log(Math.max(rata, 0.05)))) : 1

  const tabel = new Uint8Array(256)
  for (let v = 0; v < 256; v++) {
    const x = Math.min(1, Math.max(0, (v - bawah) / rentang))
    tabel[v] = Math.round(255 * Math.pow(x, gamma))
  }
  for (let i = 0; i < d.length; i += 4) {
    d[i] = tabel[d[i]]
    d[i + 1] = tabel[d[i + 1]]
    d[i + 2] = tabel[d[i + 2]]
  }
  ctx.putImageData(gambar, 0, 0)
  return kanvas
}

// Jumlah wajah terdeteksi pada video atau canvas
const hitungWajah = async (sumber) => {
  const tahap1 = await faceapi.detectAllFaces(
    sumber,
    new faceapi.TinyFaceDetectorOptions({ inputSize: 512, scoreThreshold: 0.4 }),
  )
  if (tahap1.length >= props.minFaces) return tahap1.length

  const diperbaiki = perbaikiCahaya(sumber)
  const tahap2 = await faceapi.detectAllFaces(
    diperbaiki,
    new faceapi.TinyFaceDetectorOptions({ inputSize: 608, scoreThreshold: 0.3 }),
  )
  return Math.max(tahap1.length, tahap2.length)
}

// Pantau jumlah wajah di kamera: satu putaran selesai dulu, baru 0,5 detik kemudian putaran berikutnya
const mulaiPantau = () => {
  if (pantauAktif) return
  pantauAktif = true
  const putaran = async () => {
    if (!pantauAktif) return
    const video = videoEl.value
    if (video && !props.modelValue && !document.hidden && video.readyState >= 2 && video.videoWidth > 0) {
      try {
        faceCount.value = await hitungWajah(video)
      } catch {
        // satu putaran gagal: abaikan, coba lagi di putaran berikutnya
      }
    }
    if (pantauAktif) detectInterval = setTimeout(putaran, 700)
  }
  putaran()
}

const faceStatusClass = computed(() => {
  if (!cameraReady.value || loadingModel.value) return 'status-info'
  if (!detectionAvailable.value) return 'status-warning'
  return faceCount.value >= props.minFaces ? 'status-ok' : 'status-warning'
})

// Tombol capture aktif kalau: kamera siap, DAN (deteksi tidak tersedia [fallback manual]
// ATAU jumlah wajah sudah cukup)
const canCapture = computed(() => {
  if (!cameraReady.value) return false
  if (!detectionAvailable.value) return true // fallback: izinkan capture manual
  return faceCount.value >= props.minFaces
})

// ===== BUKA KAMERA =====
// Resolusi dan frame rate dibatasi: cukup untuk bukti kehadiran dan deteksi wajah, jauh lebih hemat RAM.
const startCamera = async () => {
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: props.cameraFacing,
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 15, max: 24 },
      },
    })
    if (videoEl.value) {
      videoEl.value.srcObject = mediaStream
      cameraReady.value = true
    }
  } catch {
    cameraError.value = 'Akses kamera ditolak atau tidak tersedia di perangkat ini.'
    cameraReady.value = false
  }
}

const stopCamera = () => {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop())
    mediaStream = null
  }
  if (videoEl.value) videoEl.value.srcObject = null
  pantauAktif = false
  if (detectInterval) {
    clearTimeout(detectInterval)
    detectInterval = null
  }
  if (kanvasCerah) {
    kanvasCerah.width = 0
    kanvasCerah.height = 0
    kanvasCerah = null
  }
  kameraAktif.value = false
  cameraReady.value = false
}

// ============================================
// MODEL DETEKSI WAJAH (face-api, dimuat sekali dan hanya saat dibutuhkan:
// kamera dinyalakan atau foto galeri dipilih)
// Best-effort: kalau gagal dimuat, foto kamera tetap bisa diambil manual tanpa validasi jumlah wajah.
// ============================================
let janjiDeteksi = null
const pastikanDeteksi = () => {
  if (!janjiDeteksi) {
    loadingModel.value = true
    janjiDeteksi = (async () => {
      try {
        faceapi = await import('@vladmandic/face-api')
        await faceapi.nets.tinyFaceDetector.loadFromUri('/models')
        detectionAvailable.value = true
      } catch {
        detectionAvailable.value = false
      } finally {
        loadingModel.value = false
      }
    })()
  }
  return janjiDeteksi
}

// Tombol Aktifkan Kamera
const aktifkanKamera = async () => {
  cameraError.value = ''
  kameraAktif.value = true
  await nextTick() // tunggu elemen video dibuat
  await startCamera()
  if (!cameraReady.value) {
    kameraAktif.value = false // gagal: kembali ke tombol Aktifkan Kamera, pesan galat tetap tampil
    return
  }
  await pastikanDeteksi()
  if (detectionAvailable.value && kameraAktif.value) mulaiPantau()
}

// ===== AMBIL FOTO (capture frame video ke canvas) =====
const ambilFoto = () => {
  const video = videoEl.value
  const canvas = canvasEl.value
  if (!video || !canvas) return

  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

  const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
  emit('update:modelValue', dataUrl)

  stopCamera()
}

const ambilUlang = () => {
  emit('update:modelValue', '')
  faceCount.value = 0
  aktifkanKamera() // ambil ulang = pengguna jelas ingin kamera, jadi langsung dinyalakan
}

// ===== PILIH FOTO DARI GALERI (wajib lolos deteksi wajah yang sama dengan kamera) =====
const inputGaleri = ref(null)
const galeriError = ref('')
const memeriksaGaleri = ref(false)

const pilihDariGaleri = () => {
  galeriError.value = ''
  inputGaleri.value?.click()
}

// Muat file menjadi elemen gambar (orientasi foto HP sudah diterapkan browser)
const muatGambar = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('gagal dibaca'))
    }
    img.src = url
  })

const saatFotoGaleri = async (e) => {
  const file = e.target.files?.[0]
  e.target.value = '' // supaya foto yang sama bisa dipilih ulang
  if (!file) return
  galeriError.value = ''

  if (!file.type.startsWith('image/')) {
    galeriError.value = 'File harus berupa foto.'
    return
  }
  memeriksaGaleri.value = true // tombol menampilkan "Memeriksa foto..." selama model dimuat dan foto diperiksa
  await pastikanDeteksi()
  if (!detectionAvailable.value) {
    memeriksaGaleri.value = false
    galeriError.value = 'Deteksi wajah tidak tersedia, foto dari galeri belum bisa dipakai. Gunakan kamera.'
    return
  }

  memeriksaGaleri.value = true
  try {
    const img = await muatGambar(file)
    const skala = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = canvasEl.value
    canvas.width = Math.round(img.naturalWidth * skala)
    canvas.height = Math.round(img.naturalHeight * skala)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)

    const jumlahWajah = await hitungWajah(canvas)
    if (jumlahWajah < props.minFaces) {
      galeriError.value = `Terdeteksi ${jumlahWajah} wajah, minimal ${props.minFaces} orang diperlukan. Pilih foto lain.`
      return
    }
    emit('update:modelValue', canvas.toDataURL('image/jpeg', 0.9))
    stopCamera()
  } catch {
    galeriError.value = 'Foto tidak bisa dibaca. Coba foto lain.'
  } finally {
    memeriksaGaleri.value = false
  }
}

onUnmounted(() => {
  stopCamera()
  try {
    faceapi?.nets?.tinyFaceDetector?.dispose() // lepaskan model dari memori
  } catch {
    // abaikan
  }
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  font-family: 'DM Sans', sans-serif;
  box-sizing: border-box;
}

.upload-foto-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.upload-label {
  font-size: 0.82rem;
  font-weight: 700;
  color: #374151;
}
.upload-desc {
  font-size: 0.72rem;
  color: #6b7280;
  margin: -0.3rem 0 0;
  line-height: 1.4;
}

/* ===== KOTAK KAMERA ===== */
.camera-box {
  position: relative;
  width: 100%;
  height: 260px;
  border-radius: 16px;
  overflow: hidden;
  background: #000;
  border: 2px solid #2e87f6;
}

.video-live,
.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
/* Efek cermin supaya selfie terasa natural */
.video-live {
  transform: scaleX(-1);
}

/* ===== KAMERA BELUM AKTIF ===== */
.camera-off {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  padding: 1rem;
  text-align: center;
  background: linear-gradient(160deg, #0f172a, #1e3a5f);
  color: #cbd5e1;
}
.camera-off-teks {
  margin: 0;
  font-size: 0.78rem;
  line-height: 1.4;
}
.btn-aktifkan {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 1.15rem;
  border-radius: 9999px;
  border: none;
  background: #2e87f6;
  color: #fff;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(46, 135, 246, 0.4);
  transition: background 0.2s;
}
.btn-aktifkan:hover {
  background: #1f6fd4;
}
.camera-off-error {
  margin: 0;
  font-size: 0.72rem;
  line-height: 1.4;
  color: #fecaca;
}

/* ===== OVERLAY STATUS DETEKSI ===== */
.face-status {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 0.6rem 0.75rem;
  font-size: 0.74rem;
  font-weight: 600;
  text-align: center;
  color: #fff;
  backdrop-filter: blur(4px);
}
.status-info {
  background: rgba(46, 135, 246, 0.75);
}
.status-warning {
  background: rgba(243, 92, 43, 0.8);
}
.status-ok {
  background: rgba(22, 163, 74, 0.82);
}

.camera-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 0.6rem 0.75rem;
  font-size: 0.74rem;
  font-weight: 600;
  text-align: center;
  color: #fff;
  background: rgba(185, 28, 28, 0.85);
}

/* ===== TOMBOL ===== */
.btn-shutter {
  width: 100%;
  padding: 0.75rem;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #2e87f6, #1d6fd4);
  color: #fff;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(46, 135, 246, 0.3);
  transition:
    transform 0.2s,
    opacity 0.2s;
}
.btn-shutter:hover:not(:disabled) {
  transform: translateY(-2px);
}
.btn-shutter:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-retake {
  align-self: flex-start;
  padding: 0.5rem 1rem;
  border-radius: 10px;
  border: 1.5px solid #2e87f6;
  background: #fff;
  color: #2e87f6;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;
}
.btn-retake:hover {
  background: #2e87f6;
  color: #fff;
}
.btn-galeri {
  width: 100%;
  padding: 0.7rem;
  border-radius: 12px;
  border: 1.5px solid #2e87f6;
  background: #fff;
  color: #2e87f6;
  font-weight: 700;
  font-size: 0.86rem;
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;
}
.btn-galeri:hover:not(:disabled) {
  background: #2e87f6;
  color: #fff;
}
.btn-galeri:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.input-galeri {
  display: none;
}
.galeri-error {
  margin: 0;
  padding: 0.5rem 0.75rem;
  border-radius: 10px;
  font-size: 0.74rem;
  font-weight: 600;
  line-height: 1.4;
  color: #b91c1c;
  background: #fdecec;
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
  .camera-box {
    height: 300px;
  }
  .face-status,
  .camera-error {
    font-size: 0.78rem;
  }
  .btn-shutter {
    font-size: 0.9rem;
    padding: 0.8rem;
  }
  .btn-galeri {
    font-size: 0.88rem;
    padding: 0.75rem;
  }
  .galeri-error {
    font-size: 0.78rem;
  }
}

@media (min-width: 768px) {
  .camera-box {
    height: 320px;
  }
}

@media (min-width: 1024px) {
  .camera-box {
    height: 340px;
    border-radius: 18px;
  }
}
</style>
