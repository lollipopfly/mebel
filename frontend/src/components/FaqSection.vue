<script setup lang="ts">
defineProps<{ faqs: { question: string; answer: string }[] }>();
</script>
<template>
  <section class="section">
    <div class="wrap grid lg:grid-cols-[.7fr_1.3fr] gap-12">
      <div>
        <p class="eyebrow text-accent mb-4">Вопросы и ответы</p>
        <h2 class="display section-title">Перед заказом</h2>
      </div>
      <div class="border-t border-ink/20">
        <details
          v-for="(item, i) in faqs"
          :key="i"
          class="border-b border-ink/20 py-5 group"
          :open="i === 0"
        >
          <summary class="flex justify-between gap-4 cursor-pointer font-bold text-base list-none">
            {{ item.question
            }}<span
              aria-hidden="true"
              class="text-accent text-xl group-open:rotate-45 transition-transform"
              >+</span
            >
          </summary>
          <p class="text-sm text-muted leading-7 max-w-xl mt-4">{{ item.answer }}</p>
        </details>
      </div>
    </div>
  </section>
</template>
