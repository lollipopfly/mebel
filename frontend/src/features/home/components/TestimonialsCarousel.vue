<template>
  <div
    class="min-w-0"
    role="region"
    aria-roledescription="карусель"
    aria-label="Отзывы клиентов"
  >
    <div class="relative">
      <div
        id="home-testimonials-track"
        ref="slider"
        class="keen-slider flex overflow-hidden"
        :class="!ready && 'gap-4 lg:gap-5 xl:gap-6'"
        aria-live="off"
      >
        <div
          v-for="(review, index) in props.reviews"
          :key="review.id"
          class="keen-slider__slide flex h-auto min-w-0 shrink-0"
          :class="!ready && (props.reviews.length > 1 ? 'basis-full lg:basis-[calc((100%-20px)/2)] xl:basis-[calc((100%-48px)/3)]' : 'basis-full')"
          role="group"
          aria-roledescription="слайд"
          :aria-label="`${index + 1} из ${props.reviews.length}`"
        >
          <figure class="flex min-h-[320px] w-full flex-col rounded-panel bg-white p-6 xl:min-h-[340px] xl:p-8">
            <div class="flex items-center gap-4">
              <div class="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-surface-soft text-base font-semibold text-ink ring-1 ring-line/80">
                <img
                  v-if="review.avatar"
                  :src="review.avatar"
                  :srcset="srcsetFor(review.avatar)"
                  sizes="56px"
                  alt=""
                  width="56"
                  height="56"
                  loading="lazy"
                  class="size-full object-cover"
                >
                <span v-else aria-hidden="true">{{ initials(review.author) }}</span>
              </div>
              <figcaption class="min-w-0">
                <p class="truncate text-lg font-semibold leading-6 text-ink">
                  {{ review.author }}
                </p>
                <p class="mt-0 truncate text-sm leading-5 text-muted">
                  {{ review.city || review.subject }}{{ props.isDemo ? ' · демо' : '' }}
                </p>
              </figcaption>
            </div>

            <div class="mt-6 flex items-center gap-2 text-star" role="img" :aria-label="`Оценка ${review.rating} из 5`">
              <svg
                v-for="star in 5"
                :key="star"
                viewBox="0 0 20 20"
                class="size-4"
                :class="star <= review.rating ? 'text-star' : 'text-line'"
                :fill="star <= review.rating ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="1.2"
                aria-hidden="true"
              >
                <path d="m10 1.7 2.47 5.01 5.53.8-4 3.9.94 5.51L10 14.31l-4.94 2.61L6 11.41l-4-3.9 5.53-.8L10 1.7Z" />
              </svg>
            </div>

            <blockquote class="mt-6 flex-1 text-base leading-[1.65] text-ink xl:text-lg">
              «{{ review.body }}»
            </blockquote>
          </figure>
        </div>
      </div>

      <TestimonialsNavButton
        direction="previous"
        controls="home-testimonials-track"
        :disabled="!ready"
        @click="moveBy(-1)"
      />

      <TestimonialsNavButton
        direction="next"
        controls="home-testimonials-track"
        :disabled="!ready"
        @click="moveBy(1)"
      />
    </div>

    <div class="mt-6 flex flex-wrap items-center justify-center gap-2 2xl:hidden" role="group" aria-label="Выбор отзыва">
      <button
        v-for="(review, index) in props.reviews"
        :key="review.id"
        type="button"
        :aria-label="`Показать отзыв ${review.author}`"
        :aria-pressed="current === index"
        :disabled="!ready || props.reviews.length < 2"
        class="grid size-11 place-items-center rounded-full disabled:cursor-default"
        @click="select(index)"
      >
        <span
          class="h-1.5 rounded-full transition-[width,background-color] duration-short ease-gratto-quick motion-reduce:transition-none"
          :class="current === index ? 'w-6 bg-brand' : 'w-1.5 bg-control-border/60'"
        />
      </button>
      <span class="sr-only" aria-live="polite">
        Отзыв {{ current + 1 }} из {{ props.reviews.length }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Review } from '../../../shared/api/content'
import KeenSlider from 'keen-slider'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { srcsetFor } from '../../../shared/lib/images'
import TestimonialsNavButton from './TestimonialsNavButton.vue'
import 'keen-slider/keen-slider.min.css'

interface Props {
  reviews: Review[]
  isDemo: boolean
}

const props = defineProps<Props>()
const slider = ref<HTMLElement | null>(null)
const current = ref(0)
const ready = ref(false)
let instance: ReturnType<typeof KeenSlider> | undefined

onMounted(() => {
  if (!slider.value || props.reviews.length < 2)
    return

  instance = new KeenSlider(slider.value, {
    loop: true,
    slides: {
      perView: 1,
      spacing: 16,
    },
    breakpoints: {
      '(min-width: 1024px)': {
        slides: {
          perView: 2,
          spacing: 20,
        },
      },
      '(min-width: 1280px)': {
        slides: {
          perView: 3,
          spacing: 24,
        },
      },
    },
    created() {
      ready.value = true
    },
    slideChanged(keen) {
      current.value = keen.track.details.rel
    },
  })
})

onBeforeUnmount(() => instance?.destroy())

function initials(author: string) {
  return author
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()
}

function select(index: number) {
  if (!instance)
    return

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  instance.moveToIdx(index, false, reduceMotion ? { duration: 0 } : undefined)
}

function moveBy(offset: number) {
  if (!instance)
    return

  const nextIndex = (current.value + offset + props.reviews.length) % props.reviews.length

  select(nextIndex)
}
</script>
