<script setup lang="ts">
import KeenSlider from 'keen-slider'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { srcsetFor } from '../lib/images'
import Icon from './Icon.vue'
import 'keen-slider/keen-slider.min.css'

const props = defineProps<{ images: { src: string, alt: string, caption?: string }[] }>()
const slider = ref<HTMLElement | null>(null)
const current = ref(0)
let instance: ReturnType<typeof KeenSlider> | undefined

onMounted(() => {
  if (slider.value && props.images.length > 1) {
    instance = new KeenSlider(slider.value, {
      slideChanged(s) { current.value = s.track.details.rel },
    })
  }
})

onBeforeUnmount(() => instance?.destroy())
</script>

<template>
  <div class="min-w-0">
    <div ref="slider" class="keen-slider overflow-hidden rounded-[1.5rem] bg-[#ddd5c8]">
      <figure v-for="(image, i) in images" :key="i" class="keen-slider__slide">
        <img :src="image.src" :srcset="srcsetFor(image.src)" sizes="(max-width: 767px) 100vw, 60vw" :alt="image.alt" width="1200" height="800" :loading="i ? 'lazy' : 'eager'" class="w-full aspect-[1.5] object-cover"><figcaption v-if="image.caption" class="bg-ink text-paper text-xs p-3">
          {{ image.caption }}
        </figcaption>
      </figure>
    </div>
    <div v-if="images.length > 1" class="flex justify-between items-center mt-4">
      <span class="text-xs text-muted">{{ current + 1 }} / {{ images.length }}</span><div class="flex gap-2">
        <button type="button" aria-label="Предыдущее фото" class="size-11 rounded-full border border-ink grid place-items-center" @click="instance?.prev()">
          <Icon name="arrow-left" />
        </button><button type="button" aria-label="Следующее фото" class="size-11 rounded-full border border-ink grid place-items-center" @click="instance?.next()">
          <Icon name="arrow-right" />
        </button>
      </div>
    </div>
  </div>
</template>
