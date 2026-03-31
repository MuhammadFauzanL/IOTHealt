<template>
  <div class="mascot-card retro-card" :class="{ wilted: isWilted }">
    <div class="status-badge">
      <span class="live-dot" :class="{ 'dot-red': isWilted, 'dot-amber': !hasData }"></span>
      <span class="status-text">{{ statusLabel }}</span>
    </div>

    <div class="mascot-stage">
      <img
        :src="mascotImage"
        :alt="isWilted ? 'Wilted plant mascot' : 'Happy hydrated plant mascot'"
        class="mascot-img"
        :class="{ 'animate-float': !isWilted && hasData, 'animate-wiggle': isWilted }"
      />

      <div v-if="!isWilted && hasData" class="sparkles">
        <span class="sparkle s1">💧</span>
        <span class="sparkle s2">✨</span>
        <span class="sparkle s3">💧</span>
      </div>

      <div v-else-if="isWilted" class="stress-icons">
        <span class="stress-icon">💀</span>
        <span class="stress-icon">⚠️</span>
      </div>

      <div v-if="!hasData" class="no-data-overlay">
        <span class="no-data-icon">🌱</span>
        <p class="no-data-label">Menunggu<br>data IoT...</p>
      </div>
    </div>

    <div class="mascot-info">
      <h2 class="mascot-name">IOTHealt</h2>
      <p class="mascot-subtitle">
        <template v-if="!hasData">Sensor belum mengirim data</template>
        <template v-else-if="isWilted">Tanaman butuh air!</template>
        <template v-else>Terhidrasi dengan baik!</template>
      </p>

      <div class="hydration-bar-wrap">
        <div class="hydration-bar-track" :class="{ 'bar-inactive': !hasData }">
          <div
            class="hydration-bar-fill"
            :style="{ width: (hasData ? hydrationPct : 0) + '%' }"
            :class="{
              'bar-danger': hasData && hydrationPct < 30,
              'bar-warning': hasData && hydrationPct < 60 && hydrationPct >= 30,
            }"
          ></div>
        </div>
        <span class="hydration-pct-label">{{ hasData ? hydrationPct + '%' : '--' }}</span>
      </div>

      <div class="xp-row" v-if="hasData">
        <span class="xp-badge">⭐ {{ xpPoints }} XP</span>
        <span class="level-badge">LVL {{ level }}</span>
      </div>
      <div v-else class="iot-source-note">
        <span>Menunggu transmisi aktif</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { hydrationStatus, hasData, isStale } = useSensorData()

const hydrationPct = computed(() =>
  hydrationStatus.value !== null ? Math.round(hydrationStatus.value) : 0
)

const isWilted = computed(() => hasData.value && hydrationPct.value < 30)

const xpPoints = computed(() =>
  hydrationStatus.value !== null
    ? Math.round(hydrationStatus.value * 18 + 200)
    : 0
)

const level = computed(() => Math.floor(xpPoints.value / 500) + 1)

const mascotImage = computed(() =>
  isWilted.value ? '/mascot-pvz-wilted.png' : '/mascot-pvz-hydrated.png'
)

const statusLabel = computed(() => {
  if (!hasData.value) return 'MENUNGGU SYNC'
  if (isStale.value)  return 'OFFLINE'
  if (isWilted.value) return 'KRITIS'
  return 'OPTIMAL'
})
</script>

<style scoped>
.mascot-card {
  width: 100%;
  max-width: 360px;
  margin: 0 auto;
  padding: 20px;
  border-radius: 12px;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  position: relative;
  overflow: hidden;
  transition: background 0.6s ease;
}

.mascot-card.wilted { background: #FFF8F0; }

.mascot-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg, transparent, transparent 20px,
    rgba(44,44,44,0.02) 20px, rgba(44,44,44,0.02) 21px
  );
  pointer-events: none;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--cream);
  border: 2px solid var(--ink);
  border-radius: 99px;
  padding: 3px 12px;
  box-shadow: var(--shadow-hard-sm);
}

.status-text {
  font-size: 0.65rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.dot-red   { background-color: var(--rose)  !important; }
.dot-amber { background-color: var(--amber) !important; animation: pulse-soft 1s infinite; }

.mascot-stage {
  position: relative;
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mascot-img {
  width: 180px;
  height: 180px;
  object-fit: contain;
  filter: drop-shadow(3px 3px 0px rgba(44,44,44,0.15));
  transition: all 0.5s ease;
  mix-blend-mode: multiply;
}

.no-data-overlay {
  position: absolute;
  inset: 0;
  background: rgba(249,246,240,0.82);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  backdrop-filter: blur(1px);
}

.no-data-icon  { font-size: 2rem; opacity: 0.5; animation: pulse-soft 2s infinite; }
.no-data-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-align: center;
  line-height: 1.4;
  opacity: 0.55;
  letter-spacing: 0.04em;
}

.sparkles { position: absolute; inset: 0; pointer-events: none; }
.sparkle  { position: absolute; font-size: 1.1rem; animation: float 3s ease-in-out infinite; }
.s1 { top: 10%; left: 5%;  animation-delay: 0s; }
.s2 { top: 5%;  right: 10%; animation-delay: 0.8s; font-size: 0.9rem; }
.s3 { bottom: 15%; left: 10%; animation-delay: 1.5s; font-size: 0.85rem; }

.stress-icons { position: absolute; top: 10%; right: 5%; display: flex; flex-direction: column; gap: 4px; }
.stress-icon  { font-size: 1rem; animation: pulse-soft 1.2s ease-in-out infinite; }

.mascot-info {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mascot-name {
  font-size: 1.5rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  text-align: center;
}

.mascot-subtitle {
  font-size: 0.8rem;
  font-weight: 600;
  text-align: center;
  opacity: 0.6;
  margin-top: -4px;
}

.hydration-bar-wrap { display: flex; align-items: center; gap: 8px; }

.hydration-bar-track {
  flex: 1;
  height: 12px;
  background: var(--cream);
  border: 2px solid var(--ink);
  border-radius: 99px;
  overflow: hidden;
}

.hydration-bar-track.bar-inactive { opacity: 0.4; }

.hydration-bar-fill {
  height: 100%;
  background: var(--teal);
  border-radius: 99px;
  transition: width 0.8s cubic-bezier(0.34,1.56,0.64,1);
}

.hydration-bar-fill.bar-warning { background: var(--amber); }
.hydration-bar-fill.bar-danger  { background: var(--rose); animation: pulse-soft 0.8s ease-in-out infinite; }

.hydration-pct-label {
  font-size: 0.75rem;
  font-weight: 800;
  min-width: 36px;
  text-align: right;
}

.xp-row { display: flex; gap: 8px; justify-content: center; margin-top: 4px; }

.xp-badge, .level-badge {
  font-size: 0.7rem;
  font-weight: 700;
  border: 2px solid var(--ink);
  border-radius: 6px;
  padding: 2px 10px;
  box-shadow: var(--shadow-hard-sm);
}

.xp-badge { background: var(--amber-light); }
.level-badge { background: var(--leaf-light); }

.iot-source-note {
  font-size: 0.65rem;
  font-weight: 700;
  text-align: center;
  opacity: 0.4;
  letter-spacing: 0.04em;
}

@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes pulse-soft { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
</style>
