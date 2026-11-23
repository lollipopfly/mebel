<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ faqs: { question: string, answer: string }[] }>()
const active = ref<number | null>(0)

function toggle(index: number) {
  active.value = active.value === index ? null : index
}
</script>

<template>
  <div class="border-t border-line">
    <div v-for="(item, index) in faqs" :key="item.question" class="border-b border-line">
      <h3>
        <button
          type="button"
          class="group grid w-full grid-cols-[2rem_minmax(0,1fr)_auto] items-start gap-3 py-5 text-left transition-colors duration-[170ms] ease-gratto-quick motion-reduce:transition-none [@media(hover:hover)]:hover:text-accent min-[810px]:grid-cols-[3rem_minmax(0,1fr)_auto] min-[810px]:gap-6 min-[810px]:py-7"
          :aria-expanded="active === index"
          :aria-controls="`faq-answer-${index}`"
          @click="toggle(index)"
        >
          <span class="pt-1 font-mono text-xs text-accent">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="max-w-[36ch] text-[18px] font-medium leading-6 tracking-[-.02em] min-[810px]:text-[22px] min-[810px]:leading-7">{{ item.question }}</span>
          <span
            class="inline-flex min-h-9 items-center justify-center gap-2 rounded-full border px-2.5 text-xs font-medium transition-[background-color,border-color,color] duration-[170ms] ease-gratto-quick motion-reduce:transition-none min-[810px]:min-w-24 min-[810px]:px-3"
            :class="active === index ? 'border-dark bg-dark text-on-dark' : 'border-control-border bg-surface text-ink'"
          >
            <span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-accent" />
            {{ active === index ? 'Свернуть' : 'Читать' }}
          </span>
        </button>
      </h3>
      <div
        :id="`faq-answer-${index}`"
        :aria-hidden="active !== index"
        class="grid overflow-hidden transition-[grid-template-rows,opacity] duration-[220ms] ease-gratto-reveal motion-reduce:transition-none"
        :class="active === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
      >
        <div class="min-h-0 overflow-hidden">
          <div class="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 pb-7 min-[810px]:grid-cols-[3rem_minmax(0,1fr)] min-[810px]:gap-6">
            <span aria-hidden="true" />
            <p class="max-w-[62ch] text-base leading-7 text-muted">
              {{ item.answer }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
