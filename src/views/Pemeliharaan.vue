<script setup>
import { useRouter } from 'vue-router'
import { Settings, Wrench, ArrowLeft } from 'lucide-vue-next'

// nama = nama halaman yang sedang dipelihara (opsional, mis. "Presensi")
defineProps({ nama: { type: String, default: '' } })

const router = useRouter()
const kembali = () => {
  // Ada riwayat sebelumnya = mundur satu halaman; kalau tidak ada, ke beranda
  if (window.history.state && window.history.state.back) router.back()
  else router.push('/')
}
</script>

<template>
  <main class="pemeliharaan-page">
    <div class="pemeliharaan-kartu">
      <div class="animasi" aria-hidden="true">
        <Settings class="gear gear-besar" :size="96" :stroke-width="1.6" />
        <Settings class="gear gear-kecil" :size="52" :stroke-width="1.8" />
        <Wrench class="kunci" :size="44" :stroke-width="2" />
      </div>

      <h1 class="judul">Sedang Perbaikan Sistem</h1>
      <p class="deskripsi">
        <template v-if="nama">Halaman {{ nama }}</template>
        <template v-else>Halaman ini</template>
        sedang kami rapikan agar lebih nyaman dipakai. Mohon coba lagi beberapa saat lagi ya.
      </p>

      <div class="bar" aria-hidden="true"><span class="bar-isi"></span></div>

      <button type="button" class="btn-kembali" @click="kembali">
        <ArrowLeft :size="16" /> Kembali
      </button>
    </div>
  </main>
</template>

<style scoped>
.pemeliharaan-page {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  background: linear-gradient(160deg, #eef5ff 0%, #ffffff 60%);
}
.pemeliharaan-kartu {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  padding: 1.75rem 1.25rem;
  text-align: center;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  box-shadow: 0 8px 28px rgba(46, 135, 246, 0.12);
}

/* ===== ANIMASI: dua roda gigi berputar berlawanan + kunci inggris bergoyang ===== */
.animasi {
  position: relative;
  width: 8.5rem;
  height: 7rem;
}
.gear {
  position: absolute;
  color: #2e87f6;
}
.gear-besar {
  top: 0;
  left: 0;
  animation: putar 8s linear infinite;
}
.gear-kecil {
  right: 0;
  bottom: 0;
  color: #f35c2b;
  animation: putar 5s linear infinite reverse;
}
.kunci {
  position: absolute;
  left: 50%;
  bottom: 0;
  margin-left: -1.4rem;
  color: #1f2937;
  transform-origin: 80% 80%;
  animation: goyang 1.6s ease-in-out infinite;
}
@keyframes putar {
  to {
    transform: rotate(360deg);
  }
}
@keyframes goyang {
  0%,
  100% {
    transform: rotate(-14deg);
  }
  50% {
    transform: rotate(14deg);
  }
}

.judul {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  color: #1f2937;
}
.deskripsi {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.55;
  color: #6b7280;
}

/* Bar bergaris yang bergerak */
.bar {
  width: 100%;
  height: 0.55rem;
  border-radius: 9999px;
  background: #e5e7eb;
  overflow: hidden;
}
.bar-isi {
  display: block;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
    -45deg,
    #2e87f6 0,
    #2e87f6 10px,
    #6aaeff 10px,
    #6aaeff 20px
  );
  background-size: 28px 28px;
  animation: geser 0.8s linear infinite;
}
@keyframes geser {
  to {
    background-position: 28px 0;
  }
}

.btn-kembali {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.25rem;
  padding: 0.55rem 1.2rem;
  border-radius: 9999px;
  border: 1.5px solid #2e87f6;
  background: #fff;
  color: #2e87f6;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;
}
.btn-kembali:hover {
  background: #2e87f6;
  color: #fff;
}

/* Hormati pengguna yang mematikan animasi di perangkatnya */
@media (prefers-reduced-motion: reduce) {
  .gear-besar,
  .gear-kecil,
  .kunci,
  .bar-isi {
    animation: none;
  }
}

/* Tablet */
@media (min-width: 641px) {
  .pemeliharaan-kartu {
    max-width: 480px;
    padding: 2.25rem 2rem;
    gap: 1.1rem;
  }
  .judul {
    font-size: 1.4rem;
  }
  .deskripsi {
    font-size: 0.92rem;
  }
}

/* Desktop */
@media (min-width: 768px) {
  .pemeliharaan-kartu {
    max-width: 520px;
  }
  .animasi {
    width: 10rem;
    height: 8.25rem;
  }
  .judul {
    font-size: 1.55rem;
  }
}

/* Large desktop */
@media (min-width: 1024px) {
  .pemeliharaan-kartu {
    max-width: 560px;
    padding: 2.75rem 2.5rem;
  }
}
</style>