<script setup lang="ts">
import type { Site } from '../../lib/api';
defineProps<{ home: Record<string, unknown>; reviews: Site['reviews'] }>();
</script>
<template>
  <section class="section">
    <div class="wrap">
      <div class="flex justify-between items-end gap-8 mb-10">
        <div>
          <p class="eyebrow text-accent mb-4">Отзывы</p>
          <h2 class="display section-title">{{ home.reviews_title }}</h2>
        </div>
        <a href="/otzyvy/" class="pill ghost hidden sm:inline-flex">Все отзывы</a>
      </div>
      <div class="grid md:grid-cols-3 gap-5">
        <blockquote
          v-for="review in reviews.slice(0, 3)"
          :key="review.id"
          class="bg-white/70 rounded-[1.5rem] p-7 flex flex-col min-h-64"
        >
          <p class="text-sm leading-7 flex-1">«{{ review.body }}»</p>
          <footer class="border-t border-ink/15 pt-5 mt-7">
            <strong class="text-sm">{{ review.author }}</strong
            ><span class="block text-xs text-muted mt-1"
              >{{ review.subject }} · тестовая запись</span
            >
          </footer>
        </blockquote>
      </div>
    </div>
  </section>
</template>
