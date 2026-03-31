<template>
  <div class="app-shell">
    <Transition name="banner-slide">
      <div
        v-if="iotStatus !== 'ok'"
        class="iot-banner"
        :class="`banner-${iotStatus}`"
        role="status"
        aria-live="polite"
      >
        <span class="banner-icon">{{ bannerData.icon }}</span>
        <div class="banner-content">
          <span class="banner-title">{{ bannerData.title }}</span>
          <span class="banner-msg">{{ bannerData.msg }}</span>
        </div>
        <span v-if="lastUpdated && iotStatus === 'stale'" class="banner-time">
          Terakhir: {{ timeSinceLastUpdate }}
        </span>
      </div>
    </Transition>

    <header class="app-header">
      <div class="header-logo">
        <span class="logo-icon">🌿</span>
        <span class="logo-text">Hydro-Sprout</span>
        <span
          class="pill-badge"
          :style="{ background: connectionBadgeBg, marginLeft: '12px' }"
        >
          <span class="live-dot" :style="{ background: connectionDotColor }"></span>
          {{ connectionBadgeLabel }}
        </span>
      </div>
      <div class="header-meta">
        <span class="header-date">{{ currentDate }}</span>
        <span v-if="lastUpdated" class="header-last-update">
          ⏱ Update: {{ timeSinceLastUpdate }}
        </span>
        <span v-else class="header-last-update" style="opacity:0.4">
          ⏱ Belum ada data
        </span>
      </div>
    </header>

    <main class="dashboard-grid">
      <aside class="panel-left">
        <p class="section-label">Face Scan</p>
        <FaceScanner @ml-alert="handleMlAlert" />
      </aside>

      <section class="panel-center">
        <div class="climate-row">
          <p class="section-label">Room Climate</p>
          <SensorClimate />
        </div>
        <div class="mascot-wrapper">
          <MascotHydration />
        </div>
      </section>

      <aside class="panel-right">
        <p class="section-label">Water Level</p>
        <WaterLevel />
      </aside>
    </main>

    <NotificationAlert ref="notifRef" />
  </div>
</template>

<script setup lang="ts">
const {
  isConnected,
  hasData,
  isStale,
  lastUpdated,
  connectionError,
} = useSensorData()

const notifRef = ref<{ showAlert: (type: 'ml' | 'timeout') => void } | null>(null)
let staleAlertShown = false

watch(isStale, (val) => {
  if (val && !staleAlertShown) {
    staleAlertShown = true
    notifRef.value?.showAlert('timeout')
  } else if (!val) {
    staleAlertShown = false
  }
})

function handleMlAlert() {
  notifRef.value?.showAlert('ml')
}

const currentDate = computed(() =>
  new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
)

const timeSinceLastUpdate = computed(() => {
  if (!lastUpdated.value) return ''
  const secs = Math.floor((Date.now() - lastUpdated.value.getTime()) / 1000)
  if (secs < 60) return `${secs}dtk lalu`
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}mnt lalu`
  return `${Math.floor(mins / 60)}j lalu`
})

type IotStatus = 'ok' | 'error' | 'connecting' | 'waiting' | 'stale'

const iotStatus = computed<IotStatus>(() => {
  if (connectionError.value) return 'error'
  if (!isConnected.value && !hasData.value) return 'connecting'
  if (isConnected.value && !hasData.value) return 'waiting'
  if (isStale.value) return 'stale'
  return 'ok'
})

const bannerData = computed(() => {
  const map: Record<IotStatus, { icon: string; title: string; msg: string }> = {
    ok: { icon: '', title: '', msg: '' },
    error: {
      icon: '🔴',
      title: 'Sistem Offline',
      msg: 'Koneksi ke server IoT terputus. Sistem gagal menyinkronkan data.',
    },
    connecting: {
      icon: '⏳',
      title: 'Menghubungkan',
      msg: 'Membangun koneksi ke server...',
    },
    waiting: {
      icon: '⚡',
      title: 'Menunggu Data',
      msg: 'Terhubung ke server. Menunggu transmisi data...',
    },
    stale: {
      icon: '⚠️',
      title: 'Sensor Offline',
      msg: 'Tidak ada data baru. Periksa status perangkat keras.',
    },
  }
  return map[iotStatus.value]
})

const connectionBadgeLabel = computed(() => {
  if (iotStatus.value === 'ok') return 'LIVE'
  if (iotStatus.value === 'connecting') return 'CONN'
  if (iotStatus.value === 'waiting') return 'WAIT'
  if (iotStatus.value === 'stale') return 'OFFLINE'
  return 'ERR'
})

const connectionBadgeBg = computed(() => {
  if (iotStatus.value === 'ok') return '#A8DEDA'
  if (iotStatus.value === 'stale') return '#F0D090'
  return '#FFCCCC'
})

const connectionDotColor = computed(() => {
  if (iotStatus.value === 'ok') return 'var(--leaf)'
  if (iotStatus.value === 'connecting' || iotStatus.value === 'waiting')
    return 'var(--amber)'
  return 'var(--rose)'
})
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.iot-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 24px;
  border-bottom: 2px solid var(--ink);
  font-size: 0.8rem;
  font-weight: 600;
  position: sticky;
  top: 0;
  z-index: 200;
  transition: background 0.3s;
}

.banner-connecting { background: #EEF6F8; }
.banner-waiting    { background: #EEF6F8; }
.banner-stale      { background: #FFF8E0; }
.banner-error      { background: #FFE0E0; }

.banner-icon  { font-size: 1.1rem; flex-shrink: 0; }
.banner-content { display: flex; flex-direction: column; gap: 1px; flex: 1; }
.banner-title {
  font-size: 0.65rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.7;
}
.banner-msg  { font-size: 0.78rem; font-weight: 600; }
.banner-time {
  font-size: 0.65rem;
  font-weight: 700;
  background: rgba(44,44,44,0.08);
  border: 1.5px solid var(--ink);
  border-radius: 4px;
  padding: 2px 8px;
  white-space: nowrap;
  opacity: 0.7;
}

.banner-slide-enter-active { animation: bannerDown 0.35s cubic-bezier(0.34,1.56,0.64,1); }
.banner-slide-leave-active { animation: bannerDown 0.2s ease reverse; }
@keyframes bannerDown {
  from { transform: translateY(-100%); opacity: 0; }
  to   { transform: translateY(0);     opacity: 1; }
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 28px;
  border-bottom: 2.5px solid var(--ink);
  background: var(--cream);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  font-size: 1.6rem;
  animation: float 4s ease-in-out infinite;
  display: inline-block;
}

.logo-text {
  font-family: 'Outfit', sans-serif;
  font-size: 1.35rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  color: var(--ink);
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-date {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink);
  opacity: 0.55;
}

.header-last-update {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--ink);
  opacity: 0.5;
}

.panel-left,
.panel-right {
  display: flex;
  flex-direction: column;
}

.panel-center {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.mascot-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
