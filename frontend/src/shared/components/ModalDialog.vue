<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200 ease-gratto-reveal motion-reduce:transition-none"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150 ease-gratto-quick motion-reduce:transition-none"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="props.open"
        class="fixed inset-0 z-[90] flex items-end justify-center min-[680px]:items-center min-[680px]:p-6"
      >
        <div
          class="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"
          aria-hidden="true"
          @click="close"
        />
        <section
          ref="dialog"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="props.labelledBy"
          :aria-describedby="props.describedBy"
          tabindex="-1"
          class="relative max-h-[calc(100svh-1rem)] w-full max-w-[680px] overflow-y-auto rounded-t-panel bg-surface px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-6 text-ink shadow-2xl outline-none min-[680px]:max-h-[calc(100svh-3rem)] min-[680px]:rounded-panel min-[680px]:p-8"
          @click.stop
          @keydown="onKeydown"
        >
          <button
            type="button"
            class="absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [@media(hover:hover)]:hover:border-accent [@media(hover:hover)]:hover:text-accent motion-reduce:transition-none"
            :aria-label="props.closeLabel"
            @click="close"
          >
            <Icon name="close" :size="20" />
          </button>
          <slot />
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import Icon from './Icon.vue'

interface Props {
  open: boolean
  labelledBy?: string
  describedBy?: string
  closeLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  labelledBy: undefined,
  describedBy: undefined,
  closeLabel: 'Закрыть окно',
})
const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const dialog = ref<HTMLElement | null>(null)
let previousFocus: HTMLElement | null = null
let scrollLocked = false

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function lockPage() {
  if (scrollLocked)
    return

  document.documentElement.classList.add('overflow-hidden')
  scrollLocked = true
}

function unlockPage() {
  if (!scrollLocked)
    return

  document.documentElement.classList.remove('overflow-hidden')
  scrollLocked = false
}

function close() {
  emit('update:open', false)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()

    return
  }

  if (event.key !== 'Tab' || !dialog.value)
    return

  const focusable = Array.from(dialog.value.querySelectorAll<HTMLElement>(focusableSelector))
    .filter(element => !element.hasAttribute('disabled') && element.getClientRects().length > 0)

  if (!focusable.length) {
    event.preventDefault()
    dialog.value.focus()

    return
  }

  const first = focusable.at(0)
  const last = focusable.at(-1)

  if (!first || !last)
    return

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(() => props.open, async (open) => {
  if (open) {
    previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null

    lockPage()
    await nextTick()
    dialog.value?.focus()

    return
  }

  unlockPage()
  await nextTick()
  previousFocus?.focus()
  previousFocus = null
})

onBeforeUnmount(unlockPage)
</script>
