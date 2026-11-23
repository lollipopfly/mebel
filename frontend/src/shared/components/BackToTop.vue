<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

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

<template>
  <button
    type="button"
    aria-label="Наверх"
    title="Наверх"
    :data-visible="visible ? '' : undefined"
    class="fixed z-30 right-[calc(20px+env(safe-area-inset-right))] bottom-[calc(20px+env(safe-area-inset-bottom))] invisible flex min-h-12 translate-y-3 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-control-border bg-surface px-5 text-sm font-semibold text-ink opacity-0 pointer-events-none transition-all duration-200 hover:border-accent hover:bg-surface-soft data-[visible]:visible data-[visible]:translate-y-0 data-[visible]:opacity-100 data-[visible]:pointer-events-auto motion-reduce:transition-none min-[810px]:right-[calc(28px+env(safe-area-inset-right))] min-[810px]:bottom-[calc(28px+env(safe-area-inset-bottom))]"
    @click="scrollToTop"
  >
    <span aria-hidden="true" class="size-1.5 rounded-full bg-accent" />
    Наверх
  </button>
</template>
