<template>
  <div class="ml-auto xl:hidden" @keydown.esc="closeMenu">
    <button
      ref="trigger"
      class="flex size-11 items-center justify-center rounded-full border border-control-border bg-surface text-ink transition-colors duration-short hover:border-accent hover:bg-surface-soft"
      type="button"
      :aria-expanded="open"
      aria-controls="mobile-nav"
      :aria-label="open ? 'Закрыть меню' : 'Открыть меню'"
      @click="open = !open"
    >
      <Icon :name="open ? 'close' : 'menu'" :size="24" />
    </button>
    <Transition
      enter-active-class="transition-[opacity,transform] duration-short ease-gratto-reveal motion-reduce:transition-none"
      enter-from-class="opacity-0 -translate-y-2 motion-reduce:translate-y-0"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-[opacity,transform] duration-short ease-gratto-quick motion-reduce:transition-none"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2 motion-reduce:translate-y-0"
    >
      <nav
        v-if="open"
        id="mobile-nav"
        aria-label="Мобильное меню"
        class="absolute inset-x-0 top-full z-30 grid gap-2 border-t border-line bg-surface px-4 py-6 text-xl font-medium shadow-lg lg:px-6 xl:hidden"
        @click="open = false"
      >
        <a v-for="direction in directions" :key="direction.path" class="flex min-h-11 items-center border-b border-line" :href="direction.path">{{ direction.crumb }}</a>
        <a class="flex min-h-11 items-center border-b border-line" href="/raboty/">Наши работы</a>
        <a class="flex min-h-11 items-center border-b border-line" href="/o-nas/">О нас</a><a class="flex min-h-11 items-center border-b border-line" href="/kontakty/">Контакты</a>
        <Button type="button" styling="primary" size="md" class-name="mt-4 w-full" @click="openLeadPopup">
          Рассчитать стоимость
        </Button>
        <span class="mt-4 text-sm text-muted"><a :href="phoneHref(phone)" :data-cta-placement="CtaPlacement.MobileMenu" class="font-semibold text-ink">{{ phone }}</a> · Саратов и
          область</span>
      </nav>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { CtaPlacement } from '../lib/ctaPlacement'
import { useLeadPopup } from '../lib/useLeadPopup'
import Button from './Button.vue'
import Icon from './Icon.vue'

defineProps<{ phone: string, directions: { path: string, crumb: string }[] }>()
const open = ref(false)
const trigger = ref<HTMLButtonElement | null>(null)
const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`
const { show: showLeadDialog } = useLeadPopup()

function openLeadPopup() {
  open.value = false
  trigger.value?.focus()
  showLeadDialog()
}

async function closeMenu() {
  open.value = false
  await nextTick()
  trigger.value?.focus()
}
</script>
