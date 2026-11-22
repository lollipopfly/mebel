<script setup lang="ts">
import type { Page, Site } from '../../lib/api';
import { srcsetFor } from '../../lib/images';
defineProps<{
  page: Page;
  path: string;
  brand: Record<string, unknown>;
  reviews: Site['reviews'];
}>();
</script>
<template>
  <section class="wrap pt-16 pb-20 grid lg:grid-cols-[1fr_.8fr] gap-12">
    <div>
      <p class="eyebrow text-accent mb-5">Mebel / Информация</p>
      <h1 class="display page-title">{{ page.h1 }}</h1>
      <p class="text-base leading-8 mt-8 max-w-xl">{{ page.intro }}</p>
    </div>
    <div class="rounded-[1.5rem] overflow-hidden aspect-[1.1]">
      <img
        :src="page.cover || '/images/kitchen-hero.jpg'"
        :srcset="srcsetFor(page.cover || '/images/kitchen-hero.jpg')"
        sizes="(max-width: 1023px) 100vw, 45vw"
        alt="Мебель по индивидуальным размерам"
        width="1200"
        height="800"
        loading="lazy"
        class="w-full h-full object-cover"
      />
    </div>
  </section>
  <section class="section bg-[#e8e3d9]">
    <div class="wrap max-w-[900px] text-base leading-8">
      <p
        v-for="(paragraph, i) in String(page.blocks?.body || '').split('\n')"
        :key="i"
        class="mb-6"
      >
        {{ paragraph }}
      </p>
      <p v-if="path === '/kontakty/'" class="font-display text-4xl font-bold">
        <a
          :href="`tel:${String(brand.phone || '').replace(/[^+\d]/g, '')}`"
          class="hover:text-accent"
          >{{ brand.phone }}</a
        >
        <span class="block text-sm font-body font-normal mt-3">{{ brand.hours }}</span>
      </p>
      <div v-if="path === '/otzyvy/'" class="grid gap-5">
        <blockquote v-for="review in reviews" :key="review.id" class="bg-paper p-7 rounded-2xl">
          <p>«{{ review.body }}»</p>
          <footer class="text-sm text-muted mt-4">
            {{ review.author }} · {{ review.subject }}
          </footer>
        </blockquote>
      </div>
    </div>
  </section>
</template>
