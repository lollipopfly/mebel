<script setup lang="ts">
import { nextTick, ref } from 'vue'
import Icon from './Icon.vue'

defineProps<{ phone: string }>()
const open = ref(false)
const trigger = ref<HTMLButtonElement | null>(null)
const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`

async function closeMenu() {
  open.value = false
  await nextTick()
  trigger.value?.focus()
}
</script>

<template>
  <div class="ml-auto min-[1200px]:hidden" @keydown.esc="closeMenu">
    <button
      ref="trigger"
      class="flex size-11 items-center justify-center rounded-full border border-control-border bg-surface text-ink transition-colors duration-150 hover:border-accent hover:bg-surface-soft"
      type="button"
      :aria-expanded="open"
      aria-controls="mobile-nav"
      :aria-label="open ? 'Закрыть меню' : 'Открыть меню'"
      @click="open = !open"
    >
      <Icon :name="open ? 'close' : 'menu'" :size="24" />
    </button>
    <Transition
      enter-active-class="transition-[opacity,transform] duration-[220ms] ease-gratto-reveal motion-reduce:transition-none"
      enter-from-class="opacity-0 -translate-y-2 motion-reduce:translate-y-0"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-[opacity,transform] duration-[180ms] ease-gratto-quick motion-reduce:transition-none"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2 motion-reduce:translate-y-0"
    >
      <nav
        v-if="open"
        id="mobile-nav"
        aria-label="Мобильное меню"
        class="absolute inset-x-0 top-full z-30 grid gap-1 border-t border-line bg-surface px-4 py-5 text-xl font-medium shadow-lg min-[810px]:px-7 min-[1200px]:hidden"
        @click="open = false"
      >
        <a class="flex min-h-11 items-center border-b border-line" href="/kuhni/">Кухни</a><a class="flex min-h-11 items-center border-b border-line" href="/shkafy/">Шкафы</a><a class="flex min-h-11 items-center border-b border-line" href="/raboty/">Наши работы</a>
        <a class="flex min-h-11 items-center border-b border-line" href="/o-nas/">О фабрике</a><a class="flex min-h-11 items-center border-b border-line" href="/kontakty/">Контакты</a>
        <a href="/#raschet" class="mt-3 flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-accent bg-accent px-5 text-sm font-semibold text-on-dark transition-[background-color,transform] duration-[170ms] ease-gratto-quick motion-safe:active:translate-y-px [@media(hover:hover)]:hover:bg-accent-hover"><span aria-hidden="true" class="size-1.5 rounded-full bg-on-dark" />Рассчитать стоимость</a>
        <span class="mt-3 text-sm text-muted"><a :href="phoneHref(phone)" class="font-semibold text-ink">{{ phone }}</a> · Саратов и
          область</span>
      </nav>
    </Transition>
  </div>
</template>
