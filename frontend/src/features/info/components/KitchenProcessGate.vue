<template>
  <component :is="figure" v-if="figure" :autostart="true" />
  <section
    v-else
    id="kitchen-process"
    class="flex flex-col gap-4 rounded-panel bg-surface p-5 sm:p-6 xl:p-8"
    aria-labelledby="kitchen-process-title"
  >
    <div class="relative overflow-hidden rounded-xl">
      <div class="relative aspect-[1320/720] w-full select-none">
        <div class="absolute inset-0 [&>astro-slot]:contents [&_svg]:block [&_svg]:h-full [&_svg]:w-full">
          <slot />
        </div>
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-x-3 gap-y-3">
      <Button styling="dark" size="md" :show-dot="false" :disabled="loading" @click="load">
        {{ loading ? 'Загрузка…' : 'Смотреть весь процесс' }}
      </Button>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import { ref, shallowRef } from 'vue'
import Button from '../../../shared/components/Button.vue'

const figure = shallowRef<Component | null>(null)
const loading = ref(false)

async function load(): Promise<void> {
  if (loading.value)
    return
  loading.value = true
  const module = await import('./KitchenProcessFigure.vue')

  figure.value = module.default
  loading.value = false
}
</script>
