<template>
  <div class="flex flex-col gap-4">
    <article
      v-for="(item, index) in props.faqs"
      :key="item.question"
      class="cursor-pointer select-none overflow-hidden rounded-card bg-white p-6 text-ink lg:px-6 lg:py-6"
      @click="toggleFromEvent($event, index)"
    >
      <h3>
        <button
          type="button"
          class="flex w-full items-center gap-6 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          :aria-expanded="isOpen(index)"
          :aria-controls="`faq-answer-${index}`"
          @click.stop="toggle(index)"
        >
          <span class="min-w-0 flex-1 text-lg font-medium leading-[1.3] tracking-[-.01em]">
            {{ item.question }}
          </span>
          <span class="relative size-5 shrink-0" aria-hidden="true">
            <span class="absolute left-0.5 top-[9px] h-0.5 w-4 rounded-full bg-current" />
            <span
              class="absolute left-[9px] top-0.5 h-4 w-0.5 rounded-full bg-current transition-[rotate] duration-short ease-[cubic-bezier(.22,1.12,.36,1)] motion-reduce:transition-none"
              :class="isOpen(index) ? 'rotate-90' : 'rotate-0'"
            />
          </span>
        </button>
      </h3>

      <div
        :id="`faq-answer-${index}`"
        :aria-hidden="!isOpen(index)"
        class="grid transition-[grid-template-rows,opacity] duration-short ease-[cubic-bezier(.22,1.12,.36,1)] motion-reduce:transition-none"
        :class="isOpen(index) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
      >
        <div class="min-h-0 overflow-hidden">
          <div
            class="pr-8 pt-4 text-base font-normal leading-[1.6] text-muted [&_a]:font-medium [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_a]:transition-colors [&_a:hover]:text-ink [&_li+li]:mt-1 [&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-3 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5"
            v-html="item.answer"
          />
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

function toggleFromEvent(event: MouseEvent, index: number) {
  if ((event.target as HTMLElement | null)?.closest('a'))
    return
  toggle(index)
}

function toggle(index: number) {
  openItems.value = isOpen(index)
    ? openItems.value.filter(item => item !== index)
    : [...openItems.value, index]
}
</script>
