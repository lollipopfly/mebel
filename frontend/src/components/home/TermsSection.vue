<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ home: Record<string, unknown>; terms: Record<string, unknown> }>();
const items = computed(() => [
  ['Замер', props.terms.measurement],
  ['Срок', props.terms.lead_time],
  ['Оплата', props.terms.payment],
  ['Гарантия', props.terms.warranty],
]);
</script>
<template>
  <section class="section bg-ink text-paper">
    <div class="wrap">
      <p class="eyebrow text-accent mb-4">Условия заказа</p>
      <h2 class="display section-title mb-10">{{ home.terms_title }}</h2>
      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="item in items" :key="String(item[0])" class="border-t border-white/25 pt-5">
          <h3 class="font-display text-3xl font-bold">{{ item[0] }}</h3>
          <p class="text-xs leading-6 text-stone-400 mt-3">{{ item[1] }}</p>
        </div>
      </div>
      <p class="text-sm text-stone-400 mt-10 max-w-2xl">{{ terms.delivery }}</p>
      <div class="flex gap-3 mt-7">
        <a href="/zamer/" class="pill">Подробнее о замере</a
        ><a href="/dostavka-i-sborka/" class="pill ghost !text-paper !border-paper"
          >Доставка и сборка</a
        >
      </div>
    </div>
  </section>
</template>
