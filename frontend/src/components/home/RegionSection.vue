<script setup lang="ts">
import Icon from '../Icon.vue';
defineProps<{ home: Record<string, unknown> }>();
</script>
<template>
  <section class="section bg-[#d9dfd4]">
    <div class="wrap grid lg:grid-cols-2 gap-12">
      <div>
        <p class="eyebrow text-accent mb-4">География</p>
        <h2 class="display section-title">{{ home.region_title }}</h2>
      </div>
      <div class="text-sm leading-8">
        <p>{{ home.region_body_1 }}</p>
        <p class="mt-5">{{ home.region_body_2 }}</p>
        <a href="/dostavka-i-sborka/" class="underline font-bold inline-block mt-5"
          >Как устроены доставка и сборка <Icon name="arrow-up-right"
        /></a>
      </div>
    </div>
  </section>
</template>
