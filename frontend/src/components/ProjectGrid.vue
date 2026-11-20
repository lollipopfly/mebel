<script setup lang="ts">
import type { Project } from '../lib/api';
import { srcsetFor } from '../lib/images';
import Icon from './Icon.vue';
withDefaults(defineProps<{ projects: Project[]; title?: string }>(), { title: 'Мебель в деталях' });
</script>
<template>
  <section class="section bg-[#e6e2d8]" id="proekty">
    <div class="wrap">
      <div class="flex items-end justify-between gap-8 mb-10">
        <div>
          <p class="eyebrow text-accent mb-4">Наши работы</p>
          <h2 class="display section-title">{{ title }}</h2>
        </div>
        <a href="/raboty/" class="hidden sm:inline-flex pill ghost shrink-0"
          >Все проекты <Icon name="arrow-up-right"
        /></a>
      </div>
      <div v-if="projects.length" class="grid md:grid-cols-2 gap-x-6 gap-y-12">
        <article
          v-for="(project, i) in projects"
          :key="project.id"
          class="group"
          :class="i % 3 === 1 && 'md:pt-20'"
        >
          <a
            :href="`/raboty/${project.slug}/`"
            class="block overflow-hidden rounded-[1.6rem] bg-[#d2c7b6] aspect-[1.35]"
            ><img
              :src="project.images?.[0]?.src || '/images/kitchen-hero.jpg'"
              :srcset="srcsetFor(project.images?.[0]?.src || '/images/kitchen-hero.jpg')"
              sizes="(max-width: 767px) 100vw, 50vw"
              :alt="project.images?.[0]?.alt || project.title"
              width="1200"
              height="800"
              loading="lazy"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
          /></a>
          <div class="flex justify-between gap-5 mt-5">
            <div>
              <h3 class="font-display font-bold text-3xl leading-none">
                <a :href="`/raboty/${project.slug}/`">{{ project.title }}</a>
              </h3>
              <p class="text-xs text-muted mt-2">
                {{ String(project.specs?.['Размеры'] || '') }} ·
                {{ String(project.specs?.['Материалы и наполнение'] || '') }}
              </p>
            </div>
            <span class="text-sm font-bold shrink-0">{{
              project.price ? `${project.price.toLocaleString('ru-RU')} ₽` : 'По расчёту'
            }}</span>
          </div>
        </article>
      </div>
      <p v-else>Подходящих проектов пока нет.</p>
      <a href="/raboty/" class="sm:hidden pill ghost mt-10"
        >Все проекты <Icon name="arrow-up-right"
      /></a>
    </div>
  </section>
</template>
