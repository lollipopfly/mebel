<script setup lang="ts">
import Icon from './Icon.vue';
defineProps<{ phone: string; hours: string }>();
</script>
<template>
  <div>
    <p class="eyebrow text-accent mb-5">Предварительный расчёт</p>
    <h2 class="display section-title">Расскажите о вашей мебели</h2>
    <p class="mt-7 max-w-md text-sm leading-7">
      Пришлите размеры, план или фото. Обсудим планировку, материалы и состав комплектации. После
      замера уточним проект и итоговую цену.
    </p>
    <div class="border-t border-ink/20 mt-10 pt-7">
      <p class="eyebrow text-muted mb-2">Связаться напрямую</p>
      <a
        :href="`tel:${phone.replace(/[^+\d]/g, '')}`"
        class="inline-flex items-center gap-3 text-2xl font-bold"
        ><Icon name="phone" :size="22" />{{ phone }}</a
      >
      <p class="text-xs text-muted mt-1">{{ hours }} · Саратов и область</p>
    </div>
  </div>
</template>
