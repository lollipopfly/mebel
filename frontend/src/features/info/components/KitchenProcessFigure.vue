<template>
  <section
    id="kitchen-process"
    class="flex flex-col gap-4 rounded-panel bg-surface p-5 sm:p-6 xl:p-8"
    aria-labelledby="kitchen-process-title"
    tabindex="0"
    @keydown="onKeydown"
  >
    <div class="relative overflow-hidden rounded-xl">
      <div class="relative aspect-[1320/720] w-full select-none" @click="onStageClick">
        <div class="absolute inset-0 [&>svg]:block [&>svg]:h-full [&>svg]:w-full" v-html="stageSvg" />

        <div
          class="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 motion-reduce:transition-none [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
          :class="drillTable ? 'opacity-100' : 'opacity-0'"
          v-html="tableSvg"
        />

        <div
          class="pointer-events-none absolute bottom-2 left-2 z-30 aspect-[440/300] w-[46%] max-w-[300px] transition-opacity duration-300 motion-reduce:transition-none [&>svg]:block [&>svg]:h-full [&>svg]:w-full sm:bottom-4 sm:left-4 sm:w-[30%]"
          :class="showCups ? 'opacity-100' : 'opacity-0'"
          v-html="cupSvg"
        />

        <div
          class="pointer-events-none absolute right-2 top-2 z-30 aspect-[340/240] w-[44%] max-w-[240px] transition-opacity duration-300 motion-reduce:transition-none [&>svg]:block [&>svg]:h-full [&>svg]:w-full sm:right-4 sm:top-4 sm:w-[24%]"
          :class="showPerimeter ? 'opacity-100' : 'opacity-0'"
          v-html="perimeterSvg"
        />

        <div
          class="pointer-events-none absolute bottom-2 left-2 z-30 aspect-[440/300] w-[46%] max-w-[300px] transition-opacity duration-300 motion-reduce:transition-none [&>svg]:block [&>svg]:h-full [&>svg]:w-full sm:bottom-4 sm:left-4 sm:w-[30%]"
          :class="showHinge ? 'opacity-100' : 'opacity-0'"
          v-html="hingeSvg"
        />

        <button
          v-if="showCallout"
          type="button"
          class="absolute left-1/2 top-[33.9%] z-40 inline-flex min-h-11 -translate-x-1/2 -translate-y-full items-center gap-2 whitespace-nowrap rounded-full border border-[#c8613a]/45 bg-surface/95 px-3 py-1.5 text-xs font-medium text-ink shadow-sm transition-colors duration-short ease-gratto-quick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8613a] [@media(hover:hover)]:hover:border-[#c8613a] sm:left-[32.4%] sm:min-h-0 sm:-translate-y-[140%] sm:px-4 sm:py-2 sm:text-sm"
          @click="startRoute"
        >
          <span class="relative flex size-2 shrink-0" aria-hidden="true">
            <span class="absolute inline-flex size-full rounded-full bg-[#c8613a] opacity-60 motion-safe:animate-ping" />
            <span class="relative inline-flex size-2 rounded-full bg-[#c8613a]" />
          </span>
          Как сделали эту дверцу?
        </button>

        <template v-if="activeView === 'workshop'">
          <button
            v-for="(st, i) in K_STATIONS"
            :key="st.id"
            type="button"
            :aria-label="`Участок ${st.num}: ${st.title}`"
            class="absolute z-40 flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1.5 rounded-full border px-2 py-1.5 text-[11px] font-medium leading-none shadow-sm transition-colors duration-short ease-gratto-quick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8613a] sm:min-h-0 sm:min-w-0 sm:gap-2 sm:px-3 sm:text-sm"
            :class="[
              wsPlaces[i],
              wsActiveIndex === i ? 'border-[#c8613a] bg-[#c8613a] text-white' : 'border-line bg-surface/95 text-ink [@media(hover:hover)]:hover:border-control-border',
            ]"
            @click="openStation(i)"
          >
            <span class="font-mono text-[10px] leading-none sm:text-xs">0{{ st.num }}</span>
            <span class="hidden sm:inline">{{ st.title }}</span>
          </button>
        </template>

        <template v-if="mode === 'final' && doorOpen">
          <button
            type="button"
            class="absolute left-[23.8%] top-[42%] z-40 hidden sm:inline-flex -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#c8613a]/45 bg-surface/95 px-3 py-1.5 text-xs font-medium text-ink shadow-sm transition-colors duration-short ease-gratto-quick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8613a] [@media(hover:hover)]:hover:border-[#c8613a] sm:text-sm"
            @click="jumpFromDoor('install')"
          >
            <span class="size-2 rounded-full bg-[#c8613a]" aria-hidden="true" />
            Как установили петлю?
          </button>
          <button
            type="button"
            class="absolute left-[27.4%] top-[60.5%] z-40 hidden sm:inline-flex -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#c8613a]/45 bg-surface/95 px-3 py-1.5 text-xs font-medium text-ink shadow-sm transition-colors duration-short ease-gratto-quick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8613a] [@media(hover:hover)]:hover:border-[#c8613a] sm:text-sm"
            @click="jumpFromDoor('edge')"
          >
            <span class="size-2 rounded-full bg-[#c8613a]" aria-hidden="true" />
            Как сделали край?
          </button>
        </template>

        <div
          class="pointer-events-none absolute inset-0 z-30 bg-[#f7f2e9] transition-opacity duration-200 motion-reduce:transition-none"
          :class="veil ? 'opacity-100' : 'opacity-0'"
        />

        <Transition
          enter-active-class="transition-opacity duration-500 motion-reduce:transition-none"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition-opacity duration-short motion-reduce:transition-none"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <Button
            v-if="mode === 'final'"
            href="#raschet"
            styling="primary"
            size="lg"
            multiline
            class-name="absolute bottom-[6%] left-1/2 z-40 max-w-[calc(100%-32px)] -translate-x-1/2"
          >
            <span class="block sm:inline">Рассчитать стоимость</span>
            <span class="block sm:inline"> вашей кухни по таким же стандартам</span>
          </Button>
        </Transition>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <p class="text-xs leading-5 text-muted">
        {{ caption }}
      </p>
      <p class="font-mono text-xs text-muted" aria-live="polite">
        {{ readout }}
      </p>
    </div>

    <div v-if="mode === 'final' && doorOpen" class="flex flex-col gap-2 sm:hidden">
      <button
        type="button"
        class="inline-flex h-11 items-center gap-2 self-start rounded-full border border-[#c8613a]/45 bg-surface px-4 text-sm font-medium text-ink transition-colors duration-short ease-gratto-quick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8613a]"
        @click="jumpFromDoor('edge')"
      >
        <span class="size-2 rounded-full bg-[#c8613a]" aria-hidden="true" />
        Как сделали край?
      </button>
      <button
        type="button"
        class="inline-flex h-11 items-center gap-2 self-start rounded-full border border-[#c8613a]/45 bg-surface px-4 text-sm font-medium text-ink transition-colors duration-short ease-gratto-quick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8613a]"
        @click="jumpFromDoor('install')"
      >
        <span class="size-2 rounded-full bg-[#c8613a]" aria-hidden="true" />
        Как установили петлю?
      </button>
    </div>

    <div
      v-if="mode === 'station' && stationPanel"
      class="flex flex-col gap-3 rounded-xl border border-line bg-surface-soft p-3 sm:p-4"
      aria-live="polite"
    >
      <div class="flex items-start gap-3">
        <span
          v-if="'num' in stationPanel"
          class="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#c8613a] font-mono text-xs font-medium text-white"
        >
          0{{ stationPanel.num }}
        </span>
        <div class="flex flex-col gap-1">
          <p class="text-sm font-medium leading-5 text-ink">
            {{ stationPanel.title }}
          </p>
          <p class="text-sm leading-6 text-muted">
            {{ stationPanel.note }}
          </p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-if="canReplay"
          type="button"
          class="inline-flex h-11 items-center rounded-full border border-ink bg-transparent px-4 sm:h-10 text-sm font-medium text-ink transition-colors duration-short ease-gratto-quick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8613a] [@media(hover:hover)]:hover:bg-dark [@media(hover:hover)]:hover:text-white"
          @click="replayStation"
        >
          Повторить действие
        </button>
        <button
          v-if="arrivedFromDoor"
          type="button"
          class="inline-flex h-11 items-center rounded-full border border-[#c8613a] bg-[#c8613a] px-4 sm:h-10 text-sm font-medium text-white transition-colors duration-short ease-gratto-quick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8613a] [@media(hover:hover)]:hover:border-dark [@media(hover:hover)]:hover:bg-dark"
          @click="returnToDoor"
        >
          К открытой дверце
        </button>
        <button
          v-if="stationView !== 'workshop' && !arrivedFromDoor"
          type="button"
          class="inline-flex h-11 items-center rounded-full border border-line bg-surface px-4 sm:h-10 text-sm font-medium text-ink transition-colors duration-short ease-gratto-quick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8613a] [@media(hover:hover)]:hover:border-control-border"
          @click="openOverview"
        >
          К общему плану
        </button>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-x-3 gap-y-3">
      <Button styling="dark" size="md" :show-dot="false" @click="toggleMain">
        {{ mainLabel }}
      </Button>
      <Button
        v-if="mode === 'final'"
        styling="secondary"
        size="md"
        :show-dot="false"
        @click="toggleDoor"
      >
        {{ doorOpen ? 'Закрыть дверцу' : 'Открыть дверцу' }}
      </Button>
      <p v-if="mode === 'final' && doorOpen" class="text-xs leading-5 text-muted">
        Нажмите на точку на дверце, чтобы вернуться к нужному кадру.
      </p>
    </div>

    <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <button
        v-for="(st, i) in K_STATIONS"
        :key="st.id"
        type="button"
        :aria-pressed="stationActive(i)"
        class="flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm leading-5 transition-colors duration-short ease-gratto-quick motion-reduce:transition-none"
        :class="stationActive(i) ? 'border-[#c8613a] bg-dark text-on-dark' : 'border-line bg-surface text-ink [@media(hover:hover)]:hover:border-control-border'"
        @click="openStation(i)"
      >
        <span class="font-mono text-xs" :class="stationActive(i) ? 'text-[#e7926a]' : 'text-muted'">0{{ st.num }}</span>
        <span>{{ st.title }}</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { KView } from '../lib/kitchenModel'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import Button from '../../../shared/components/Button.vue'
import { stateAt as edgeStateAt } from '../lib/edgeBandingModel'
import {
  ease,
  K_DURATION,
  K_STATIONS,
  range,
  REDUCED_FRAMES,
  routeAt,
  routeVeil,
} from '../lib/kitchenModel'
import {
  cupCloseSvg,
  cutFullSvg,
  drillFullSvg,
  drillTableSvg,
  hingeCardSvg,
  installSvg,
  kitchenFinalSvg,
  kitchenFullSvg,
  perimeterCardSvg,
  workshopFullSvg,
  wrapSvg,
  WS_PARK,
  WS_STATIONS_POS,
  wsTransferPos,
} from '../lib/kitchenScene'

type Mode = 'idle' | 'route' | 'station' | 'final'

interface Props {
  autostart?: boolean
}

const props = defineProps<Props>()

type EdgeScene = typeof import('../lib/edgeBandingScene')
const edgeScene = shallowRef<EdgeScene | null>(null)

const EDGE_DEFS = `<defs>
  <radialGradient id="eb-halo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#6b5a45" stop-opacity=".34"/><stop offset="55%" stop-color="#6b5a45" stop-opacity=".15"/><stop offset="100%" stop-color="#6b5a45" stop-opacity="0"/></radialGradient>
  <linearGradient id="eb-graph-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#45423b"/><stop offset="1" stop-color="#2f2d28"/></linearGradient>
  <linearGradient id="eb-metal-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbc8c1"/><stop offset="1" stop-color="#a9a69e"/></linearGradient>
  <linearGradient id="eb-drum" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e8b84"/><stop offset=".3" stop-color="#dcd9d2"/><stop offset=".65" stop-color="#aaa79f"/><stop offset="1" stop-color="#78756e"/></linearGradient>
  <linearGradient id="eb-drum-dark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c2a26"/><stop offset=".3" stop-color="#615d55"/><stop offset=".65" stop-color="#3a3833"/><stop offset="1" stop-color="#211f1c"/></linearGradient>
  <linearGradient id="eb-drum-coil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b94c09"/><stop offset=".28" stop-color="#ff8f45"/><stop offset=".62" stop-color="#f26a1b"/><stop offset="1" stop-color="#9c3f06"/></linearGradient>
  <linearGradient id="eb-brush" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f887a"/><stop offset=".3" stop-color="#ded7c8"/><stop offset=".65" stop-color="#b3ab9c"/><stop offset="1" stop-color="#7c7568"/></linearGradient>
  <linearGradient id="eb-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcb78b"/><stop offset="1" stop-color="#d0a97c"/></linearGradient>
  <linearGradient id="eb-wood2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfbb90"/><stop offset="1" stop-color="#d2ab7d"/></linearGradient>
  <linearGradient id="eb-tape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a55"/><stop offset=".45" stop-color="#f26a1b"/><stop offset="1" stop-color="#cf560c"/></linearGradient>
  <linearGradient id="eb-tape2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a55"/><stop offset=".35" stop-color="#f26a1b"/><stop offset="1" stop-color="#d2580e"/></linearGradient>
  <linearGradient id="eb-press-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9c6bf"/><stop offset="1" stop-color="#8f8c85"/></linearGradient>
  <linearGradient id="eb-shadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2c1d" stop-opacity=".22"/><stop offset="1" stop-color="#3a2c1d" stop-opacity="0"/></linearGradient>
</defs>`

const WS_OVERVIEW = {
  title: 'Общий план цеха',
  note: 'Маршрут дверцы: Раскрой → Кромка → Сверление → Сборка. Нажмите на участок, чтобы открыть крупный план.',
}

const KITCHEN_PANEL = {
  title: 'Готовая кухня',
  note: 'Одна дверца нижнего шкафа — и весь путь её производства. Нажмите «Смотреть весь процесс» или выберите участок.',
}

const LOCAL_DUR: Record<KView, number> = {
  kitchen: 1,
  workshop: 1.4,
  cut: 8.4,
  edge: 12.8,
  drill: 7.4,
  install: 12.4,
}

const wsPlaces = [
  'left-[13.4%] top-[63.9%]',
  'left-[27.2%] top-[35.3%]',
  'left-[43.4%] top-[35.5%]',
  'left-[60.4%] top-[43.5%]',
]

const mode = ref<Mode>('idle')
const playing = ref(false)
const t = ref(0)
const stationView = ref<KView | null>(null)
const stationId = ref<number | null>(null)
const stationLocal = ref(0)
const localPlaying = ref(false)
const doorOpen = ref(false)
const arrivedFromDoor = ref(false)
const reduced = ref(false)
const rIdx = ref(-1)
const narrow = ref(false)

const perimeterSvg = perimeterCardSvg()

const route = computed(() => routeAt(t.value))

const activeView = computed<KView>(() => {
  if (mode.value === 'station')
    return stationView.value ?? 'workshop'
  if (mode.value === 'route')
    return route.value.view

  return 'kitchen'
})

const activeLocal = computed(() => {
  if (mode.value === 'station')
    return stationLocal.value
  if (mode.value === 'route')
    return route.value.local
  if (mode.value === 'final')
    return 1

  return 0
})

const veil = computed(() => mode.value === 'route' && routeVeil(t.value))
const drillTable = computed(() => activeView.value === 'drill' && activeLocal.value >= 0.8)
const showCups = computed(() => activeView.value === 'drill' && activeLocal.value > 0.19 && activeLocal.value < 0.66 && !drillTable.value)
const showPerimeter = computed(() => activeView.value === 'edge' && activeLocal.value > 0.76)
const showHinge = computed(() => activeView.value === 'install' && activeLocal.value > 0.02 && activeLocal.value < 0.62)
const showCallout = computed(() => mode.value === 'idle')

const edgeRunning = computed(() => {
  if (activeView.value !== 'edge')
    return false
  if (mode.value === 'route')
    return playing.value
  if (mode.value === 'station')
    return localPlaying.value

  return false
})

const edgeStageSvg = computed(() => {
  const scene = edgeScene.value

  if (!scene)
    return ''
  const base = scene.stageCamera(2)
  const ov = scene.overviewCamera()
  const pressZoom = base.zoom * (narrow.value ? 1.45 : 1)
  const e = ease(range(activeLocal.value, 0.66, 0.86))
  const cam = {
    fx: base.fx + (ov.fx - base.fx) * e,
    fy: base.fy + (ov.fy - base.fy) * e,
    zoom: pressZoom + (ov.zoom - pressZoom) * e,
  }
  const transform = scene.cameraTransform(cam)
  const inner = `${EDGE_DEFS}<g transform="translate(0 20)"><g transform="${transform}">${scene.sceneBack()}${scene.sceneDynamic(edgeStateAt(activeLocal.value))}${scene.sceneFront(edgeRunning.value)}</g></g>`

  return wrapSvg(inner.replaceAll('eb-', 'keb-'))
})

watch(activeView, (view) => {
  if (view === 'edge' && !edgeScene.value)
    void import('../lib/edgeBandingScene').then((scene) => { edgeScene.value = scene })
})

const workshopOpts = computed(() => {
  let tx = WS_PARK[0]
  let ty = WS_PARK[1]
  let showBlank = false
  let pulse = 0
  let activeStation = -1

  if (mode.value === 'route' && route.value.view === 'workshop') {
    const seg = route.value

    if (seg.kind === 'intro') {
      tx = WS_STATIONS_POS[0]![0]
      ty = WS_STATIONS_POS[0]![1]
      showBlank = true
      pulse = 0.5 + 0.5 * Math.sin(seg.local * Math.PI * 2)
      activeStation = 0
    }
    else {
      const pos = wsTransferPos(seg.fromStation, seg.toStation, ease(seg.local))

      tx = pos[0]
      ty = pos[1]
      activeStation = seg.toStation
    }
  }
  else if (mode.value === 'station' && stationView.value === 'workshop') {
    showBlank = true
    pulse = 0.25
  }

  return { trolleyX: tx, trolleyY: ty, showBlank, pulse, activeStation }
})

const stageSvg = computed(() => {
  const v = activeView.value
  const l = activeLocal.value

  if (v === 'kitchen') {
    if (mode.value === 'final')
      return kitchenFinalSvg(doorOpen.value ? 40 : 0)
    if (mode.value === 'station')
      return kitchenFullSvg({ contour: 1, doorOpen: 0, highlight: true, hinges: false })
    if (mode.value === 'route') {
      const c = ease(range(l, 0.06, 0.5))

      return kitchenFullSvg({ contour: c, doorOpen: 0, highlight: c > 0.01, hinges: false })
    }

    return kitchenFullSvg({ contour: 0, doorOpen: 0, highlight: false, hinges: false })
  }
  if (v === 'workshop')
    return workshopFullSvg(workshopOpts.value)
  if (v === 'cut')
    return cutFullSvg(l)
  if (v === 'edge')
    return edgeStageSvg.value
  if (v === 'drill')
    return drillFullSvg(l)

  return installSvg(l)
})

const cupSvg = computed(() => (activeView.value === 'drill' ? cupCloseSvg(activeLocal.value) : ''))
const tableSvg = computed(() => (activeView.value === 'drill' ? drillTableSvg(activeLocal.value) : ''))
const hingeSvg = computed(() => (activeView.value === 'install' ? hingeCardSvg(activeLocal.value) : ''))

const wsActiveIndex = computed(() => {
  if (activeView.value !== 'workshop')
    return -1
  if (mode.value === 'route') {
    const seg = route.value

    if (seg.kind === 'intro')
      return 0
    if (seg.kind === 'transfer')
      return seg.toStation
  }

  return -1
})

const currentStationIndex = computed(() => {
  if (mode.value === 'station' && stationId.value !== null)
    return stationId.value
  if (mode.value === 'route') {
    const v = route.value.view

    if (v === 'workshop' || v === 'kitchen')
      return -1

    return K_STATIONS.findIndex(s => s.view === v)
  }

  return -1
})

const stationPanel = computed(() => {
  if (mode.value !== 'station')
    return null
  if (stationId.value !== null)
    return K_STATIONS[stationId.value] ?? null
  if (stationView.value === 'workshop')
    return WS_OVERVIEW
  if (stationView.value === 'kitchen')
    return KITCHEN_PANEL

  return null
})

const canReplay = computed(() => {
  if (mode.value !== 'station' || reduced.value)
    return false

  return stationView.value === 'cut' || stationView.value === 'edge' || stationView.value === 'drill' || stationView.value === 'install'
})

const caption = computed(() => {
  const v = activeView.value

  if (v === 'kitchen')
    return 'Готовая кухня'
  if (v === 'workshop')
    return 'Схема производства кухни'
  if (v === 'cut')
    return 'Вырезаем дверцу по размерам кухни'
  if (v === 'edge')
    return 'Закрываем открытый торец кромкой'
  if (v === 'drill')
    return 'Готовим места для петель'
  if (mode.value === 'route' && activeLocal.value > 0.92)
    return 'Готовая кухня'

  return 'Ставим петли и навешиваем дверцу'
})

const readout = computed(() => {
  if (reduced.value && rIdx.value >= 0)
    return `Кадр ${rIdx.value + 1} из ${REDUCED_FRAMES.length}`
  if (mode.value === 'route')
    return `Маршрут · ${Math.round((t.value / K_DURATION) * 100)}%`
  if (mode.value === 'station')
    return `Участок · ${Math.round(activeLocal.value * 100)}%`
  if (mode.value === 'final')
    return 'Финиш · кухня'

  return 'Начало · кухня'
})

const mainLabel = computed(() => {
  if (reduced.value) {
    if (mode.value === 'final' || rIdx.value >= REDUCED_FRAMES.length - 1)
      return 'Повторить'
    if (mode.value === 'idle' && rIdx.value < 0)
      return 'Смотреть весь процесс'

    return 'Следующий кадр'
  }
  if (mode.value === 'route')
    return playing.value ? 'Пауза' : 'Продолжить'
  if (mode.value === 'final')
    return 'Повторить'

  return 'Смотреть весь процесс'
})

let raf = 0
let lastTs = 0
let media: MediaQueryList | null = null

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
  if (mode.value === 'route' && playing.value) {
    t.value = Math.min(K_DURATION, t.value + dt)
    if (t.value >= K_DURATION) {
      enterFinal()

      return
    }
  }
  else if (mode.value === 'station' && localPlaying.value) {
    const dur = LOCAL_DUR[stationView.value ?? 'cut']

    stationLocal.value = Math.min(1, stationLocal.value + dt / dur)
    if (stationLocal.value >= 1) {
      localPlaying.value = false
      if (stationView.value === 'install' && !arrivedFromDoor.value) {
        enterFinal()

        return
      }
    }
  }
  if ((mode.value === 'route' && playing.value) || (mode.value === 'station' && localPlaying.value))
    raf = requestAnimationFrame(tick)
}

function stopLoop(): void {
  if (raf)
    cancelAnimationFrame(raf)
  raf = 0
}

function enterFinal(): void {
  stopLoop()
  mode.value = 'final'
  playing.value = false
  localPlaying.value = false
  t.value = K_DURATION
  stationView.value = null
  stationId.value = null
  doorOpen.value = false
  arrivedFromDoor.value = false
  if (reduced.value)
    rIdx.value = REDUCED_FRAMES.length - 1
}

function startRoute(): void {
  if (reduced.value) {
    stepReduced()

    return
  }
  mode.value = 'route'
  playing.value = true
  t.value = 0
  stationView.value = null
  stationId.value = null
  localPlaying.value = false
  doorOpen.value = false
  arrivedFromDoor.value = false
  rIdx.value = -1
  ensureLoop()
}

function toggleMain(): void {
  if (reduced.value) {
    stepReduced()

    return
  }
  if (mode.value === 'route') {
    playing.value = !playing.value
    if (playing.value)
      ensureLoop()

    return
  }
  startRoute()
}

function stepReduced(): void {
  if (mode.value === 'final' || rIdx.value >= REDUCED_FRAMES.length - 1) {
    mode.value = 'idle'
    rIdx.value = -1
    stationView.value = null
    stationId.value = null
    stationLocal.value = 0
    localPlaying.value = false
    doorOpen.value = false
    arrivedFromDoor.value = false
    t.value = 0

    return
  }
  rIdx.value += 1
  const frame = REDUCED_FRAMES[rIdx.value]!

  if (frame.kind === 'final') {
    enterFinal()

    return
  }
  mode.value = 'station'
  stationView.value = frame.view
  stationLocal.value = frame.local
  localPlaying.value = false
  arrivedFromDoor.value = false
  doorOpen.value = false
  stationId.value = frame.kind === 'station' && frame.station !== undefined ? frame.station : null
}

function openStation(i: number): void {
  const st = K_STATIONS[i]

  if (!st)
    return
  stopLoop()
  rIdx.value = -1
  mode.value = 'station'
  stationView.value = st.view
  stationId.value = i
  arrivedFromDoor.value = false
  doorOpen.value = false
  if (reduced.value) {
    stationLocal.value = st.frame
    localPlaying.value = false

    return
  }
  stationLocal.value = 0
  localPlaying.value = true
  ensureLoop()
}

function openOverview(): void {
  stopLoop()
  rIdx.value = -1
  mode.value = 'station'
  stationView.value = 'workshop'
  stationId.value = null
  stationLocal.value = 1
  localPlaying.value = false
  arrivedFromDoor.value = false
  doorOpen.value = false
}

function replayStation(): void {
  if (mode.value !== 'station' || stationView.value === 'workshop' || stationView.value === 'kitchen')
    return
  const idx = stationId.value
  const frame = idx !== null ? K_STATIONS[idx]?.frame ?? 0.4 : 0.4

  if (reduced.value) {
    stationLocal.value = frame
    localPlaying.value = false

    return
  }
  stationLocal.value = 0
  localPlaying.value = true
  ensureLoop()
}

function toggleDoor(): void {
  if (mode.value !== 'final')
    return
  doorOpen.value = !doorOpen.value
}

function jumpFromDoor(target: 'edge' | 'install'): void {
  if (mode.value !== 'final')
    return
  stopLoop()
  rIdx.value = -1
  mode.value = 'station'
  stationView.value = target
  stationId.value = target === 'edge' ? 1 : 3
  stationLocal.value = target === 'edge' ? 0.43 : 0.3
  localPlaying.value = false
  arrivedFromDoor.value = true
  doorOpen.value = false
}

function returnToDoor(): void {
  mode.value = 'final'
  stationView.value = null
  stationId.value = null
  localPlaying.value = false
  arrivedFromDoor.value = false
  doorOpen.value = true
  rIdx.value = reduced.value ? REDUCED_FRAMES.length - 1 : -1
}

function stationActive(i: number): boolean {
  return currentStationIndex.value === i
}

function onStageClick(e: MouseEvent): void {
  const target = e.target as HTMLElement | null

  if (target?.closest('button'))
    return
  if (mode.value === 'final')
    toggleDoor()
}

function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    if (mode.value === 'station') {
      if (arrivedFromDoor.value)
        returnToDoor()
      else
        openOverview()

      return
    }
    if (mode.value === 'final' && doorOpen.value) {
      doorOpen.value = false

      return
    }
  }
  const target = e.target as HTMLElement | null
  const tag = target?.tagName

  if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'A' || tag === 'TEXTAREA')
    return
  if (e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault()
    toggleMain()
  }
}

function onMediaChange(e: MediaQueryListEvent): void {
  reduced.value = e.matches
}

function updateNarrow(): void {
  narrow.value = window.innerWidth < 640
}

watch(reduced, (value) => {
  if (value) {
    playing.value = false
    localPlaying.value = false
    stopLoop()
    if (mode.value === 'route') {
      mode.value = 'station'
      const seg = route.value
      const station = K_STATIONS.findIndex(s => s.view === seg.view)

      stationView.value = seg.kind === 'transfer' ? 'workshop' : seg.view
      stationId.value = station === -1 ? null : station
      stationLocal.value = station === -1 ? 1 : K_STATIONS[station]?.frame ?? 0.4
      rIdx.value = -1
    }
  }
})

onMounted(() => {
  media = window.matchMedia('(prefers-reduced-motion: reduce)')
  reduced.value = media.matches
  media.addEventListener('change', onMediaChange)
  updateNarrow()
  window.addEventListener('resize', updateNarrow)
  if (props.autostart)
    startRoute()
})

onBeforeUnmount(() => {
  media?.removeEventListener('change', onMediaChange)
  window.removeEventListener('resize', updateNarrow)
  stopLoop()
})
</script>
