<template>
  <div class="min-w-0">
    <div class="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-surface-soft">
      <img
        :src="images[active].src"
        :srcset="srcsetFor(images[active].src)"
        sizes="(min-width: 1200px) 54vw, 100vw"
        :alt="images[active].alt"
        width="1536"
        height="1024"
        fetchpriority="high"
        class="absolute inset-0 size-full object-cover"
      >
      <img
        v-if="incoming !== null"
        :src="images[incoming].src"
        :srcset="srcsetFor(images[incoming].src)"
        sizes="(min-width: 1200px) 54vw, 100vw"
        alt=""
        aria-hidden="true"
        width="1536"
        height="1024"
        class="absolute inset-0 size-full object-cover transition-opacity duration-[220ms] ease-gratto-reveal motion-reduce:transition-none"
        :class="fadeIn ? 'opacity-100' : 'opacity-0'"
      >
    </div>
    <div class="mt-3 flex items-center gap-2">
      <button
        v-for="(image, index) in images"
        :key="image.src"
        type="button"
        :aria-label="`Показать фото: ${image.label}`"
        :aria-pressed="(incoming ?? active) === index"
        :disabled="loading"
        class="rounded-lg border-2 p-0.5 transition-[border-color,transform] duration-[170ms] ease-gratto-quick motion-safe:active:scale-[.97] motion-reduce:transition-none disabled:opacity-60"
        :class="(incoming ?? active) === index ? 'border-accent' : 'border-line [@media(hover:hover)]:hover:border-control-border'"
        @click="select(index)"
      >
        <img :src="image.src" alt="" width="68" height="68" class="size-14 rounded-md object-cover min-[810px]:size-16">
      </button>
      <span class="ml-auto font-mono text-xs tracking-[.06em] text-muted">Кухни / шкафы</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { srcsetFor } from '../../../shared/lib/images'

const images = [
  { src: '/images/kitchen-hero.jpg', alt: 'Светлая кухня с деревянными фасадами и обеденным столом', label: 'Светлая кухня' },
  { src: '/images/kitchen-detail.jpg', alt: 'Кухня с рабочей поверхностью и открытыми полками', label: 'Детали кухни' },
  { src: '/images/wardrobe.jpg', alt: 'Шкаф по размерам помещения', label: 'Шкаф на заказ' },
]
const active = ref(0)
const incoming = ref<number | null>(null)
const fadeIn = ref(false)
const loading = ref(false)
let fadeTimer: ReturnType<typeof setTimeout> | undefined
let fadeFrame: number | undefined

onBeforeUnmount(() => {
  if (fadeTimer)
    clearTimeout(fadeTimer)
  if (fadeFrame)
    cancelAnimationFrame(fadeFrame)
})

function select(index: number) {
  if (index === active.value || loading.value)
    return
  loading.value = true
  const next = new Image()

  next.onload = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      active.value = index
      loading.value = false

      return
    }
    incoming.value = index
    fadeFrame = requestAnimationFrame(() => {
      fadeIn.value = true
      fadeTimer = setTimeout(() => {
        active.value = index
        incoming.value = null
        fadeIn.value = false
        loading.value = false
      }, 220)
    })
  }

  next.onerror = () => {
    loading.value = false
  }

  next.srcset = srcsetFor(images[index].src) || ''
  next.sizes = '(min-width: 1200px) 54vw, 100vw'
  next.src = images[index].src
}
</script>
