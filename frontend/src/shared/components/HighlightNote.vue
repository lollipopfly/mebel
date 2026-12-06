<template>
  <div
    :id="props.id"
    class="flex max-w-full items-start rounded-r-[8px] border-l-[3px] px-3 py-2 text-sm font-medium leading-5"
    :class="toneClasses[props.tone]"
  >
    <span class="min-w-0">
      <slot>{{ props.text }}</slot>
    </span>
  </div>
</template>

<script setup lang="ts">
type HighlightTone = 'brand' | 'success' | 'neutral'

interface Props {
  id?: string
  text?: string
  tone?: HighlightTone
}

const props = withDefaults(defineProps<Props>(), {
  id: undefined,
  text: undefined,
  tone: 'brand',
})

const toneClasses: Record<HighlightTone, string> = {
  brand: 'border-brand bg-brand/5 text-ink',
  success: 'border-success bg-success/5 text-ink',
  neutral: 'border-control-border bg-surface-soft text-ink',
}
</script>
