<script setup lang="ts">
defineProps<{ delivery: string }>();
const steps = [
  'Расскажите о задаче и пришлите примерные размеры',
  'Обсудим предварительную комплектацию и стоимость',
  'Проверим помещение на замере',
  'Согласуем проект, договор и итоговую цену',
  'Изготовим, доставим и установим мебель',
];
</script>
<template>
  <section class="section bg-[#e8e3d9]">
    <div class="wrap grid lg:grid-cols-2 gap-14">
      <div>
        <p class="eyebrow text-accent mb-4">Порядок заказа</p>
        <h2 class="display section-title">От размеров до установки</h2>
      </div>
      <div class="grid gap-4">
        <div v-for="(step, i) in steps" :key="step" class="border-b border-ink/20 py-4 flex gap-5">
          <span class="eyebrow text-accent">0{{ i + 1 }}</span
          ><span class="text-sm font-semibold">{{ step }}</span>
        </div>
        <p class="text-xs text-muted mt-5">{{ delivery }}</p>
      </div>
    </div>
  </section>
</template>
