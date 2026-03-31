<template>
  <div class="scanner-panel retro-card">
    <!-- Header row -->
    <div class="scanner-header">
      <div class="scanner-led" :class="{ active: isScanning }"></div>
      <span class="scanner-title">FACE SCAN</span>
      <span class="scanner-mode-badge">ML ACTIVE</span>
    </div>

    <!-- Camera viewport -->
    <div class="viewport-wrap" ref="viewportRef">
      <!-- Video element for webcam feed -->
      <video
        ref="videoEl"
        autoplay
        playsinline
        muted
        class="camera-feed"
        :class="{ mirrored: isMirrored }"
      ></video>

      <!-- Canvas overlay for crosshairs / ML tracking -->
      <canvas ref="canvasEl" class="tracking-canvas"></canvas>

      <!-- Overlay UI when camera is off -->
      <div v-if="!isScanning" class="cam-off-overlay">
        <div class="cam-icon">📷</div>
        <p class="cam-off-text">Camera paused</p>
        <button class="btn-flat btn-teal" @click="startCamera" id="btn-start-camera">
          START SCAN
        </button>
      </div>

      <!-- Corner decorations (indie game aesthetic) -->
      <span class="corner tl"></span>
      <span class="corner tr"></span>
      <span class="corner bl"></span>
      <span class="corner br"></span>

      <!-- Scan status badge (top-right) -->
      <div class="scan-status" v-if="isScanning">
        <span class="scan-dot"></span>
        REC
      </div>
    </div>

    <!-- Detection readout -->
    <div class="detection-readout">
      <div class="detection-row" v-for="point in trackingPoints" :key="point.label">
        <span class="detect-label">{{ point.label }}</span>
        <div class="detect-bar-track">
          <div class="detect-bar-fill" :style="{ width: point.confidence + '%', background: point.color }"></div>
        </div>
        <span class="detect-pct">{{ point.confidence !== null ? point.confidence + '%' : '--' }}</span>
      </div>
    </div>

    <!-- Controls -->
    <div class="scanner-controls">
      <button v-if="isScanning" class="btn-flat" style="background:#FFE4E0;flex:1" @click="stopCamera" id="btn-stop-camera">
        ⏹ STOP
      </button>
      <button class="btn-flat" style="background:var(--cream);flex:1" @click="isMirrored = !isMirrored" id="btn-mirror-camera">
        ↔ Mirror
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
// Reference elements for webcam mounting and ML canvas overlay

const videoEl = ref<HTMLVideoElement | null>(null)
const canvasEl = ref<HTMLCanvasElement | null>(null)
const viewportRef = ref<HTMLDivElement | null>(null)

const isScanning = ref(false)
const isMirrored = ref(true)

let stream: MediaStream | null = null
let animFrameId: number

const trackingPoints = ref([
  { label: 'Lips Dryness', confidence: null as number | null, color: '#D4A853' },
  { label: 'Cheek Texture', confidence: null as number | null, color: '#3AAFA9' },
  { label: 'Hydration Est.', confidence: null as number | null, color: '#5C8B3A' },
])

async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    })

    if (videoEl.value) {
      videoEl.value.srcObject = stream
      await videoEl.value.play()
      isScanning.value = true
      requestAnimationFrame(drawTrackingOverlay)
    }
  } catch (err) {
    console.error('Camera access denied:', err)
    alert('Camera permission is required for face scanning.')
  }
}

function stopCamera() {
  if (stream) {
    stream.getTracks().forEach((t) => t.stop())
    stream = null
  }
  if (videoEl.value) videoEl.value.srcObject = null
  isScanning.value = false
  cancelAnimationFrame(animFrameId)
  clearCanvas()
}

function clearCanvas() {
  const ctx = canvasEl.value?.getContext('2d')
  if (ctx && canvasEl.value) {
    ctx.clearRect(0, 0, canvasEl.value.width, canvasEl.value.height)
  }
}

// Draw crosshairs + fake tracking dots over the feed
function drawTrackingOverlay() {
  const canvas = canvasEl.value
  const video = videoEl.value
  if (!canvas || !video || !isScanning.value) return

  canvas.width = video.videoWidth || 320
  canvas.height = video.videoHeight || 240

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const cx = canvas.width / 2
  const cy = canvas.height / 2

  // Crosshair lines
  ctx.strokeStyle = 'rgba(58, 175, 169, 0.7)'
  ctx.lineWidth = 1.5
  ctx.setLineDash([6, 4])

  ctx.beginPath()
  ctx.moveTo(cx, 0)
  ctx.lineTo(cx, canvas.height)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(0, cy)
  ctx.lineTo(canvas.width, cy)
  ctx.stroke()

  ctx.setLineDash([])

  // Lips zone marker (estimated center-low of face)
  const lipsY = cy + canvas.height * 0.13
  drawFocusRect(ctx, cx - 55, lipsY - 15, 110, 30, '#D4A853', 'LIPS')

  // Left cheek
  drawFocusRect(ctx, cx - 130, cy - 10, 60, 30, '#3AAFA9', 'L-CHEEK')

  // Right cheek
  drawFocusRect(ctx, cx + 70, cy - 10, 60, 30, '#3AAFA9', 'R-CHEEK')

  // Center dot
  ctx.fillStyle = '#3AAFA9'
  ctx.beginPath()
  ctx.arc(cx, cy, 4, 0, Math.PI * 2)
  ctx.fill()

  animFrameId = requestAnimationFrame(drawTrackingOverlay)
}

function drawFocusRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  color: string, label: string
) {
  const corner = 8

  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.setLineDash([])

  // Corner brackets only (indie UI aesthetic)
  ;[
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ].forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath()
    ctx.moveTo(cx + dx * corner, cy)
    ctx.lineTo(cx, cy)
    ctx.lineTo(cx, cy + dy * corner)
    ctx.stroke()
  })

  // Label
  ctx.fillStyle = color
  ctx.font = 'bold 9px Outfit, monospace'
  ctx.fillText(label, x + 2, y - 4)
}

onUnmounted(() => {
  stopCamera()
})


</script>

<style scoped>
.scanner-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  background: #1C2330;
  color: #E8F4F4;
  border-color: var(--ink);
}

/* Header */
.scanner-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.scanner-led {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #444;
  transition: background 0.3s;
}
.scanner-led.active {
  background: #5C8B3A;
  box-shadow: 0 0 8px #5C8B3A;
  animation: pulse-soft 1.2s infinite;
}

.scanner-title {
  font-size: 0.7rem;
  font-weight: 900;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #A8DEDA;
  flex: 1;
}

.scanner-mode-badge {
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 2px 7px;
  border: 1.5px solid #3AAFA9;
  border-radius: 4px;
  color: #3AAFA9;
}

/* Viewport */
.viewport-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 4/3;
  background: #0D1117;
  border: 2px solid #2C3845;
  border-radius: 8px;
  overflow: hidden;
}

.camera-feed {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.camera-feed.mirrored {
  transform: scaleX(-1);
}

.tracking-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* Off overlay */
.cam-off-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(13, 17, 23, 0.92);
}

.cam-icon {
  font-size: 2.4rem;
  opacity: 0.4;
}

.cam-off-text {
  font-size: 0.75rem;
  font-weight: 600;
  opacity: 0.5;
  letter-spacing: 0.05em;
}

/* Corner markers */
.corner {
  position: absolute;
  width: 14px;
  height: 14px;
  border-color: #3AAFA9;
  border-style: solid;
  opacity: 0.7;
}
.corner.tl { top: 6px; left: 6px; border-width: 2px 0 0 2px; }
.corner.tr { top: 6px; right: 6px; border-width: 2px 2px 0 0; }
.corner.bl { bottom: 6px; left: 6px; border-width: 0 0 2px 2px; }
.corner.br { bottom: 6px; right: 6px; border-width: 0 2px 2px 0; }

/* REC badge */
.scan-status {
  position: absolute;
  top: 8px;
  right: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.6rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  color: #E07060;
}

.scan-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #E07060;
  animation: pulse-soft 0.8s ease-in-out infinite;
}

/* Detection readout */
.detection-readout {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detection-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detect-label {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  width: 90px;
  flex-shrink: 0;
  color: #A8DEDA;
  text-transform: uppercase;
}

.detect-bar-track {
  flex: 1;
  height: 6px;
  background: rgba(255,255,255,0.08);
  border-radius: 99px;
  overflow: hidden;
}

.detect-bar-fill {
  height: 100%;
  border-radius: 99px;
  transition: width 0.8s ease;
}

.detect-pct {
  font-size: 0.6rem;
  font-weight: 800;
  min-width: 26px;
  text-align: right;
  color: #E8F4F4;
  opacity: 0.7;
}

/* Controls */
.scanner-controls {
  display: flex;
  gap: 8px;
}

.scanner-controls .btn-flat {
  font-size: 0.7rem;
  padding: 7px 10px;
  color: var(--ink);
}

@keyframes pulse-soft {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>
