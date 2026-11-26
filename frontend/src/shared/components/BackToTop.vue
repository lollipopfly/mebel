<template>
  <Button
    styling="outline"
    size="icon"
    aria-label="Наверх"
    title="Наверх"
    :data-visible="visible ? '' : undefined"
    class-name="fixed z-30 right-[calc(20px+env(safe-area-inset-right))] bottom-[calc(20px+env(safe-area-inset-bottom))] invisible translate-y-3 opacity-0 shadow-sm pointer-events-none data-[visible]:visible data-[visible]:translate-y-0 data-[visible]:opacity-100 data-[visible]:pointer-events-auto motion-safe:active:scale-[.97] min-[810px]:right-[calc(28px+env(safe-area-inset-right))] min-[810px]:bottom-[calc(28px+env(safe-area-inset-bottom))]"
    @click="scrollToTop"
  >
    <Icon name="arrow-up" :size="20" />
  </Button>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Button from './Button.vue'
import Icon from './Icon.vue'

const visible = ref(false)

function updateVisibility() {
  visible.value = window.scrollY > 500
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth',
  })
}

onMounted(() => {
  updateVisibility()
  window.addEventListener('scroll', updateVisibility, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateVisibility)
})
</script>
