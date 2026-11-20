<script setup lang="ts">
import type { FurnitureModel } from '../lib/api';
import { srcsetFor } from '../lib/images';
defineProps<{ models: FurnitureModel[] }>();
</script>
<template>
  <section v-if="models.length" class="section">
    <div class="wrap">
      <p class="eyebrow text-accent mb-4">Варианты мебели</p>
      <h2 class="display section-title mb-9">Модели для обсуждения</h2>
      <div class="grid md:grid-cols-2 gap-7">
        <article v-for="model in models" :key="model.id">
          <a
            :href="`/modeli/${model.slug}/`"
            class="block rounded-[1.5rem] overflow-hidden aspect-[1.5] bg-[#d2c7b6]"
            ><img
              :src="model.images?.[0]?.src || '/images/kitchen-hero.jpg'"
              :srcset="srcsetFor(model.images?.[0]?.src || '/images/kitchen-hero.jpg')"
              sizes="(max-width: 767px) 100vw, 50vw"
              :alt="model.images?.[0]?.alt || model.title"
              width="1200"
              height="800"
              loading="lazy"
              class="w-full h-full object-cover"
          /></a>
          <div class="flex gap-5 justify-between mt-5">
            <div>
              <h3 class="font-display text-3xl font-bold">
                <a :href="`/modeli/${model.slug}/`">{{ model.title }}</a>
              </h3>
              <p class="text-sm text-muted mt-2">{{ model.summary }}</p>
            </div>
            <span class="text-xs font-bold shrink-0">{{
              model.price ? `${model.price.toLocaleString('ru-RU')} ₽` : 'По расчёту'
            }}</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
