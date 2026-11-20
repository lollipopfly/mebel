<script setup lang="ts">
import type { Page } from '../../lib/api';
import Icon from '../Icon.vue';
defineProps<{ siblings: Page[] }>();
</script>
<template>
  <section v-if="siblings.length" class="section bg-ink text-paper">
    <div class="wrap">
      <p class="eyebrow text-accent mb-4">Выберите решение</p>
      <h2 class="display section-title mb-10">По форме и задаче</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <a
          v-for="(sibling, i) in siblings"
          :key="sibling.path"
          :href="sibling.path"
          class="group min-h-48 rounded-2xl p-6 bg-white/10 hover:bg-accent transition-colors flex flex-col justify-between"
          ><span class="text-xs text-stone-400"
            >0{{ i + 1 }} /
            {{ sibling.template === 'category' ? 'Категория' : 'Направление' }}</span
          ><span class="flex justify-between items-end gap-3 font-display text-3xl font-bold"
            >{{ sibling.h1.split(' на заказ')[0] }} <Icon name="arrow-up-right" /></span
        ></a>
      </div>
    </div>
  </section>
</template>
