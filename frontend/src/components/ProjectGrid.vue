<script setup lang="ts">
import type { Project } from '../lib/api';
import { srcsetFor } from '../lib/images';
import Icon from './Icon.vue';
withDefaults(defineProps<{ projects: Project[]; title?: string; homePriority?: boolean }>(), {
  title: 'Мебель в деталях',
  homePriority: false,
});
</script>
<template>
  <section class="section bg-[#e6e2d8]" id="proekty">
    <div class="wrap">
      <div class="flex items-end justify-between gap-8 mb-10">
        <div>
          <p class="eyebrow text-accent mb-4">
            {{ homePriority ? 'Кухни и шкафы в проектах' : 'Наши работы' }}
          </p>
          <h2 class="display section-title">{{ title }}</h2>
        </div>
        <a href="/raboty/" class="hidden sm:inline-flex pill ghost shrink-0"
          >Все проекты <Icon name="arrow-up-right"
        /></a>
      </div>
      <div
        v-if="projects.length"
        class="grid gap-x-6 gap-y-12"
        :class="homePriority ? 'md:grid-cols-12' : 'md:grid-cols-2'"
      >
        <article
          v-for="(project, i) in projects"
          :key="project.id"
          class="group"
          :class="
            homePriority
              ? i === 0
                ? 'md:col-span-7'
                : i === 1
                  ? 'md:col-span-5 md:pt-20'
                  : 'md:col-span-6'
              : i % 3 === 1 && 'md:pt-20'
          "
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
          <div class="flex flex-col sm:flex-row sm:justify-between gap-3 sm:gap-5 mt-5">
            <div class="min-w-0">
              <p v-if="homePriority" class="eyebrow text-accent mb-2">
                {{ project.kind === 'kitchen' ? 'Кухня' : 'Шкаф' }}
              </p>
              <h3 class="font-display font-bold text-3xl leading-none">
                <a :href="`/raboty/${project.slug}/`">{{ project.title }}</a>
              </h3>
              <p class="text-xs text-muted mt-2">
                {{ String(project.specs?.['Размеры'] || '') }} ·
                {{ String(project.specs?.['Материалы и наполнение'] || '') }}
              </p>
            </div>
            <div class="shrink-0 sm:text-right">
              <p class="text-sm font-bold tabular-nums">
                {{ project.price ? `${project.price.toLocaleString('ru-RU')} ₽` : 'По расчёту' }}
              </p>
              <p
                v-if="homePriority && project.price_type === 'historical' && project.price_date"
                class="mt-1 text-xs text-muted"
              >
                Цена проекта на {{ new Date(project.price_date).toLocaleDateString('ru-RU') }}
              </p>
            </div>
          </div>
          <p
            v-if="homePriority && project.price_includes"
            class="mt-3 max-w-[65ch] text-xs leading-5 text-muted"
          >
            В стоимость входили: {{ project.price_includes }}
          </p>
          <a
            v-if="homePriority"
            :href="`/raboty/${project.slug}/`"
            class="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-accent"
            >Размеры и комплектация <Icon name="arrow-up-right" :size="16"
          /></a>
        </article>
      </div>
      <p v-else>Подходящих проектов пока нет.</p>
      <a href="/raboty/" class="sm:hidden pill ghost mt-10"
        >Все проекты <Icon name="arrow-up-right"
      /></a>
    </div>
  </section>
</template>
