<script setup lang="ts">
import type { Article } from '../../lib/api';
import { srcsetFor } from '../../lib/images';
defineProps<{ articles: Article[] }>();
</script>
<template>
  <section class="wrap pt-16 pb-14">
    <p class="eyebrow text-accent mb-5">Полезные материалы</p>
    <h1 class="display section-title">О мебели и выборе</h1>
    <p class="text-sm leading-7 mt-6 max-w-xl">
      Практические заметки о размерах, материалах и планировке.
    </p>
  </section>
  <section class="section bg-[#e8e3d9]">
    <div class="wrap grid md:grid-cols-2 gap-8">
      <article v-for="(article, i) in articles" :key="article.slug">
        <a :href="`/blog/${article.slug}/`"
          ><img
            :src="article.cover || '/images/kitchen-hero.jpg'"
            :srcset="srcsetFor(article.cover || '/images/kitchen-hero.jpg')"
            sizes="(max-width: 767px) 100vw, 50vw"
            :alt="article.title"
            width="1200"
            height="800"
            :loading="i === 0 ? 'eager' : 'lazy'"
            :fetchpriority="i === 0 ? 'high' : undefined"
            class="rounded-[1.6rem] w-full aspect-[1.5] object-cover"
          />
          <h2 class="font-display text-4xl font-bold mt-5">{{ article.title }}</h2></a
        >
        <p class="text-sm text-muted mt-3">{{ article.summary }}</p>
      </article>
    </div>
  </section>
</template>
