<template>
  <div class="water-panel retro-card" :class="{ 'card-inactive': !hasData }">
    <!-- Header -->
    <div class="water-header">
      <p class="section-label" style="margin-bottom:0">Permukaan Air</p>
      <span v-if="hasData" class="water-status-badge" :class="levelStatusClass">{{ levelStatusText }}</span>
      <span v-else class="water-status-badge" style="background:#EEF6F8; color:#888;">Menunggu...</span>
    </div>

    <!-- Bottle graphic container -->
    <div class="bottle-stage">
      <!-- Bottle SVG (outer frame) -->
      <svg class="bottle-svg" viewBox="0 0 100 220" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Bottle neck -->
        <rect x="36" y="8" width="28" height="22" rx="4" fill="#E8EEF0" stroke="#2C2C2C" stroke-width="2.5"/>
        <rect x="40" y="11" width="8" height="14" rx="2" fill="white" opacity="0.5"/>
        <!-- Bottle cap -->
        <rect x="33" y="4" width="34" height="12" rx="5" fill="#3AAFA9" stroke="#2C2C2C" stroke-width="2.5"/>
        <!-- Bottle body -->
        <path d="M28 30 L18 50 L14 80 L14 195 Q14 208 27 208 L73 208 Q86 208 86 195 L86 80 L82 50 L72 30 Z"
          fill="#EEF6F8" stroke="#2C2C2C" stroke-width="2.5" stroke-linejoin="round"/>

        <!-- Water fill -->
        <clipPath id="bottleClip">
          <path d="M28 30 L18 50 L14 80 L14 195 Q14 208 27 208 L73 208 Q86 208 86 195 L86 80 L82 50 L72 30 Z"/>
        </clipPath>

        <template v-if="hasData">
          <rect
            x="14" y="14" width="72"
            :height="waterFillHeight"
            :y="waterFillY"
            fill="#3AAFA9"
            opacity="0.75"
            clip-path="url(#bottleClip)"
          />
          <g clip-path="url(#bottleClip)">
            <path
              :d="`M14 ${waterFillY} Q35 ${waterFillY - 5} 50 ${waterFillY} Q65 ${waterFillY + 5} 86 ${waterFillY} L86 ${waterFillY - 10} Q65 ${waterFillY - 15} 50 ${waterFillY - 10} Q35 ${waterFillY - 5} 14 ${waterFillY - 10} Z`"
              fill="#A8DEDA"
              opacity="0.6"
            >
              <animate attributeName="d"
                :values="`M14 ${waterFillY} Q35 ${waterFillY - 5} 50 ${waterFillY} Q65 ${waterFillY + 5} 86 ${waterFillY} L86 ${waterFillY - 6} Q65 ${waterFillY + 1} 50 ${waterFillY - 6} Q35 ${waterFillY - 13} 14 ${waterFillY - 6} Z;M14 ${waterFillY} Q35 ${waterFillY + 5} 50 ${waterFillY} Q65 ${waterFillY - 5} 86 ${waterFillY} L86 ${waterFillY - 6} Q65 ${waterFillY - 11} 50 ${waterFillY - 6} Q35 ${waterFillY + 1} 14 ${waterFillY - 6} Z;M14 ${waterFillY} Q35 ${waterFillY - 5} 50 ${waterFillY} Q65 ${waterFillY + 5} 86 ${waterFillY} L86 ${waterFillY - 6} Q65 ${waterFillY + 1} 50 ${waterFillY - 6} Q35 ${waterFillY - 13} 14 ${waterFillY - 6} Z`"
                dur="2s"
                repeatCount="indefinite"
              />
            </path>
          </g>
        </template>

        <!-- Highlights & lines -->
        <rect x="22" y="50" width="8" height="120" rx="4" fill="white" opacity="0.25"/>
        <rect x="22" y="50" width="4" height="80" rx="2" fill="white" opacity="0.3"/>
        <line x1="14" y1="100" x2="22" y2="100" stroke="#2C2C2C" stroke-width="1.5" opacity="0.4"/>
        <line x1="14" y1="140" x2="20" y2="140" stroke="#2C2C2C" stroke-width="1" opacity="0.3"/>
        <line x1="14" y1="180" x2="22" y2="180" stroke="#2C2C2C" stroke-width="1.5" opacity="0.4"/>
      </svg>

      <!-- Volume overlay label -->
      <div class="volume-label" v-if="hasData">
        <span class="volume-num">{{ displayMl }}</span>
        <span class="volume-unit">ml</span>
      </div>
    </div>

    <!-- Stats row -->
    <div class="water-stats">
      <div class="stat-item">
        <span class="stat-val">{{ hasData ? waterPercent + '%' : '--' }}</span>
        <span class="stat-key">tersisa</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-val">{{ hasData ? drankMl + 'ml' : '--' }}</span>
        <span class="stat-key">dikonsumsi</span>
      </div>
    </div>

    <!-- Kalibrasi -->
    <div class="quick-add">
      <p class="section-label" style="margin-bottom:4px">Kalibrasi Botol</p>
      <div class="quick-btns">
        <div style="display: flex; flex: 1; align-items: center; gap: 4px;">
          <input type="number" v-model="maxCapacity" class="capacity-input" placeholder="1000" />
          <span style="font-size: 0.7rem; font-weight:700;">ml (Max)</span>
        </div>
      </div>
      <p class="hint-text">Isi kapasitas maksimal agar persentase sisa akurat ketika ditimbang.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { waterMl, hasData } = useSensorData()

const maxCapacity = ref(1000)

const MAX_ML = computed(() => maxCapacity.value || 1000)
const safeWaterMl = computed(() => waterMl.value ?? 0)

const drankMl = computed(() => Math.max(0, MAX_ML.value - safeWaterMl.value))
const waterPercent = computed(() => Math.min(100, Math.round((safeWaterMl.value / MAX_ML.value) * 100)))
const displayMl = computed(() => safeWaterMl.value)

const BOTTLE_BODY_TOP = 43
const BOTTLE_BODY_BOTTOM = 208
const BOTTLE_BODY_HEIGHT = BOTTLE_BODY_BOTTOM - BOTTLE_BODY_TOP

const waterFillHeight = computed(() => {
  if (!hasData.value) return 0
  return Math.round((waterPercent.value / 100) * BOTTLE_BODY_HEIGHT)
})

const waterFillY = computed(() => BOTTLE_BODY_BOTTOM - waterFillHeight.value)

const levelStatusClass = computed(() => {
  if (waterPercent.value > 60) return 'badge-good'
  if (waterPercent.value > 25) return 'badge-warn'
  return 'badge-bad'
})

const levelStatusText = computed(() => {
  if (waterPercent.value > 60) return '✅ Bagus'
  if (waterPercent.value > 25) return '⚠️ Sedikit'
  return '🚨 Kritis'
})
</script>

<style scoped>
.water-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  background: #F0FBFA;
  height: fit-content;
  transition: opacity 0.3s ease;
}

.card-inactive {
  opacity: 0.6;
}
.card-inactive .bottle-svg {
  filter: grayscale(100%);
}

.water-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.water-status-badge {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  border: 2px solid var(--ink);
  box-shadow: var(--shadow-hard-sm);
}

.badge-good { background: var(--leaf-light); }
.badge-warn { background: var(--amber-light); }
.badge-bad  { background: #FFCCCC; }

.bottle-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.bottle-svg {
  width: 90px;
  height: auto;
  filter: drop-shadow(3px 3px 0px rgba(44,44,44,0.2));
  transition: filter 0.3s;
}

.volume-label {
  position: absolute;
  bottom: 28px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: baseline;
  gap: 2px;
  background: rgba(255,255,255,0.85);
  border: 1.5px solid var(--ink);
  border-radius: 6px;
  padding: 1px 7px;
}

.volume-num { font-size: 0.95rem; font-weight: 900; letter-spacing: -0.03em; }
.volume-unit { font-size: 0.6rem; font-weight: 700; opacity: 0.6; }

.water-stats {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255,255,255,0.6);
  border: 2px solid var(--ink);
  border-radius: 8px;
  padding: 10px;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
}

.stat-val { font-size: 1.1rem; font-weight: 900; letter-spacing: -0.03em; }
.stat-key { font-size: 0.6rem; font-weight: 700; text-transform: uppercase; opacity: 0.5; }

.stat-divider { width: 2px; height: 28px; background: var(--ink); opacity: 0.15; border-radius: 1px; }

.quick-add { margin-top: 4px; }
.quick-btns { display: flex; gap: 6px; flex-wrap: wrap; }
.capacity-input {
  width: 100%;
  padding: 6px 10px;
  border: 2px solid var(--ink);
  border-radius: 6px;
  font-family: inherit;
  font-weight: 700;
  outline: none;
}
.hint-text {
  font-size: 0.6rem;
  font-weight: 600;
  opacity: 0.6;
  margin-top: 6px;
  line-height: 1.3;
}
</style>
