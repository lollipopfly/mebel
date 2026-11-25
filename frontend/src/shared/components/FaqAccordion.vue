<template>
  <div class="flex flex-col gap-3">
    <article
      v-for="(item, index) in props.faqs"
      :key="item.question"
      class="cursor-pointer select-none overflow-hidden rounded-[18px] border border-[rgba(22,21,28,0.08)] bg-white px-7 py-[26px] text-[#16151c]"
      @click="toggle(index)"
    >
      <h3>
        <button
          type="button"
          class="flex w-full items-center gap-5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          :aria-expanded="isOpen(index)"
          :aria-controls="`faq-answer-${index}`"
          @click.stop="toggle(index)"
        >
          <span class="min-w-0 flex-1 text-[18px] font-medium leading-[1.3] tracking-[-.01em]">
            {{ item.question }}
          </span>
          <span class="relative size-5 shrink-0" aria-hidden="true">
            <span class="absolute left-0.5 top-[9px] h-0.5 w-4 rounded-[2px] bg-current" />
            <span
              class="absolute left-[9px] top-0.5 h-4 w-0.5 rounded-[2px] bg-current transition-[rotate] duration-[400ms] ease-[cubic-bezier(.22,1.12,.36,1)] motion-reduce:transition-none"
              :class="isOpen(index) ? 'rotate-90' : 'rotate-0'"
            />
          </span>
        </button>
      </h3>

      <div
        :id="`faq-answer-${index}`"
        :aria-hidden="!isOpen(index)"
        class="grid transition-[grid-template-rows,opacity] duration-[400ms] ease-[cubic-bezier(.22,1.12,.36,1)] motion-reduce:transition-none"
        :class="isOpen(index) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
      >
        <div class="min-h-0 overflow-hidden">
          <p class="pr-10 pt-3.5 text-base font-normal leading-[1.6] text-[#5f5b55]">
            {{ item.answer }}
          </p>
        </div>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ faqs: { question: string, answer: string }[] }>()
const openItems = ref([0])

function isOpen(index: number) {
  return openItems.value.includes(index)
}

function toggle(index: number) {
  openItems.value = isOpen(index)
    ? openItems.value.filter(item => item !== index)
    : [...openItems.value, index]
}
</script>
