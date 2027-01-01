<template>
  <component
    :is="props.href ? 'a' : 'button'"
    :href="props.disabled ? undefined : props.href"
    :target="props.target"
    :rel="props.target === '_blank' ? 'noopener noreferrer' : undefined"
    :type="props.href ? undefined : props.type"
    :disabled="props.href ? undefined : props.disabled"
    :aria-disabled="props.disabled ? 'true' : undefined"
    :tabindex="props.disabled ? -1 : undefined"
    :aria-label="props.ariaLabel"
    :title="props.title"
    :class="[
      baseClasses,
      stylingClasses[props.styling],
      sizeClass,
      props.className,
    ]"
  >
    <span
      v-if="props.showDot && props.size !== 'icon'"
      aria-hidden="true"
      class="hidden h-1.5 w-5 shrink-0 items-center justify-center md:flex"
    >
      <span
        class="h-1.5 w-1.5 shrink-0 rounded-full transition-[width,background-color] duration-short ease-gratto-reveal motion-reduce:transition-none"
        :class="[
          dotBaseClasses[props.styling],
          props.animateDotOnMobile
            ? dotAnimationClasses[props.styling]
            : desktopDotAnimationClasses[props.styling],
        ]"
      />
    </span>
    <slot />
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export type ButtonStyling = 'primary' | 'contrast' | 'dark' | 'light' | 'secondary' | 'ghost-light' | 'outline'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

interface Props {
  styling?: ButtonStyling
  size?: ButtonSize
  href?: string
  target?: '_blank' | '_self'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  className?: string
  ariaLabel?: string
  title?: string
  showDot?: boolean
  animateDotOnMobile?: boolean
  multiline?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  styling: 'primary',
  size: 'md',
  target: undefined,
  type: 'button',
  disabled: false,
  className: '',
  ariaLabel: undefined,
  title: undefined,
  showDot: true,
  animateDotOnMobile: true,
  multiline: false,
})

const baseClasses = 'group inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full border text-sm font-medium leading-none tracking-[-.01em] no-underline transition-[background-color,border-color,color,transform] duration-short ease-gratto-reveal focus-visible:outline-2 focus-visible:outline-offset-3 motion-safe:active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 motion-reduce:transition-none'

const stylingClasses: Record<ButtonStyling, string> = {
  'primary': 'border-brand bg-brand text-white focus-visible:outline-brand [@media(hover:hover)]:hover:border-control [@media(hover:hover)]:hover:bg-control',
  'contrast': 'border-brand bg-brand text-white focus-visible:outline-on-dark [@media(hover:hover)]:hover:border-on-dark [@media(hover:hover)]:hover:bg-on-dark [@media(hover:hover)]:hover:text-dark',
  'dark': 'border-dark bg-dark text-white focus-visible:outline-brand [@media(hover:hover)]:hover:border-brand [@media(hover:hover)]:hover:bg-brand',
  'light': 'border-transparent bg-white text-ink focus-visible:outline-brand [@media(hover:hover)]:hover:border-dark [@media(hover:hover)]:hover:bg-dark [@media(hover:hover)]:hover:text-white',
  'secondary': 'border-ink bg-transparent text-ink focus-visible:outline-brand [@media(hover:hover)]:hover:bg-dark [@media(hover:hover)]:hover:text-white',
  'ghost-light': 'border-on-dark/25 bg-transparent text-on-dark focus-visible:outline-brand [@media(hover:hover)]:hover:border-on-dark [@media(hover:hover)]:hover:bg-on-dark [@media(hover:hover)]:hover:text-dark',
  'outline': 'border-control-border bg-surface text-ink focus-visible:outline-brand [@media(hover:hover)]:hover:border-accent [@media(hover:hover)]:hover:text-accent',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-10 gap-2 pl-4 pr-6 text-sm whitespace-nowrap',
  md: 'h-11 gap-2 pl-6 pr-6 text-sm whitespace-nowrap lg:h-12',
  lg: 'h-12 gap-2 pl-6 pr-6 text-sm whitespace-nowrap lg:h-14 lg:gap-4 lg:text-base',
  icon: 'size-12 gap-0 p-0',
}

const sizeClass = computed(() => props.multiline
  ? 'min-h-11 gap-2 py-3 pl-6 pr-6 text-sm leading-tight whitespace-normal text-center'
  : sizeClasses[props.size])

const dotBaseClasses: Record<ButtonStyling, string> = {
  'primary': 'bg-white',
  'contrast': 'bg-white',
  'dark': 'bg-brand',
  'light': 'bg-brand',
  'secondary': 'bg-brand',
  'ghost-light': 'bg-on-dark',
  'outline': 'bg-accent',
}

const dotAnimationClasses: Record<ButtonStyling, string> = {
  'primary': 'group-focus-visible:w-5 group-focus-visible:bg-brand [@media(hover:hover)]:group-hover:w-5 [@media(hover:hover)]:group-hover:bg-brand',
  'contrast': 'group-focus-visible:w-5 group-focus-visible:bg-brand [@media(hover:hover)]:group-hover:w-5 [@media(hover:hover)]:group-hover:bg-brand',
  'dark': 'group-focus-visible:w-5 group-focus-visible:bg-white [@media(hover:hover)]:group-hover:w-5 [@media(hover:hover)]:group-hover:bg-white',
  'light': 'group-focus-visible:w-5 [@media(hover:hover)]:group-hover:w-5',
  'secondary': 'group-focus-visible:w-5 [@media(hover:hover)]:group-hover:w-5',
  'ghost-light': 'group-focus-visible:w-5 [@media(hover:hover)]:group-hover:w-5',
  'outline': 'group-focus-visible:w-5 [@media(hover:hover)]:group-hover:w-5',
}

const desktopDotAnimationClasses: Record<ButtonStyling, string> = {
  'primary': 'lg:group-focus-visible:w-5 lg:group-focus-visible:bg-brand lg:[@media(hover:hover)]:group-hover:w-5 lg:[@media(hover:hover)]:group-hover:bg-brand',
  'contrast': 'lg:group-focus-visible:w-5 lg:group-focus-visible:bg-brand lg:[@media(hover:hover)]:group-hover:w-5 lg:[@media(hover:hover)]:group-hover:bg-brand',
  'dark': 'lg:group-focus-visible:w-5 lg:group-focus-visible:bg-white lg:[@media(hover:hover)]:group-hover:w-5 lg:[@media(hover:hover)]:group-hover:bg-white',
  'light': 'lg:group-focus-visible:w-5 lg:[@media(hover:hover)]:group-hover:w-5',
  'secondary': 'lg:group-focus-visible:w-5 lg:[@media(hover:hover)]:group-hover:w-5',
  'ghost-light': 'lg:group-focus-visible:w-5 lg:[@media(hover:hover)]:group-hover:w-5',
  'outline': 'lg:group-focus-visible:w-5 lg:[@media(hover:hover)]:group-hover:w-5',
}
</script>
