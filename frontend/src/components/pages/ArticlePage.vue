<script setup lang="ts">
import type { Article } from '../../lib/api';
import { srcsetFor } from '../../lib/images';
defineProps<{ article: Article }>();
</script>
<template>
  <article class="wrap max-w-[900px] pt-16 pb-24">
    <p class="eyebrow text-accent mb-5">Полезные материалы</p>
    <h1 class="display text-[clamp(4rem,8vw,7rem)]">{{ article.title }}</h1>
    <p class="text-lg text-muted leading-8 mt-7">{{ article.summary }}</p>
    <p class="text-xs text-muted mt-5">
      {{ article.author }} · {{ article.published_at?.slice(0, 10) }}
    </p>
    <img
      :src="article.cover || '/images/kitchen-hero.jpg'"
      :srcset="srcsetFor(article.cover || '/images/kitchen-hero.jpg')"
      sizes="(max-width: 767px) 100vw, 900px"
      :alt="article.title"
      width="1200"
      height="800"
      loading="lazy"
      class="rounded-[1.6rem] w-full aspect-[1.6] object-cover mt-10"
    />
    <div class="rich text-sm mt-12" v-html="article.body" />
    <nav aria-label="Связанные разделы" class="mt-12 flex flex-wrap gap-3">
      <a v-for="link in article.related_paths || []" :key="link" :href="link" class="pill ghost">{{
        link.startsWith('/kuhni')
          ? 'Посмотреть кухни'
          : link.startsWith('/shkafy')
            ? 'Посмотреть шкафы'
            : 'Подробнее об условиях'
      }}</a>
    </nav>
  </article>
</template>
