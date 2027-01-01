<template>
  <div
    v-if="props.images.length"
    class="relative min-w-0"
    :class="props.images.length > 1 && 'lg:pl-22'"
  >
    <div
      ref="slider"
      class="keen-slider flex aspect-[16/9] overflow-hidden rounded-[20px] bg-surface-soft lg:aspect-[4/3]"
      :class="ready && '[@media(pointer:fine)]:cursor-grab [@media(pointer:fine)]:active:cursor-grabbing'"
    >
      <div v-for="(image, i) in props.images" :key="i" class="keen-slider__slide size-full shrink-0" :aria-hidden="current !== i">
        <Button
          aria-label="Открыть фото на весь экран"
          aria-haspopup="dialog"
          styling="ghost-light"
          size="icon"
          class-name="size-full! cursor-zoom-in rounded-none! border-0! focus-visible:-outline-offset-4 focus-visible:outline-white motion-safe:active:translate-y-0!"
          :tabindex="current === i ? 0 : -1"
          @click="openLightbox"
        >
          <img
            :src="image.src"
            :srcset="srcsetFor(image.src)"
            sizes="(min-width: 1280px) 58vw, (min-width: 1024px) 92vw, 100vw"
            :alt="image.alt"
            width="1200"
            height="675"
            :loading="i === 0 ? 'eager' : 'lazy'"
            :fetchpriority="i === 0 ? 'high' : undefined"
            draggable="false"
            class="size-full object-cover"
          >
        </Button>
      </div>
    </div>

    <div
      v-if="props.images.length > 1"
      class="hidden lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-18 lg:flex-col lg:gap-2 lg:overflow-y-auto lg:[scrollbar-width:thin]"
      role="group"
      aria-label="Выбор фотографии"
    >
      <button
        v-for="(image, i) in props.images"
        :key="i"
        type="button"
        :aria-label="`Показать фото ${i + 1}: ${image.caption || image.alt}`"
        :aria-pressed="current === i"
        :disabled="!ready"
        class="relative aspect-square w-full shrink-0 rounded-xl p-0 after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:transition-all after:duration-short after:ease-gratto-quick focus-visible:-outline-offset-2"
        :class="current === i ? 'after:border-2 after:border-brand' : 'after:border after:border-line [@media(hover:hover)]:hover:after:border-2 [@media(hover:hover)]:hover:after:border-brand'"
        @click="select(i)"
      >
        <img
          :src="image.src"
          :srcset="srcsetFor(image.src)"
          sizes="72px"
          alt=""
          width="72"
          height="72"
          loading="lazy"
          class="size-full rounded-xl object-cover"
        >
      </button>
    </div>

    <div
      v-if="props.images.length > 1"
      class="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center rounded-b-[20px] bg-linear-to-t from-black/65 to-transparent lg:hidden"
      role="group"
      aria-label="Выбор фотографии"
    >
      <button
        v-for="(image, i) in props.images"
        :key="i"
        type="button"
        :aria-label="`Показать фото ${i + 1}: ${image.caption || image.alt}`"
        :aria-pressed="current === i"
        :disabled="!ready"
        class="pointer-events-auto grid h-11 w-6 place-items-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
        @click="select(i)"
      >
        <span class="size-2 rounded-full transition-colors duration-short ease-gratto-quick motion-reduce:transition-none" :class="current === i ? 'bg-brand' : 'bg-white/55'" />
      </button>
    </div>
    <ProjectGalleryLightbox
      v-if="lightboxStart !== null"
      :images="props.images"
      :initial-index="lightboxStart"
      @close="closeLightbox"
    />
  </div>
  <div v-else class="grid aspect-[16/9] place-items-center rounded-[20px] bg-surface-soft p-6 text-sm text-muted lg:aspect-[4/3]">
    Фото пока нет.
  </div>
</template>

<script setup lang="ts">
import KeenSlider from 'keen-slider'
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import Button from '../../../shared/components/Button.vue'
import { srcsetFor } from '../../../shared/lib/images'
import ProjectGalleryLightbox from './ProjectGalleryLightbox.vue'
import 'keen-slider/keen-slider.min.css'

interface Props {
  images: { src: string, alt: string, caption?: string | null }[]
}

const props = defineProps<Props>()
const slider = ref<HTMLElement | null>(null)
const current = ref(0)
const ready = ref(false)
const lightboxStart = ref<number | null>(null)
let instance: ReturnType<typeof KeenSlider> | undefined

onMounted(() => {
  if (!slider.value || props.images.length < 2)
    return

  instance = new KeenSlider(slider.value, {
    loop: true,
    defaultAnimation: { duration: 300 },
    breakpoints: {
      '(prefers-reduced-motion: reduce)': { defaultAnimation: { duration: 0 } },
    },
    slideChanged(keen) {
      current.value = keen.track.details.rel
    },
    dragEnded(keen) {
      const target = keen.animator.targetIdx

      if (keen.options.defaultAnimation?.duration === 0 && target !== null) {
        keen.animator.stop()
        keen.moveToIdx(target, true)
      }
    },
  })

  ready.value = true
})

onBeforeUnmount(() => instance?.destroy())

function select(index: number) {
  instance?.moveToIdx(index)
}

function openLightbox() {
  lightboxStart.value = current.value
}

async function closeLightbox(index: number) {
  instance?.moveToIdx(index, false, { duration: 0 })
  lightboxStart.value = null
  await nextTick()
  slider.value?.querySelectorAll<HTMLButtonElement>('button')[index]?.focus({ preventScroll: true })
}
</script>
