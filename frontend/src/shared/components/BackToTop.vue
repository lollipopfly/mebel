<template>
  <Button
    :styling="overFooter ? 'ghost-light' : 'secondary'"
    size="icon"
    aria-label="Наверх"
    title="Наверх"
    :data-visible="visible ? '' : undefined"
    class-name="fixed z-30 right-[calc(20px+env(safe-area-inset-right))] bottom-[calc(20px+env(safe-area-inset-bottom))] invisible translate-y-3 opacity-0 shadow-sm pointer-events-none data-[visible]:visible data-[visible]:translate-y-0 data-[visible]:opacity-100 data-[visible]:pointer-events-auto motion-safe:active:scale-[.97] lg:right-[calc(28px+env(safe-area-inset-right))] lg:bottom-[calc(28px+env(safe-area-inset-bottom))]"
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
const overFooter = ref(false)

function updateVisibility() {
  visible.value = window.scrollY > 500
  const footer = document.querySelector('footer')

  overFooter.value = Boolean(footer && footer.getBoundingClientRect().top < window.innerHeight)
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
  window.addEventListener('resize', updateVisibility)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateVisibility)
  window.removeEventListener('resize', updateVisibility)
})
</script>
