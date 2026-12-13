<template>
  <section
    class="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:p-6"
    aria-labelledby="edge-banding-title"
    @keydown="onKeydown"
  >
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <p class="font-mono text-xs uppercase tracking-[.08em] text-muted">
          Разбор
        </p>
        <h2 id="edge-banding-title" class="font-display text-2xl font-medium leading-tight tracking-[-.025em] text-ink lg:text-3xl">
          Как делают кромку мебельной детали
        </h2>
      </div>
      <p class="max-w-[380px] text-sm leading-6 text-muted">
        Пройдите с панелью ЛДСП весь путь: от открытого торца до готовой кромки.
      </p>
    </header>

    <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <span class="inline-flex items-center rounded-full border border-line bg-surface-soft px-3 py-1 text-xs font-medium text-ink">
        Кромкооблицовочный станок
      </span>
      <p class="text-xs leading-5 text-muted">
        Нажмите на точку 1–5 на станке или выберите этап, чтобы рассмотреть узел.
      </p>
    </div>

    <div class="relative overflow-hidden rounded-xl border border-line bg-[#f7f2e9]">
      <svg
        :viewBox="`0 0 ${VIEW.w} ${VIEW.h}`"
        class="block h-auto w-full select-none"
        role="group"
        aria-label="Кромкооблицовочный станок: панель ЛДСП проходит через узлы обработки кромки"
      >
        <defs>
          <radialGradient id="eb-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#6b5a45" stop-opacity=".34" />
            <stop offset="55%" stop-color="#6b5a45" stop-opacity=".15" />
            <stop offset="100%" stop-color="#6b5a45" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="eb-graph-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#45423b" />
            <stop offset="1" stop-color="#2f2d28" />
          </linearGradient>
          <linearGradient id="eb-metal-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#cbc8c1" />
            <stop offset="1" stop-color="#a9a69e" />
          </linearGradient>
          <linearGradient id="eb-drum" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#8e8b84" />
            <stop offset=".3" stop-color="#dcd9d2" />
            <stop offset=".65" stop-color="#aaa79f" />
            <stop offset="1" stop-color="#78756e" />
          </linearGradient>
          <linearGradient id="eb-drum-dark" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#2c2a26" />
            <stop offset=".3" stop-color="#615d55" />
            <stop offset=".65" stop-color="#3a3833" />
            <stop offset="1" stop-color="#211f1c" />
          </linearGradient>
          <linearGradient id="eb-drum-coil" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#b94c09" />
            <stop offset=".28" stop-color="#ff8f45" />
            <stop offset=".62" stop-color="#f26a1b" />
            <stop offset="1" stop-color="#9c3f06" />
          </linearGradient>
          <linearGradient id="eb-brush" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#8f887a" />
            <stop offset=".3" stop-color="#ded7c8" />
            <stop offset=".65" stop-color="#b3ab9c" />
            <stop offset="1" stop-color="#7c7568" />
          </linearGradient>
          <linearGradient id="eb-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#dcb78b" />
            <stop offset="1" stop-color="#d0a97c" />
          </linearGradient>
          <linearGradient id="eb-wood2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#dfbb90" />
            <stop offset="1" stop-color="#d2ab7d" />
          </linearGradient>
          <linearGradient id="eb-tape" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ff9a55" />
            <stop offset=".45" stop-color="#f26a1b" />
            <stop offset="1" stop-color="#cf560c" />
          </linearGradient>
          <linearGradient id="eb-tape2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ff9a55" />
            <stop offset=".35" stop-color="#f26a1b" />
            <stop offset="1" stop-color="#d2580e" />
          </linearGradient>
          <linearGradient id="eb-press-face" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#c9c6bf" />
            <stop offset="1" stop-color="#8f8c85" />
          </linearGradient>
          <linearGradient id="eb-shadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#3a2c1d" stop-opacity=".22" />
            <stop offset="1" stop-color="#3a2c1d" stop-opacity="0" />
          </linearGradient>
        </defs>

        <g :transform="camAttr">
          <g v-html="backSvg" />
          <g v-html="dynamicSvg" />
          <g v-html="frontSvg" />
          <g
            v-for="(pin, i) in pins"
            :key="pin.id"
            role="button"
            tabindex="0"
            :aria-label="`Этап ${i + 1}: ${pin.title}`"
            :aria-pressed="selected === i"
            class="cursor-pointer outline-none"
            :transform="`translate(${pin.x} ${pin.y})`"
            @click="selectStage(i)"
            @keydown.enter.prevent="selectStage(i)"
            @keydown.space.prevent="selectStage(i)"
          >
            <circle :r="pinHit" fill="transparent" />
            <circle
              v-if="selected === i"
              :r="pinRadius + 6 * uiScale / cam.zoom"
              class="motion-safe:animate-pulse stroke-brand"
              fill="none"
              :stroke-width="pinStroke"
            />
            <circle
              :r="pinRadius"
              :stroke-width="pinStroke"
              :class="selected === i ? 'fill-brand stroke-brand' : 'fill-surface stroke-ink'"
            />
            <text
              text-anchor="middle"
              dominant-baseline="central"
              :font-size="pinFont"
              class="pointer-events-none font-mono font-medium"
              :fill="selected === i ? '#ffffff' : '#24221e'"
            >
              {{ i + 1 }}
            </text>
          </g>
        </g>
      </svg>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <p class="text-xs leading-5 text-muted">
        Схема обработки мебельной детали
      </p>
      <p class="font-mono text-xs text-muted" aria-live="polite">
        Этап {{ currentStage + 1 }} из {{ STAGES.length }} · {{ Math.round(p * 100) }}%
      </p>
    </div>

    <div
      v-if="caption"
      class="flex items-start gap-3 rounded-xl border border-brand/25 bg-surface-soft p-3"
      aria-live="polite"
    >
      <span class="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand font-mono text-xs font-medium text-white">
        {{ (selected ?? 0) + 1 }}
      </span>
      <p class="text-sm leading-6 text-ink">
        {{ caption }}
      </p>
    </div>

    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Button styling="dark" size="md" :show-dot="false" @click="togglePlay">
          {{ playLabel }}
        </Button>
        <Button
          v-if="selected !== null || cam.zoom > 1.02"
          styling="secondary"
          size="sm"
          :show-dot="false"
          aria-label="Показать станок целиком"
          @click="resetView"
        >
          Весь станок
        </Button>
        <label class="flex min-w-[200px] flex-1 grow flex-col gap-2">
          <span class="flex items-center justify-between gap-3 text-xs text-muted">
            <span>Ход обработки</span>
            <span class="font-mono">{{ Math.round(p * 100) }}%</span>
          </span>
          <input
            type="range"
            min="0"
            max="1000"
            step="5"
            :value="sliderValue"
            aria-label="Ход обработки"
            class="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-brand [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-surface [&::-moz-range-thumb]:bg-ink [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-surface [&::-webkit-slider-thumb]:bg-ink"
            @input="onSlider"
          >
        </label>
      </div>

      <div class="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <button
          v-for="(stage, i) in STAGES"
          :key="stage.id"
          type="button"
          :aria-pressed="currentStage === i"
          class="flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm leading-5 transition-colors duration-short ease-gratto-quick motion-reduce:transition-none"
          :class="[
            currentStage === i ? 'border-brand bg-dark text-on-dark' : 'border-line bg-surface text-ink [@media(hover:hover)]:hover:border-control-border',
            i === STAGES.length - 1 ? 'col-span-2 sm:col-span-1' : '',
          ]"
          @click="selectStage(i)"
        >
          <span class="font-mono text-xs" :class="currentStage === i ? 'text-brand' : 'text-muted'">0{{ i + 1 }}</span>
          <span>{{ stage.title }}</span>
        </button>
      </div>
    </div>

    <div v-if="showCompare" class="flex flex-col gap-3 border-t border-line pt-4">
      <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 class="font-display text-base font-medium tracking-[-.01em] text-ink">
          Один и тот же торец
        </h3>
        <p class="text-xs text-muted">
          Потяните разделитель «До / После»
        </p>
      </div>
      <div class="relative select-none overflow-hidden rounded-xl border border-line bg-[#f7f2e9]">
        <svg viewBox="0 0 860 400" class="pointer-events-none block h-auto w-full" aria-hidden="true">
          <defs>
            <clipPath id="eb-ba-clip">
              <rect x="0" y="0" :width="splitX" height="400" />
            </clipPath>
          </defs>
          <g v-html="afterSvg" />
          <g clip-path="url(#eb-ba-clip)" v-html="beforeSvg" />
          <line :x1="splitX" y1="0" :x2="splitX" y2="400" stroke="#fcfaf5" stroke-width="4" />
          <line :x1="splitX" y1="0" :x2="splitX" y2="400" stroke="#24221e" stroke-width="1.4" />
          <g :transform="`translate(${splitX} 200)`">
            <circle r="24" fill="#fcfaf5" stroke="#24221e" stroke-width="1.8" />
            <path d="M-9 0 L-3 -6 M-9 0 L-3 6 M9 0 L3 -6 M9 0 L3 6" fill="none" stroke="#24221e" stroke-width="2.2" stroke-linecap="round" />
          </g>
        </svg>
        <span class="pointer-events-none absolute left-3 top-3 rounded-full border border-line bg-surface/90 px-3 py-1 text-xs font-medium text-ink">
          Открытый торец
        </span>
        <span class="pointer-events-none absolute right-3 top-3 rounded-full border border-brand/30 bg-surface/90 px-3 py-1 text-xs font-medium text-ink">
          Готовая кромка
        </span>
        <input
          v-model.number="split"
          type="range"
          min="0"
          max="100"
          step="1"
          aria-label="Сравнение: открытый торец и готовая кромка"
          class="absolute inset-0 size-full cursor-ew-resize appearance-none bg-transparent opacity-0"
        >
      </div>
      <p class="text-xs leading-5 text-muted">
        Слева — торец плиты после раскроя, справа — он же после приклеивания ленты, подрезки и полировки. Толщина ленты и граница с поверхностью плиты видны на срезе.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Button from '../../../shared/components/Button.vue'
import { DURATION, STAGES, stateAt, VIEW } from '../lib/edgeBandingModel'
import {
  cameraTransform,
  closeUpAfter,
  closeUpBefore,
  hotspots,
  overviewCamera,
  sceneBack,
  sceneDynamic,
  sceneFront,
  stageCamera,
} from '../lib/edgeBandingScene'

type Mode = 'idle' | 'playing' | 'paused' | 'done'

interface Camera { fx: number, fy: number, zoom: number }

const p = ref(0)
const mode = ref<Mode>('idle')
const selected = ref<number | null>(null)
const reduced = ref(false)
const split = ref(50)
const cam = ref<Camera>(overviewCamera())
const camTarget = ref<Camera>(overviewCamera())

const pins = hotspots()
const backSvg = sceneBack()
const beforeSvg = closeUpBefore()
const afterSvg = closeUpAfter()

const state = computed(() => stateAt(p.value))
const dynamicSvg = computed(() => sceneDynamic(state.value))
const frontSvg = computed(() => sceneFront(mode.value === 'playing'))
const camAttr = computed(() => cameraTransform(cam.value))
const uiScale = ref(1)
const pinRadius = computed(() => (13 * uiScale.value) / cam.value.zoom)
const pinHit = computed(() => pinRadius.value + (8 * uiScale.value) / cam.value.zoom)
const pinStroke = computed(() => (1.6 * uiScale.value) / cam.value.zoom)
const pinFont = computed(() => (12.5 * uiScale.value) / cam.value.zoom)
const currentStage = computed(() => selected.value ?? state.value.activeStage)
const caption = computed(() => (selected.value === null ? null : STAGES[selected.value]!.caption))
const showCompare = computed(() => p.value >= 0.985 && selected.value === null)
const splitX = computed(() => Math.round(860 * split.value) / 100)
const sliderValue = computed(() => Math.round(p.value * 200) * 5)

const playLabel = computed(() => {
  if (reduced.value) {
    if (p.value >= STAGES[STAGES.length - 1]!.p - 0.004)
      return 'Повторить'
    const next = STAGES.findIndex(s => s.p > p.value + 0.004)

    if (next === -1)
      return 'Повторить'

    return p.value === 0 ? 'Запустить' : 'Следующий этап'
  }
  if (mode.value === 'playing')
    return 'Пауза'
  if (mode.value === 'done' || p.value >= 0.999)
    return 'Повторить'
  if (mode.value === 'paused')
    return 'Продолжить'

  return 'Запустить'
})

let raf = 0
let lastTs = 0
let media: MediaQueryList | null = null

const overview = overviewCamera()

function camSettled(): boolean {
  const c = cam.value
  const t = camTarget.value

  return Math.abs(c.fx - t.fx) < 0.3 && Math.abs(c.fy - t.fy) < 0.3 && Math.abs(c.zoom - t.zoom) < 0.004
}

function ensureLoop(): void {
  if (raf || typeof window === 'undefined')
    return
  lastTs = performance.now()
  raf = requestAnimationFrame(tick)
}

function tick(ts: number): void {
  raf = 0
  const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000))

  lastTs = ts

  if (mode.value === 'playing') {
    p.value = Math.min(1, p.value + dt / DURATION)
    if (p.value >= 1) {
      p.value = 1
      mode.value = 'done'
      selected.value = null
      camTarget.value = overview
    }
  }

  if (reduced.value) {
    cam.value = { ...camTarget.value }
  }
  else if (!camSettled()) {
    const k = 1 - Math.exp(-dt * 9)
    const c = cam.value
    const t = camTarget.value

    cam.value = {
      fx: c.fx + (t.fx - c.fx) * k,
      fy: c.fy + (t.fy - c.fy) * k,
      zoom: c.zoom + (t.zoom - c.zoom) * k,
    }

    if (camSettled())
      cam.value = { ...t }
  }

  if (mode.value === 'playing' || !camSettled())
    raf = requestAnimationFrame(tick)
}

function setCamTarget(target: Camera): void {
  camTarget.value = target
  if (reduced.value)
    cam.value = { ...target }
  ensureLoop()
}

function togglePlay(): void {
  if (reduced.value) {
    stepReduced()

    return
  }
  if (mode.value === 'playing') {
    mode.value = 'paused'

    return
  }
  if (mode.value === 'done' || p.value >= 0.999) {
    p.value = 0
    mode.value = 'playing'
  }
  else {
    mode.value = 'playing'
  }
  selected.value = null
  setCamTarget(overview)
  ensureLoop()
}

function stepReduced(): void {
  const next = STAGES.findIndex(s => s.p > p.value + 0.004)

  if (next === -1) {
    p.value = 0
    mode.value = 'idle'
    selected.value = null
    setCamTarget(overview)

    return
  }
  selectStage(next)
}

function selectStage(i: number): void {
  const stage = STAGES[i]

  if (!stage)
    return
  if (mode.value === 'playing')
    mode.value = 'paused'
  if (mode.value === 'done' || mode.value === 'idle')
    mode.value = 'paused'
  p.value = stage.p
  selected.value = i
  const base = stageCamera(i)
  const boost = typeof window !== 'undefined' && window.innerWidth < 640 ? 1.55 : 1

  setCamTarget({ ...base, zoom: base.zoom * boost })
  ensureLoop()
}

function resetView(): void {
  selected.value = null
  setCamTarget(overview)
  ensureLoop()
}

function onSlider(e: Event): void {
  const value = Number((e.target as HTMLInputElement).value) / 1000

  p.value = Math.min(1, Math.max(0, value))
  if (mode.value === 'playing' || mode.value === 'done' || mode.value === 'idle')
    mode.value = p.value >= 1 ? 'done' : 'paused'
  selected.value = null
  setCamTarget(overview)
  ensureLoop()
}

function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    resetView()

    return
  }
  const target = e.target as HTMLElement | null
  const tag = target?.tagName

  if (tag === 'INPUT' || tag === 'BUTTON' || tag === 'A' || tag === 'TEXTAREA' || target?.getAttribute('role') === 'button')
    return
  if (e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault()
    togglePlay()
  }
}

function onMediaChange(e: MediaQueryListEvent): void {
  reduced.value = e.matches
}

function updateUiScale(): void {
  uiScale.value = window.innerWidth < 640 ? 2.8 : 1
}

watch(reduced, (value) => {
  if (value) {
    if (mode.value === 'playing')
      mode.value = 'paused'
    cam.value = { ...camTarget.value }
  }
})

onMounted(() => {
  media = window.matchMedia('(prefers-reduced-motion: reduce)')
  reduced.value = media.matches
  media.addEventListener('change', onMediaChange)
  updateUiScale()
  window.addEventListener('resize', updateUiScale)
})

onBeforeUnmount(() => {
  media?.removeEventListener('change', onMediaChange)
  window.removeEventListener('resize', updateUiScale)
  if (raf)
    cancelAnimationFrame(raf)
  raf = 0
})
</script>
