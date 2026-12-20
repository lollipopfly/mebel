<template>
  <button
    type="button"
    :disabled="props.disabled"
    :aria-pressed="props.active"
    :class="[
      baseClasses,
      sizeClasses[props.size],
      props.active ? activeClasses : inactiveClasses,
    ]"
  >
    <span
      v-if="props.showDot"
      aria-hidden="true"
      class="shrink-0 rounded-full transition-colors duration-short motion-reduce:transition-none" :class="[
        dotSizeClasses[props.size],
        props.active ? 'bg-brand' : 'bg-field-border',
        !props.active && '[@media(hover:hover)]:group-hover:bg-brand',
      ]"
    />
    <slot />
  </button>
</template>

<script setup lang="ts">
export type ChipSize = 'sm' | 'md'

interface Props {
  size?: ChipSize
  active?: boolean
  showDot?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'sm',
  active: false,
  showDot: true,
  disabled: false,
})

const baseClasses = 'group inline-flex shrink-0 select-none items-center justify-center rounded-full border font-normal leading-none tracking-[-.01em] transition-[background-color,border-color,color] duration-short ease-gratto-reveal focus-visible:outline-2 focus-visible:outline-offset-3 motion-safe:active:translate-y-px disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none'

const activeClasses = 'border-control bg-control text-white'
const inactiveClasses = 'border-field-border bg-form-surface text-control [@media(hover:hover)]:hover:border-control'

const sizeClasses: Record<ChipSize, string> = {
  sm: 'h-[33px] gap-2 px-[18px] text-[13px]',
  md: 'h-10 gap-2 px-5 text-sm',
}

const dotSizeClasses: Record<ChipSize, string> = {
  sm: 'size-1.5',
  md: 'size-2',
}
</script>
