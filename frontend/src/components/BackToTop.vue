<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const visible = ref(false);

const updateVisibility = () => {
  visible.value = window.scrollY > 500;
};

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
};

onMounted(() => {
  updateVisibility();
  window.addEventListener('scroll', updateVisibility, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateVisibility);
});
</script>

<template>
  <button
    type="button"
    aria-label="Наверх"
    title="Наверх"
    :data-visible="visible ? '' : undefined"
    class="fixed z-30 right-[calc(20px+env(safe-area-inset-right))] bottom-[calc(20px+env(safe-area-inset-bottom))] grid size-[52px] translate-y-3 invisible cursor-pointer place-items-center rounded-full border border-ink bg-ink text-paper opacity-0 shadow-lg pointer-events-none transition-all duration-200 hover:border-accent hover:bg-accent data-[visible]:visible data-[visible]:translate-y-0 data-[visible]:opacity-100 data-[visible]:pointer-events-auto motion-reduce:transition-none md:right-[calc(32px+env(safe-area-inset-right))] md:bottom-[calc(32px+env(safe-area-inset-bottom))]"
    @click="scrollToTop"
  >
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <path d="M12 20V4m-6 6 6-6 6 6" />
    </svg>
  </button>
</template>
