<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-short ease-gratto-reveal motion-reduce:transition-none"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-short ease-gratto-quick motion-reduce:transition-none"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="props.open"
        class="fixed inset-0 z-[90] bg-ink/55 backdrop-blur-[2px]"
        aria-hidden="true"
        @click="close"
      />
    </Transition>
    <Transition
      enter-active-class="transition-[opacity,transform] duration-short ease-gratto-reveal motion-reduce:transition-none"
      enter-from-class="translate-y-full opacity-0 md:translate-y-0 md:scale-95"
      enter-to-class="translate-y-0 opacity-100 md:scale-100"
      leave-active-class="transition-[opacity,transform] duration-short ease-gratto-quick motion-reduce:transition-none"
      leave-from-class="translate-y-0 opacity-100 md:scale-100"
      leave-to-class="translate-y-full opacity-0 md:translate-y-0 md:scale-95"
    >
      <div
        v-if="props.open"
        class="pointer-events-none fixed inset-0 z-[91] flex items-end justify-center md:items-center md:p-6"
      >
        <section
          ref="dialog"
          data-modal-dialog
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          :aria-describedby="props.description ? descriptionId : undefined"
          tabindex="-1"
          class="pointer-events-auto relative max-h-[calc(100svh-16px)] w-full max-w-[680px] overflow-y-auto overscroll-contain rounded-t-panel border px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3 text-ink shadow-2xl outline-none transition-colors duration-short motion-reduce:transition-none md:max-h-[calc(100svh-48px)] md:rounded-panel md:p-8"
          :class="props.tone === 'success'
            ? 'border-success/25 bg-surface'
            : 'border-line bg-surface'"
          @click.stop
          @keydown="onKeydown"
        >
          <div
            ref="dragArea"
            class="mx-auto -mb-2 flex h-11 w-20 touch-none cursor-grab items-center justify-center md:hidden"
            aria-hidden="true"
            @pointerdown="startSwipe"
            @pointermove="moveSwipe"
            @pointerup="finishSwipe"
            @pointercancel="finishSwipe"
          >
            <div class="h-1 w-8 rounded-full bg-control-border" />
          </div>
          <div class="relative pb-2 pr-14">
            <button
              type="button"
              class="absolute right-0 top-0 flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors duration-short focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [@media(hover:hover)]:hover:border-accent [@media(hover:hover)]:hover:text-accent motion-reduce:transition-none"
              :aria-label="props.closeLabel"
              @click="close"
            >
              <Icon name="close" :size="20" class="size-4 md:size-5" />
            </button>
            <div class="flex items-start gap-3">
              <span
                v-if="props.titleIcon === 'success'"
                class="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-success text-on-dark"
                aria-hidden="true"
              >
                <Icon name="check" :size="20" />
              </span>
              <div class="min-w-0">
                <h3
                  :id="titleId"
                  class="text-balance font-display text-[24px] font-medium leading-[1.1] tracking-[-.03em] text-[#1d1d1b] md:text-[30px]"
                >
                  {{ props.title }}
                </h3>
                <HighlightNote
                  v-if="props.description && props.descriptionEmphasis"
                  :id="descriptionId"
                  :text="props.description"
                  class="mt-3"
                />
                <p v-else-if="props.description" :id="descriptionId" class="mt-2 text-sm leading-6 text-muted">
                  {{ props.description }}
                </p>
              </div>
            </div>
          </div>
          <slot />
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import HighlightNote from './HighlightNote.vue'
import Icon from './Icon.vue'

interface Props {
  open: boolean
  title: string
  description?: string
  descriptionEmphasis?: boolean
  closeLabel?: string
  tone?: 'default' | 'success'
  titleIcon?: 'success'
  backgroundSelector?: string
}

const props = withDefaults(defineProps<Props>(), {
  description: undefined,
  descriptionEmphasis: false,
  closeLabel: 'Закрыть окно',
  tone: 'default',
  titleIcon: undefined,
  backgroundSelector: '#site-shell',
})
const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const titleId = useId()
const descriptionId = useId()
const dialog = ref<HTMLElement | null>(null)
const dragArea = ref<HTMLElement | null>(null)
let previousFocus: HTMLElement | null = null
let scrollLocked = false
let backgroundTarget: HTMLElement | null = null
let backgroundWasInert = false
let backgroundAriaHidden: string | null = null
let swipeAnimation: Animation | null = null
let swipePointerId: number | null = null
let swipeStartY = 0
let swipeHeight = 0
let swipeActive = false

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function lockPage() {
  if (scrollLocked)
    return

  document.documentElement.classList.add('overflow-hidden')
  scrollLocked = true
}

function unlockPage() {
  if (!scrollLocked)
    return

  document.documentElement.classList.remove('overflow-hidden')
  scrollLocked = false
}

function lockBackground() {
  backgroundTarget = document.querySelector<HTMLElement>(props.backgroundSelector)

  if (!backgroundTarget)
    return

  backgroundWasInert = backgroundTarget.hasAttribute('inert')
  backgroundAriaHidden = backgroundTarget.getAttribute('aria-hidden')
  backgroundTarget.setAttribute('inert', '')
  backgroundTarget.setAttribute('aria-hidden', 'true')
}

function unlockBackground() {
  if (!backgroundTarget)
    return

  if (!backgroundWasInert)
    backgroundTarget.removeAttribute('inert')

  if (backgroundAriaHidden === null)
    backgroundTarget.removeAttribute('aria-hidden')
  else
    backgroundTarget.setAttribute('aria-hidden', backgroundAriaHidden)

  backgroundTarget = null
  backgroundAriaHidden = null
  backgroundWasInert = false
}

function isMobileSheet() {
  return window.matchMedia('(max-width: 767px)').matches
}

function startSwipe(event: PointerEvent) {
  if (!isMobileSheet() || !dialog.value)
    return

  if (event.pointerType === 'mouse' && event.button !== 0)
    return

  const height = dialog.value.getBoundingClientRect().height

  if (height <= 0)
    return

  swipeAnimation?.cancel()
  swipeActive = true
  swipePointerId = event.pointerId
  swipeStartY = event.clientY
  swipeHeight = height
  dragArea.value?.setPointerCapture(event.pointerId)
  swipeAnimation = dialog.value.animate([
    { transform: 'translateY(0)', opacity: 1 },
    { transform: `translateY(${height}px)`, opacity: 0.2 },
  ], {
    duration: 1000,
    easing: 'linear',
    fill: 'both',
  })

  swipeAnimation.pause()
  swipeAnimation.currentTime = 0
  event.preventDefault()
}

function moveSwipe(event: PointerEvent) {
  if (!swipeActive || event.pointerId !== swipePointerId || !swipeAnimation)
    return

  const offset = Math.max(0, event.clientY - swipeStartY)
  const progress = Math.min(1, offset / swipeHeight)

  swipeAnimation.currentTime = progress * 1000
  event.preventDefault()
}

function finishSwipe(event: PointerEvent) {
  if (!swipeActive || event.pointerId !== swipePointerId)
    return

  swipeActive = false

  if (dragArea.value?.hasPointerCapture(event.pointerId))
    dragArea.value.releasePointerCapture(event.pointerId)

  swipePointerId = null

  if (!swipeAnimation)
    return

  const current = Number(swipeAnimation.currentTime || 0)
  const shouldClose = current / 1000 >= 0.22
  const distance = shouldClose ? 1000 - current : current
  const animation = swipeAnimation
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduceMotion || distance < 1) {
    completeSwipe(animation, shouldClose)

    return
  }

  animation.playbackRate = (distance / 180) * (shouldClose ? 1 : -1)
  animation.play()
  animation.finished
    .then(() => completeSwipe(animation, shouldClose))
    .catch(() => {})
}

function completeSwipe(animation: Animation, shouldClose: boolean) {
  if (swipeAnimation !== animation)
    return

  if (shouldClose) {
    swipeAnimation = null
    emit('update:open', false)

    return
  }

  animation.cancel()
  swipeAnimation = null
}

function close() {
  swipeAnimation?.cancel()
  swipeAnimation = null
  emit('update:open', false)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()

    return
  }

  if (event.key !== 'Tab' || !dialog.value)
    return

  const focusable = Array.from(dialog.value.querySelectorAll<HTMLElement>(focusableSelector))
    .filter(element => !element.hasAttribute('disabled') && element.getClientRects().length > 0)

  if (!focusable.length) {
    event.preventDefault()
    dialog.value.focus()

    return
  }

  const first = focusable.at(0)
  const last = focusable.at(-1)

  if (!first || !last)
    return

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(() => props.open, async (open) => {
  if (open) {
    previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null

    lockPage()
    await nextTick()
    dialog.value?.focus()
    lockBackground()

    return
  }

  unlockPage()
  unlockBackground()
  await nextTick()
  previousFocus?.focus()
  previousFocus = null
})

onBeforeUnmount(() => {
  swipeAnimation?.cancel()
  unlockPage()
  unlockBackground()
})
</script>
