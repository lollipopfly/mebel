<script setup lang="ts">
defineProps<{ brand: string; phone: string; hours: string; year: number }>();
const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;
</script>
<template>
  <footer class="bg-ink text-paper pt-20 pb-10">
    <div class="wrap grid gap-12 md:grid-cols-[2fr_1fr_1fr]">
      <div>
        <a href="/" class="display text-5xl text-paper"
          >{{ brand }}<span class="text-accent">.</span></a
        >
        <p class="mt-5 text-sm text-stone-400 max-w-sm">
          Кухни и шкафы по индивидуальным размерам для Саратова, городов, посёлков, сёл и деревень
          всей области.
        </p>
      </div>
      <nav aria-label="Разделы" class="grid gap-3 text-sm">
        <a href="/kuhni/">Кухни</a><a href="/shkafy/">Шкафы</a><a href="/raboty/">Наши работы</a
        ><a href="/blog/">Полезные статьи</a>
      </nav>
      <nav aria-label="Информация" class="grid gap-3 text-sm">
        <a href="/o-nas/">О фабрике</a><a href="/zamer/">Замер</a
        ><a href="/dostavka-i-sborka/">Доставка и сборка</a><a href="/kontakty/">Контакты</a>
      </nav>
    </div>
    <div
      class="wrap border-t border-white/20 mt-20 pt-7 flex flex-wrap justify-between gap-5 text-xs text-stone-400"
    >
      <span>© {{ year }} {{ brand }}</span
      ><span
        ><a :href="phoneHref(phone)" class="hover:text-paper">{{ phone }}</a> · {{ hours }}</span
      ><span
        ><a href="/privacy/">Политика конфиденциальности</a> ·
        <a href="/consent/">Согласие</a></span
      >
    </div>
  </footer>
</template>
