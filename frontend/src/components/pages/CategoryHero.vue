<script setup lang="ts">
import type { Page } from '../../lib/api';
import { srcsetFor } from '../../lib/images';
import Icon from '../Icon.vue';
defineProps<{ page: Page; cover: string }>();
</script>
<template>
  <section class="wrap pt-12 pb-16 grid lg:grid-cols-[1fr_.9fr] gap-10 items-end">
    <div>
      <p class="eyebrow text-accent mb-5">
        {{ page.template === 'direction' ? 'Направление' : 'По вашим размерам' }}
      </p>
      <h1 class="display text-[clamp(4rem,6.4vw,7rem)]">{{ page.h1 }}</h1>
      <p class="text-sm leading-7 mt-7 max-w-xl">{{ page.intro }}</p>
      <a href="#raschet" class="pill mt-8">Рассчитать по размерам <Icon name="arrow-up-right" /></a>
    </div>
    <div class="rounded-[1.7rem] overflow-hidden aspect-[1.15]">
      <img
        :src="cover"
        :srcset="srcsetFor(cover)"
        sizes="(max-width: 1023px) 100vw, 50vw"
        :alt="page.h1"
        width="1200"
        height="800"
        fetchpriority="high"
        class="w-full h-full object-cover"
      />
    </div>
  </section>
</template>
