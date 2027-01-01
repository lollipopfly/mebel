<template>
  <div ref="preview" aria-hidden="true" class="pointer-events-none absolute inset-0">
    <video
      v-if="canPreview"
      ref="video"
      muted
      playsinline
      preload="none"
      class="absolute inset-0 size-full object-cover"
      :class="{ 'opacity-0': !showVideo }"
      @error="stopPreview"
    />
    <div v-if="loading" class="absolute inset-0 grid place-items-center">
      <span class="grid size-10 place-items-center rounded-full bg-dark/70">
        <LoadingSpinner />
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import LoadingSpinner from './LoadingSpinner.vue'

interface Props {
  src: string
}

const props = defineProps<Props>()
const preview = ref<HTMLElement | null>(null)
const video = ref<HTMLVideoElement | null>(null)
const canPreview = ref(false)
const loading = ref(false)
const showVideo = ref(false)
let card: HTMLElement | null = null
let previewMedia: MediaQueryList | null = null
let playbackAttempt = 0
let frameCallback: number | null = null

async function startPreview(event: PointerEvent) {
  const element = video.value

  if (!element || event.pointerType !== 'mouse' || !previewMedia?.matches)
    return

  const attempt = ++playbackAttempt

  loading.value = true
  element.muted = true
  if (!element.hasAttribute('src') || element.error)
    element.src = props.src

  const revealVideo = () => {
    frameCallback = null
    if (attempt === playbackAttempt) {
      showVideo.value = true
      loading.value = false
    }
  }

  if (typeof element.requestVideoFrameCallback === 'function')
    frameCallback = element.requestVideoFrameCallback(revealVideo)

  try {
    await element.play()
    if (attempt === playbackAttempt && typeof element.requestVideoFrameCallback !== 'function')
      revealVideo()
  }
  catch {
    if (attempt === playbackAttempt)
      stopPreview()
  }
}

function stopPreview() {
  playbackAttempt++
  loading.value = false
  showVideo.value = false

  const element = video.value

  if (!element)
    return

  if (frameCallback !== null) {
    element.cancelVideoFrameCallback(frameCallback)
    frameCallback = null
  }
  element.pause()
  if (element.readyState >= HTMLMediaElement.HAVE_METADATA)
    element.currentTime = 0
}

function releasePreview() {
  stopPreview()

  const element = video.value

  if (element?.hasAttribute('src')) {
    element.removeAttribute('src')
    element.load()
  }
}

function onPreviewMediaChange(event: MediaQueryListEvent) {
  canPreview.value = event.matches
  if (!event.matches)
    releasePreview()
}

onMounted(() => {
  card = preview.value?.closest<HTMLElement>('[data-project-preview-card]') ?? null
  previewMedia = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  canPreview.value = previewMedia.matches
  card?.addEventListener('pointerenter', startPreview)
  card?.addEventListener('pointerleave', stopPreview)
  card?.addEventListener('pointercancel', stopPreview)
  previewMedia.addEventListener('change', onPreviewMediaChange)
})

onBeforeUnmount(() => {
  card?.removeEventListener('pointerenter', startPreview)
  card?.removeEventListener('pointerleave', stopPreview)
  card?.removeEventListener('pointercancel', stopPreview)
  previewMedia?.removeEventListener('change', onPreviewMediaChange)
  releasePreview()
})
</script>
