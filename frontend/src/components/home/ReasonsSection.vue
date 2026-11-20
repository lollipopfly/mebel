<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ home: Record<string, unknown> }>();
const reasons = computed(() =>
  [1, 2, 3, 4].map((n) => ({
    number: `0${n}`,
    title: props.home[`reason_${n}_title`],
    body: props.home[`reason_${n}_body`],
  })),
);
</script>
<template>
  <section class="section">
    <div class="wrap">
      <p class="eyebrow text-accent mb-5">Внимание к вашему дому</p>
      <div class="grid lg:grid-cols-[1fr_1fr] gap-12">
        <h2 class="display section-title">{{ home.reasons_title }}</h2>
        <div class="grid sm:grid-cols-2 gap-7">
          <div v-for="item in reasons" :key="item.number" class="border-t border-ink/20 pt-4">
            <span class="eyebrow text-accent">{{ item.number }}</span>
            <h3 class="font-display text-3xl font-bold mt-5">{{ item.title }}</h3>
            <p class="text-xs leading-6 text-muted mt-3">{{ item.body }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
