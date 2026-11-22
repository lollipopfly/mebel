<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'

defineProps<{ phone: string }>()
const open = ref(false)
const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`
</script>

<template>
  <div class="ml-auto lg:hidden">
    <button
      class="flex size-10 items-center justify-center"
      type="button"
      :aria-expanded="open"
      aria-controls="mobile-nav"
      :aria-label="open ? 'Закрыть меню' : 'Открыть меню'"
      @click="open = !open"
    >
      <Icon :name="open ? 'close' : 'menu'" :size="24" />
    </button>
    <nav
      v-if="open"
      id="mobile-nav"
      aria-label="Мобильное меню"
      class="absolute inset-x-0 top-full z-30 grid gap-4 border-t border-ink/10 bg-paper px-5 py-6 text-lg font-semibold lg:hidden"
      @click="open = false"
    >
      <a href="/kuhni/">Кухни</a><a href="/shkafy/">Шкафы</a><a href="/raboty/">Наши работы</a>
      <a href="/o-nas/">О фабрике</a><a href="/kontakty/">Контакты</a>
      <a href="/#raschet" class="text-accent">Рассчитать стоимость</a>
      <span class="text-sm text-muted"><a :href="phoneHref(phone)" class="font-bold text-ink">{{ phone }}</a> · Саратов и
        область</span>
    </nav>
  </div>
</template>
