<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="name === 'phone' ? 1.75 : 1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path v-if="name === 'arrow-up-right'" d="M5 19 19 5M8 5h11v11" />
    <path v-else-if="name === 'arrow-right'" d="M4 12h16m-6-6 6 6-6 6" />
    <path v-else-if="name === 'arrow-left'" d="M20 12H4m6-6-6 6 6 6" />
    <path v-else-if="name === 'arrow-up'" d="M12 19V5m-7 7 7-7 7 7" />
    <path v-else-if="name === 'menu'" d="M3 7h18M3 12h18M3 17h18" />
    <path v-else-if="name === 'close'" d="M5 5l14 14M19 5 5 19" />
    <path v-else-if="name === 'phone'" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    <path v-else-if="name === 'upload'" d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4" />
    <path v-else-if="name === 'check'" d="m5 12 4 4L19 6" />
    <path v-else-if="name === 'chevron-down'" d="m6 9 6 6 6-6" />
    <path v-else d="M4 7h16v10H4zM8 7v3m4-3v2m4-2v3" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  name: 'arrow-up' | 'arrow-up-right' | 'arrow-right' | 'arrow-left' | 'menu' | 'close' | 'phone' | 'upload' | 'ruler' | 'check' | 'chevron-down'
  size?: number
}>(), { size: 18 })
</script>
