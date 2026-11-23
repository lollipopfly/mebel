<script setup lang="ts">
import KeenSlider from 'keen-slider'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { srcsetFor } from '../lib/images'
import Icon from './Icon.vue'
import 'keen-slider/keen-slider.min.css'

const props = defineProps<{ images: { src: string, alt: string, caption?: string }[] }>()
const slider = ref<HTMLElement | null>(null)
const current = ref(0)
const ready = ref(false)
let instance: ReturnType<typeof KeenSlider> | undefined

onMounted(() => {
  if (slider.value && props.images.length > 1) {
    instance = new KeenSlider(slider.value, {
      slideChanged(s) { current.value = s.track.details.rel },
    })

    ready.value = true
  }
})

onBeforeUnmount(() => instance?.destroy())

function select(index: number) {
  if (!instance || index < 0 || index >= props.images.length)
    return

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  instance.moveToIdx(index, false, reduceMotion ? { duration: 0 } : undefined)
}
</script>

<template>
  <div v-if="images.length" class="min-w-0" role="group" aria-label="Галерея">
    <div ref="slider" class="keen-slider overflow-hidden rounded-[18px] bg-surface-soft">
      <div v-for="(image, i) in images" :key="i" class="keen-slider__slide shrink-0" :aria-hidden="current !== i">
        <img
          :src="image.src"
          :srcset="srcsetFor(image.src)"
          sizes="(min-width: 1360px) 778px, (min-width: 1200px) 60vw, 100vw"
          :alt="image.alt"
          width="1200"
          height="900"
          :loading="i ? 'lazy' : 'eager'"
          :fetchpriority="i ? undefined : 'high'"
          class="aspect-[4/3] w-full object-cover"
        >
      </div>
    </div>
    <div v-if="images.length > 1" class="mt-4 flex flex-wrap items-start justify-between gap-3">
      <div class="flex flex-wrap gap-2" role="group" aria-label="Выбор фотографии">
        <button
          v-for="(image, i) in images"
          :key="i"
          type="button"
          :aria-label="`Показать фото ${i + 1}: ${image.caption || image.alt}`"
          :aria-pressed="current === i"
          :disabled="!ready"
          class="rounded-xl border-2 p-0.5 enabled:hover:border-accent"
          :class="current === i ? 'border-accent' : 'border-line'"
          @click="select(i)"
        >
          <img :src="image.src" :srcset="srcsetFor(image.src)" sizes="64px" alt="" width="64" height="64" loading="lazy" class="size-12 rounded-lg object-cover min-[810px]:size-14">
        </button>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <span class="mr-1 font-mono text-xs text-muted" aria-live="polite">{{ current + 1 }} / {{ images.length }}</span>
        <button type="button" aria-label="Предыдущее фото" :disabled="!ready" :aria-disabled="current === 0" class="grid size-11 place-items-center rounded-full border border-control-border bg-surface hover:border-accent hover:text-accent aria-disabled:opacity-45 disabled:opacity-45" @click="select(current - 1)">
          <Icon name="arrow-left" />
        </button>
        <button type="button" aria-label="Следующее фото" :disabled="!ready" :aria-disabled="current === images.length - 1" class="grid size-11 place-items-center rounded-full border border-control-border bg-surface hover:border-accent hover:text-accent aria-disabled:opacity-45 disabled:opacity-45" @click="select(current + 1)">
          <Icon name="arrow-right" />
        </button>
      </div>
    </div>
    <p v-if="images.some(image => image.caption)" class="mt-3 min-h-5 text-sm leading-5 text-muted">
      {{ images[current]?.caption }}
    </p>
  </div>
  <p v-else class="grid min-h-48 place-items-center rounded-[18px] bg-surface-soft p-5 text-sm text-muted">
    Фото пока нет.
  </p>
</template>
