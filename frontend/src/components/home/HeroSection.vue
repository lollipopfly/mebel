<script setup lang="ts">
import type { Page } from '../../lib/api';
import { srcsetFor } from '../../lib/images';
import Icon from '../Icon.vue';
defineProps<{ page: Page; home: Record<string, unknown> }>();
</script>
<template>
  <section class="bg-paper pt-9 md:pt-16 pb-8">
    <div class="wrap">
      <div class="flex justify-between items-start gap-8">
        <p class="eyebrow text-accent">Кухни и шкафы по вашим размерам</p>
        <p class="hidden md:block text-xs text-muted max-w-[210px] text-right">
          Саратов, города, посёлки, сёла и деревни всей области
        </p>
      </div>
      <h1 class="display text-[clamp(4.5rem,9vw,10rem)] max-w-[1300px] mt-6">
        {{ home.hero_line_1 }}<br /><span class="text-accent">{{ home.hero_line_2 }}</span>
      </h1>
      <div class="flex flex-wrap items-end justify-between gap-7 mt-7">
        <p class="text-sm leading-7 max-w-[470px]">{{ page.intro }}</p>
        <div class="flex flex-wrap gap-3">
          <a href="#raschet" class="pill">Рассчитать по размерам <Icon name="arrow-up-right" /></a
          ><a href="#proekty" class="pill ghost">Смотреть проекты</a>
        </div>
      </div>
    </div>
  </section>
  <div class="wrap pb-5">
    <div class="relative overflow-hidden rounded-[1.4rem] md:rounded-[2.2rem] aspect-[1.25] md:aspect-[2.15] bg-[#c7b49e]">
      <img
        src="/images/kitchen-hero.jpg"
        :srcset="srcsetFor('/images/kitchen-hero.jpg')"
        sizes="100vw"
        alt="Светлая кухня с деревянными фасадами и встроенной техникой"
        width="1536"
        height="1024"
        fetchpriority="high"
        class="h-full w-full object-cover"
      /><span
        class="absolute bottom-5 left-5 text-white text-xs font-bold bg-ink/75 px-4 py-2 rounded-full"
        >{{ home.hero_caption }}</span
      >
    </div>
  </div>
</template>
