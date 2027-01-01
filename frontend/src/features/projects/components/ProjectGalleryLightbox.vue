<template>
  <dialog
    ref="dialog"
    aria-label="Фотографии проекта"
    class="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-black text-white"
    @cancel.prevent="close"
    @keydown.left.prevent="instance?.prev()"
    @keydown.right.prevent="instance?.next()"
  >
    <div class="grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-2 p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] md:gap-4 md:p-5">
      <div class="flex justify-end">
        <Button autofocus styling="ghost-light" size="icon" aria-label="Закрыть галерею" @click="close">
          <Icon name="close" />
        </Button>
      </div>
      <div ref="slider" class="keen-slider flex min-h-0 overflow-hidden">
        <div
          v-for="(image, index) in props.images"
          :key="index"
          class="keen-slider__slide h-full w-full shrink-0"
          :aria-hidden="index !== current"
        >
          <img
            :src="image.src"
            :srcset="srcsetFor(image.src)"
            sizes="100vw"
            :alt="image.alt"
            :loading="index === props.initialIndex ? 'eager' : 'lazy'"
            draggable="false"
            class="size-full object-contain"
          >
        </div>
      </div>
      <div v-if="props.images.length > 1" class="flex items-center justify-center gap-4">
        <Button styling="ghost-light" size="icon" aria-label="Предыдущее фото" @click="instance?.prev()">
          <Icon name="arrow-left" />
        </Button>
        <span aria-live="polite" class="min-w-16 text-center text-sm tabular-nums">{{ current + 1 }} / {{ props.images.length }}</span>
        <Button styling="ghost-light" size="icon" aria-label="Следующее фото" @click="instance?.next()">
          <Icon name="arrow-right" />
        </Button>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import KeenSlider from 'keen-slider'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Button from '../../../shared/components/Button.vue'
import Icon from '../../../shared/components/Icon.vue'
import { srcsetFor } from '../../../shared/lib/images'

interface Props {
  images: { src: string, alt: string }[]
  initialIndex: number
}

const props = defineProps<Props>()
const emit = defineEmits<{ close: [index: number] }>()
const dialog = ref<HTMLDialogElement | null>(null)
const slider = ref<HTMLElement | null>(null)
const current = ref(props.initialIndex)
let instance: ReturnType<typeof KeenSlider> | undefined
let ownsScrollLock = false

onMounted(() => {
  dialog.value?.showModal()
  const root = document.documentElement

  ownsScrollLock = !root.classList.contains('overflow-hidden')
  root.classList.add('overflow-hidden')

  if (!slider.value || props.images.length < 2)
    return

  instance = new KeenSlider(slider.value, {
    initial: props.initialIndex,
    loop: true,
    defaultAnimation: { duration: 300 },
    breakpoints: {
      '(prefers-reduced-motion: reduce)': { defaultAnimation: { duration: 0 } },
    },
    slideChanged(keen) {
      current.value = keen.track.details.rel
    },
  })
})

onBeforeUnmount(() => {
  instance?.destroy()
  dialog.value?.close()
  if (ownsScrollLock)
    document.documentElement.classList.remove('overflow-hidden')
})

function close() {
  dialog.value?.close()
  emit('close', current.value)
}
</script>
