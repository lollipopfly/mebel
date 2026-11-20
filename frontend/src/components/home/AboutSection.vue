<script setup lang="ts">
defineProps<{ home: Record<string, unknown> }>();
const steps = [
  'Заявка и предварительный расчёт',
  'Замер помещения',
  'Проект и комплектация',
  'Договор и оплата',
  'Изготовление',
  'Доставка и установка',
];
</script>
<template>
  <section class="section">
    <div class="wrap grid lg:grid-cols-[.8fr_1.2fr] gap-16">
      <div>
        <p class="eyebrow text-accent mb-4">О фабрике</p>
        <h2 class="display section-title">{{ home.about_title }}</h2>
        <p class="text-sm leading-7 mt-7">{{ home.about_body }}</p>
        <a href="/o-nas/" class="pill ghost mt-8">О нашем подходе</a>
      </div>
      <ol class="border-t border-ink/20">
        <li
          v-for="(title, i) in steps"
          :key="title"
          class="border-b border-ink/20 py-5 grid grid-cols-[3rem_1fr] gap-4 items-center"
        >
          <span class="eyebrow text-accent">0{{ i + 1 }}</span
          ><span class="font-display font-bold text-3xl">{{ title }}</span>
        </li>
      </ol>
    </div>
  </section>
</template>
