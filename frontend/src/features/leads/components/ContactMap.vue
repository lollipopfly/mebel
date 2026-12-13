<template>
  <div
    ref="rootElement"
    class="relative h-[500px] w-full overflow-hidden bg-surface-soft"
    :aria-busy="!loaded"
  >
    <iframe
      v-if="loaded"
      :src="widgetUrl"
      :title="props.title"
      class="block size-full border-0"
      sandbox="allow-same-origin allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
    />
    <p
      v-else
      class="absolute inset-0 grid place-items-center px-6 text-center font-mono text-xs uppercase tracking-[.06em] text-muted"
    >
      Карта загрузится при прокрутке
    </p>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

interface Props {
  title: string
}

const props = defineProps<Props>()
const widgetUrl = 'https://platform.2gis.ru/api/map-constructor/widget?id=b970bd27-6f11-4d9e-9e4c-54ac8bdb8079'
const rootElement = ref<HTMLDivElement | null>(null)
const loaded = ref(false)

let observer: IntersectionObserver | null = null

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined' || !rootElement.value) {
    loaded.value = true

    return
  }

  observer = new IntersectionObserver((entries) => {
    if (!entries.some(entry => entry.isIntersecting))
      return

    observer?.disconnect()
    observer = null
    loaded.value = true
  }, { rootMargin: '200px 0px' })

  observer.observe(rootElement.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>
