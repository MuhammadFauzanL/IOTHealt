<template>
  <Transition name="alert-pop">
    <div v-if="isVisible" class="alert-backdrop" @click.self="snooze">
      <div class="alert-box" role="alertdialog" aria-modal="true" :class="{ 'shake': isShaking }">
        <!-- Top bar -->
        <div class="alert-topbar">
          <span class="alert-icon">🌵</span>
          <span class="alert-tag">HYDRATION ALERT</span>
          <button class="close-btn" @click="snooze" id="btn-alert-close">✕</button>
        </div>

        <!-- Mascot mini (wilted) -->
        <img src="/mascot-pvz-wilted.png" alt="Wilted plant" class="alert-mascot" />

        <!-- Message -->
        <div class="alert-body">
          <h3 class="alert-headline">Hey! Time to hydrate your Sprout.</h3>
          <p class="alert-detail">{{ alertMessage }}</p>

          <!-- Trigger source badge -->
          <div class="trigger-badge">
            <span class="trigger-icon">{{ triggerIcon }}</span>
            <span>{{ triggerSource }}</span>
          </div>
        </div>

        <!-- Snooze countdown (if snoozed) -->
        <div v-if="snoozeCountdown > 0" class="snooze-bar">
          <div class="snooze-fill" :style="{ width: snoozeProgress + '%' }"></div>
          <span class="snooze-label">Snoozed for {{ snoozeCountdown }}s</span>
        </div>

        <!-- Action buttons -->
        <div class="alert-actions">
          <button class="btn-flat btn-teal alert-btn" @click="drinkWater" id="btn-drink-water">
            💧 DRINK WATER
          </button>
          <button class="btn-flat btn-amber alert-btn" @click="snooze" id="btn-snooze">
            😴 SNOOZE
          </button>
        </div>

        <!-- Streak / reward message -->
        <p class="reward-hint">+50 XP if you drink now! 🌟</p>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
// Triggered programmatically via template ref exposed below

const isVisible = ref(false)
const isShaking = ref(false)
const snoozeCountdown = ref(0)
const snoozeDuration = 30 // seconds for snooze timer
const snoozeProgress = computed(() =>
  100 - (snoozeCountdown.value / snoozeDuration) * 100
)

const alertType = ref<'ml' | 'timeout'>('ml')

const alertMessage = computed(() =>
  alertType.value === 'ml'
    ? 'Lips appear dry. Your plant is wilting!'
    : 'No water movement detected for 45 minutes.'
)

const triggerSource = computed(() =>
  alertType.value === 'ml' ? 'ML Face Scan detected dryness' : 'IoT sensor timeout'
)

const triggerIcon = computed(() =>
  alertType.value === 'ml' ? '🤖' : '⚡'
)

function showAlert(type: 'ml' | 'timeout' = 'ml') {
  alertType.value = type
  isVisible.value = true
  triggerShake()
}

function triggerShake() {
  isShaking.value = true
  setTimeout(() => isShaking.value = false, 600)
}

function drinkWater() {
  // Award XP, close dialog, update mascot state (via shared state/store)
  isVisible.value = false
  console.log('[HydroSprout] User drank water! +50 XP')
  // Emit event or call composable to update hydration state
}

function snooze() {
  isVisible.value = false
  snoozeCountdown.value = snoozeDuration

  const interval = setInterval(() => {
    snoozeCountdown.value -= 1
    if (snoozeCountdown.value <= 0) {
      clearInterval(interval)
    }
  }, 1000)

  // Re-show after snooze period
  setTimeout(() => showAlert(alertType.value), snoozeDuration * 1000)
}



// Expose for parent to trigger
defineExpose({ showAlert })
</script>

<style scoped>
/* Backdrop */
.alert-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(44, 44, 44, 0.45);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 24px;
  backdrop-filter: blur(2px);
}

@media (min-width: 640px) {
  .alert-backdrop {
    align-items: center;
  }
}

/* Alert box — deliberately imperfect/rounded */
.alert-box {
  width: 100%;
  max-width: 400px;
  background: var(--cream);
  border: 3px solid var(--ink);
  border-radius: 16px 14px 18px 15px; /* slightly uneven for hand-drawn feel */
  box-shadow: 6px 6px 0px var(--ink);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: relative;
  overflow: hidden;
}

/* paper texture lines */
.alert-box::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 24px,
    rgba(44,44,44,0.03) 24px,
    rgba(44,44,44,0.03) 25px
  );
  pointer-events: none;
  border-radius: inherit;
}

.alert-box.shake {
  animation: shake 0.5s ease;
}

/* Top bar */
.alert-topbar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.alert-icon {
  font-size: 1.4rem;
}

.alert-tag {
  font-size: 0.65rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  background: #FFCCCC;
  border: 2px solid var(--ink);
  border-radius: 4px;
  padding: 2px 8px;
  box-shadow: var(--shadow-hard-sm);
  flex: 1;
}

.close-btn {
  background: none;
  border: 2px solid var(--ink);
  border-radius: 6px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}
.close-btn:hover { background: #FFE0E0; }

/* Mini mascot */
.alert-mascot {
  width: 80px;
  height: 80px;
  object-fit: contain;
  align-self: center;
  filter: drop-shadow(2px 2px 0 rgba(44,44,44,0.15));
  animation: wiggle 2s ease-in-out infinite;
  mix-blend-mode: multiply;
}

/* Body */
.alert-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.alert-headline {
  font-size: 1.05rem;
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

.alert-detail {
  font-size: 0.8rem;
  font-weight: 500;
  opacity: 0.7;
  line-height: 1.5;
}

.trigger-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.65rem;
  font-weight: 700;
  background: var(--amber-light);
  border: 2px solid var(--ink);
  border-radius: 6px;
  padding: 3px 10px;
  box-shadow: var(--shadow-hard-sm);
  width: fit-content;
}

/* Snooze bar */
.snooze-bar {
  position: relative;
  height: 22px;
  background: rgba(44,44,44,0.08);
  border: 2px solid var(--ink);
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.snooze-fill {
  position: absolute;
  inset: 0;
  background: var(--amber-light);
  transition: width 1s linear;
  transform-origin: left;
}

.snooze-label {
  position: relative;
  z-index: 1;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

/* Action buttons */
.alert-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.alert-btn {
  width: 100%;
  font-size: 0.8rem;
  padding: 12px 8px;
}

/* Reward hint */
.reward-hint {
  font-size: 0.7rem;
  font-weight: 600;
  text-align: center;
  opacity: 0.5;
}

/* Transition */
.alert-pop-enter-active {
  animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.alert-pop-leave-active {
  animation: slideUp 0.25s ease reverse;
}

@keyframes slideUp {
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
@keyframes wiggle {
  0%, 100% { transform: rotate(-3deg); }
  50% { transform: rotate(3deg); }
}
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-6px); }
  75% { transform: translateX(6px); }
}
</style>
