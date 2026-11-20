<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ home: Record<string, unknown> }>();
const materials = computed(() =>
  [1, 2, 3].map((n) => ({
    number: `0${n}`,
    title: props.home[`material_${n}_title`],
    body: props.home[`material_${n}_body`],
  })),
);
</script>
<template>
  <section class="section">
    <div class="wrap grid lg:grid-cols-2 gap-16">
      <div>
        <p class="eyebrow text-accent mb-4">Материалы и фурнитура</p>
        <h2 class="display section-title">{{ home.materials_title }}</h2>
      </div>
      <div class="grid gap-0 border-t border-ink/20">
        <div
          v-for="item in materials"
          :key="item.number"
          class="grid grid-cols-[2rem_1fr] gap-4 border-b border-ink/20 py-6"
        >
          <span class="eyebrow text-accent">{{ item.number }}</span>
          <div>
            <h3 class="font-display text-3xl font-bold">{{ item.title }}</h3>
            <p class="text-sm text-muted leading-7 mt-2">{{ item.body }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
