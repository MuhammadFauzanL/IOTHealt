<template>
  <div class="climate-cards">
    <!-- Temperature Card -->
    <div class="climate-card retro-card temp-card" :class="{ 'card-inactive': !hasData }">
      <div class="climate-icon-wrap">
        <!-- Hand-drawn sun SVG -->
        <svg class="climate-icon" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="30" y1="4" x2="30" y2="12" stroke="#2C2C2C" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="30" y1="48" x2="30" y2="56" stroke="#2C2C2C" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="4" y1="30" x2="12" y2="30" stroke="#2C2C2C" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="48" y1="30" x2="56" y2="30" stroke="#2C2C2C" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="10" y1="10" x2="16" y2="16" stroke="#2C2C2C" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="44" y1="44" x2="50" y2="50" stroke="#2C2C2C" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="50" y1="10" x2="44" y2="16" stroke="#2C2C2C" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="16" y1="44" x2="10" y2="50" stroke="#2C2C2C" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="30" cy="30" r="13" fill="#F0D090" stroke="#2C2C2C" stroke-width="2.5"/>
          <circle cx="26" cy="28" r="1.5" fill="#2C2C2C"/>
          <circle cx="34" cy="28" r="1.5" fill="#2C2C2C"/>
          <path d="M25 33 Q30 37 35 33" stroke="#2C2C2C" stroke-width="2" stroke-linecap="round" fill="none"/>
        </svg>
      </div>
      <div class="climate-data">
        <p class="climate-label">Suhu Ruangan</p>
        <div class="climate-value">
          <span class="value-num">{{ hasData && temperature !== null ? temperature.toFixed(1) : '--' }}</span>
          <span class="value-unit">°C</span>
        </div>
        <div class="climate-bar">
          <div class="climate-bar-fill temp-fill" :style="{ width: (hasData && tempPercent ? tempPercent : 0) + '%' }"></div>
        </div>
      </div>
    </div>

    <!-- Humidity Card -->
    <div class="climate-card retro-card hum-card" :class="{ 'card-inactive': !hasData }">
      <div class="climate-icon-wrap">
        <!-- Hand-drawn cloud with drop SVG -->
        <svg class="climate-icon" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 34 C14 28 18 24 23 24 C24 20 28 17 33 17 C40 17 46 23 46 30 C49 30 52 33 52 36 C52 40 49 43 45 43 L16 43 C12 43 9 40 9 36 C9 34 11 32 14 32 Z"
            fill="#A8DEDA" stroke="#2C2C2C" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M22 47 Q22 52 22 52" stroke="#3AAFA9" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M30 49 Q30 54 30 54" stroke="#3AAFA9" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M38 47 Q38 52 38 52" stroke="#3AAFA9" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="climate-data">
        <p class="climate-label">Kelembaban</p>
        <div class="climate-value">
          <span class="value-num">{{ hasData && humidity !== null ? humidity : '--' }}</span>
          <span class="value-unit">%</span>
        </div>
        <div class="climate-bar">
          <div class="climate-bar-fill hum-fill" :style="{ width: (hasData && humidity ? humidity : 0) + '%' }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { temperature, humidity, hasData } = useSensorData()

const tempPercent = computed(() => {
  if (temperature.value === null) return 0
  // Map 15°C-45°C range to 0-100%
  return Math.min(100, Math.max(0, ((temperature.value - 15) / 30) * 100))
})
</script>

<style scoped>
.climate-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.climate-card {
  padding: 14px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: opacity 0.3s ease;
}

.card-inactive {
  opacity: 0.6;
}
.card-inactive .climate-icon {
  animation: none;
  filter: grayscale(100%);
  opacity: 0.5;
}

.temp-card { background: #FFFBF0; }
.hum-card  { background: #F0FBFA; }

.climate-icon-wrap {
  flex-shrink: 0;
}

.climate-icon {
  width: 52px;
  height: 52px;
  animation: float 4s ease-in-out infinite;
}

.climate-data {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.climate-label {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.5;
}

.climate-value {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.value-num {
  font-size: 1.6rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1;
}

.value-unit {
  font-size: 0.85rem;
  font-weight: 700;
  opacity: 0.6;
}

.climate-bar {
  height: 6px;
  background: rgba(44, 44, 44, 0.1);
  border-radius: 99px;
  overflow: hidden;
  margin-top: 2px;
}

.climate-bar-fill {
  height: 100%;
  border-radius: 99px;
  transition: width 0.8s ease;
}

.temp-fill { background: var(--amber); }
.hum-fill  { background: var(--teal); }

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}
</style>
