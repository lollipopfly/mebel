<script setup lang="ts">
import { ref } from 'vue';
import Icon from './Icon.vue';
defineProps<{ brand: string; phone: string; demo: boolean }>();
const open = ref(false);
const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;
</script>

<template>
  <header class="relative z-30 bg-paper border-b border-ink/10">
    <div class="wrap h-[76px] flex items-center gap-8">
      <a href="/" class="display text-[2.3rem] leading-none shrink-0" aria-label="Mebel — главная"
        >{{ brand }}<span class="text-accent">.</span></a
      >
      <nav
        aria-label="Главное меню"
        class="hidden lg:flex items-center gap-7 text-[13px] font-semibold ml-auto"
      >
        <a href="/kuhni/" class="hover:text-accent">Кухни</a
        ><a href="/shkafy/" class="hover:text-accent">Шкафы</a
        ><a href="/raboty/" class="hover:text-accent">Наши работы</a
        ><a href="/o-nas/" class="hover:text-accent">О фабрике</a
        ><a href="/kontakty/" class="hover:text-accent">Контакты</a>
      </nav>
      <div class="hidden md:block ml-auto lg:ml-4 text-right">
        <span class="block text-[10px] uppercase tracking-widest text-muted"
          >Саратов и вся область</span
        ><a :href="phoneHref(phone)" class="text-[22px] font-bold hover:text-accent">{{ phone }}</a>
      </div>
      <a href="/#raschet" class="pill hidden sm:inline-flex !min-h-10 !px-4 !py-2"
        >Рассчитать стоимость <Icon name="arrow-right" :size="16"
      /></a>
      <button
        class="lg:hidden ml-auto lg:ml-0 size-10 flex items-center justify-center"
        type="button"
        :aria-expanded="open"
        aria-controls="mobile-nav"
        :aria-label="open ? 'Закрыть меню' : 'Открыть меню'"
        @click="open = !open"
      >
        <Icon :name="open ? 'close' : 'menu'" :size="24" />
      </button>
    </div>
    <nav
      v-if="open"
      id="mobile-nav"
      aria-label="Мобильное меню"
      class="lg:hidden bg-paper border-t border-ink/10 px-5 py-6 grid gap-4 text-lg font-semibold"
      @click="open = false"
    >
      <a href="/kuhni/">Кухни</a><a href="/shkafy/">Шкафы</a><a href="/raboty/">Наши работы</a
      ><a href="/o-nas/">О фабрике</a><a href="/kontakty/">Контакты</a
      ><a href="/#raschet" class="text-accent">Рассчитать стоимость</a
      ><span class="text-sm text-muted"
        ><a :href="phoneHref(phone)" class="font-bold text-ink">{{ phone }}</a> · Саратов и
        область</span
      >
    </nav>
  </header>
</template>
