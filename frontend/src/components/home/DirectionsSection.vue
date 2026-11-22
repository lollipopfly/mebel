<script setup lang="ts">
import type { Page } from '../../lib/api';
import Icon from '../Icon.vue';
defineProps<{ home: Record<string, unknown>; kitchens: Page[]; wardrobes: Page[] }>();
const directions = [
  {
    path: '/kuhni/',
    image: '/images/kitchen-hero.jpg',
    alt: 'Кухня на заказ со светлыми фасадами',
    title: 'Кухни',
    intro: 'kitchens_intro',
    label: 'Открыть кухни',
    eyebrow: 'Планировка, техника, хранение',
  },
  {
    path: '/shkafy/',
    image: '/images/wardrobe.jpg',
    alt: 'Встроенный шкаф-купе с деревянными фасадами',
    title: 'Шкафы',
    intro: 'wardrobes_intro',
    label: 'Открыть шкафы',
    eyebrow: 'Хранение под ваше помещение',
  },
];
</script>
<template>
  <section class="section bg-ink text-paper">
    <div class="wrap">
      <p class="eyebrow text-accent mb-4">Два направления</p>
      <h2 class="display section-title mb-12">{{ home.directions_title }}</h2>
      <div class="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 lg:gap-10">
        <div
          v-for="(direction, i) in directions"
          :key="direction.path"
          :class="i === 1 && 'lg:pt-24'"
        >
          <a :href="direction.path" class="block rounded-[1.6rem] overflow-hidden aspect-[1.35]"
            ><img
              :src="direction.image"
              :alt="direction.alt"
              width="1200"
              height="800"
              loading="lazy"
              class="w-full h-full object-cover"
          /></a>
          <p class="eyebrow text-accent mt-6">{{ direction.eyebrow }}</p>
          <div class="flex justify-between items-center mt-3">
            <h3 class="display" :class="i === 0 ? 'text-6xl md:text-7xl' : 'text-5xl md:text-6xl'">
              <a :href="direction.path">{{ direction.title }}</a>
            </h3>
            <a
              :href="direction.path"
              :aria-label="direction.label"
              class="size-12 rounded-full border border-white/40 grid place-items-center"
              ><Icon name="arrow-up-right"
            /></a>
          </div>
          <p class="mt-3 text-sm text-stone-400">{{ home[direction.intro] }}</p>
          <div class="flex flex-wrap gap-2 mt-6">
            <a
              v-for="page in i === 0 ? kitchens : wardrobes"
              :key="page.path"
              :href="page.path"
              class="text-xs border border-white/25 rounded-full px-3 py-2 hover:border-accent"
              >{{ page.h1.split(' на заказ')[0] }}</a
            >
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
