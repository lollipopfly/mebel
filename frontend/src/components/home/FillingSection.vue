<script setup lang="ts">
defineProps<{ home: Record<string, unknown> }>();
</script>
<template>
  <section class="section bg-[#e9e4d9]">
    <div class="wrap grid lg:grid-cols-[1fr_1fr] gap-12 items-center">
      <div class="rounded-[1.8rem] overflow-hidden aspect-[1.2]">
        <img
          src="/images/wardrobe.jpg"
          alt="Шкаф со секциями для хранения вещей"
          loading="lazy"
          width="1200"
          height="800"
          class="w-full h-full object-cover"
        />
      </div>
      <div>
        <p class="eyebrow text-accent mb-4">Планировка и наполнение</p>
        <h2 class="display section-title">{{ home.filling_title }}</h2>
        <p class="text-sm leading-7 mt-7 max-w-lg">{{ home.filling_body }}</p>
        <a href="/shkafy/" class="pill ghost mt-8">Посмотреть варианты шкафов</a>
      </div>
    </div>
  </section>
</template>
