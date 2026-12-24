<template>
  <div ref="root" class="ml-auto lg:hidden" @keydown.tab="trapFocus">
    <div class="flex items-center gap-2">
      <a
        :href="phoneHref(phone)"
        :data-cta-placement="CtaPlacement.MobileMenu"
        :aria-label="`Позвонить: ${phone}`"
        class="flex size-10 items-center justify-center rounded-full bg-[#E5DDD0] text-[#1E1C1A] transition-colors duration-short hover:text-accent"
      >
        <Icon name="phone" :size="20" />
      </a>
      <Button
        v-if="!open"
        type="button"
        styling="primary"
        size="sm"
        class-name="h-10"
        aria-haspopup="dialog"
        :data-cta-placement="CtaPlacement.Header"
        @click="openHeaderPopup"
      >
        Рассчитать
      </Button>
      <button
        ref="trigger"
        class="flex size-11 items-center justify-center text-ink transition-colors duration-short hover:text-accent"
        type="button"
        :aria-expanded="open"
        aria-controls="mobile-nav"
        :aria-label="open ? 'Закрыть меню' : 'Открыть меню'"
        @click="open = !open"
      >
        <span class="flex flex-col gap-1.5" aria-hidden="true">
          <span class="h-0.5 w-[22px] rounded-[2px] bg-current transition-transform duration-short motion-reduce:transition-none" :class="[open ? 'translate-y-[8px] rotate-45' : '']" />
          <span class="h-0.5 w-[22px] rounded-[2px] bg-current transition-opacity duration-short motion-reduce:transition-none" :class="[open ? 'opacity-0' : '']" />
          <span class="h-0.5 w-[22px] rounded-[2px] bg-current transition-transform duration-short motion-reduce:transition-none" :class="[open ? '-translate-y-[8px] -rotate-45' : '']" />
        </span>
      </button>
    </div>
    <div
      v-if="open"
      aria-hidden="true"
      class="fixed inset-0 top-[60px] z-20 bg-ink/50 lg:hidden"
      @click="closeMenu"
    />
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
        class="absolute inset-x-0 top-full z-30 grid max-h-[calc(100dvh-60px)] gap-1 overflow-y-auto rounded-b-3xl bg-canvas px-4 pb-7 pt-4 text-xl font-medium tracking-[-.01em] shadow-xl lg:hidden"
        @click="onNavClick"
      >
        <template v-for="direction in directions" :key="direction.path">
          <div class="flex min-h-11 items-center">
            <a
              :href="direction.path"
              :aria-current="isDirectionActive(direction) ? 'page' : undefined"
              class="flex flex-1 items-center transition-colors hover:text-accent" :class="[isDirectionActive(direction) ? 'text-accent' : '']"
            >{{ direction.crumb }}</a>
            <button
              v-if="direction.children.length > 0"
              type="button"
              class="flex size-10 items-center justify-center rounded-full bg-[#EFE9DF] text-ink transition-colors hover:text-accent"
              :aria-expanded="expanded === direction.path"
              :aria-controls="`mobile-nav-${direction.path.replace(/\W/g, '')}`"
              :aria-label="`${expanded === direction.path ? 'Свернуть' : 'Развернуть'} раздел ${direction.crumb}`"
              @click="toggleExpanded(direction.path)"
            >
              <span class="transition-transform duration-short motion-reduce:transition-none" :class="[expanded === direction.path ? 'rotate-180' : '']">
                <Icon name="chevron-down" :size="18" />
              </span>
            </button>
          </div>
          <div
            v-if="expanded === direction.path"
            :id="`mobile-nav-${direction.path.replace(/\W/g, '')}`"
            class="grid gap-1 pb-1"
          >
            <a
              v-for="child in direction.children"
              :key="child.path"
              :href="child.path"
              :aria-current="props.path === child.path ? 'page' : undefined"
              class="flex min-h-11 items-center pl-4 text-base transition-colors hover:text-accent" :class="[props.path === child.path ? 'text-accent' : 'text-muted']"
            >{{ child.crumb }}</a>
          </div>
        </template>
        <a
          href="/raboty/"
          :aria-current="props.path === '/raboty/' ? 'page' : undefined"
          class="flex min-h-11 items-center transition-colors hover:text-accent" :class="[props.path === '/raboty/' ? 'text-accent' : '']"
        >Наши работы</a>
        <a
          href="/o-nas/"
          :aria-current="props.path === '/o-nas/' ? 'page' : undefined"
          class="flex min-h-11 items-center transition-colors hover:text-accent" :class="[props.path === '/o-nas/' ? 'text-accent' : '']"
        >О нас</a>
        <button
          type="button"
          class="flex min-h-11 items-center justify-between text-left transition-colors hover:text-accent"
          :class="isBuyerPath ? 'text-accent' : ''"
          :aria-expanded="expanded === 'buyers'"
          aria-controls="mobile-nav-buyers"
          @click="toggleExpanded('buyers')"
        >
          Покупателям
          <span class="flex size-10 items-center justify-center rounded-full bg-[#EFE9DF] text-ink transition-transform duration-short motion-reduce:transition-none" :class="[expanded === 'buyers' ? 'rotate-180' : '']">
            <Icon name="chevron-down" :size="18" />
          </span>
        </button>
        <div
          v-if="expanded === 'buyers'"
          id="mobile-nav-buyers"
          class="grid gap-1 pb-1"
        >
          <a
            v-for="link in buyerLinks"
            :key="link.href"
            :href="link.href"
            :aria-current="props.path === link.href ? 'page' : undefined"
            class="flex min-h-11 items-center pl-4 text-base transition-colors hover:text-accent" :class="[props.path === link.href ? 'text-accent' : 'text-muted']"
          >{{ link.label }}</a>
        </div>
        <a
          v-for="link in links"
          :key="link.href"
          :href="link.href"
          :aria-current="props.path === link.href ? 'page' : undefined"
          class="flex min-h-11 items-center transition-colors hover:text-accent" :class="[props.path === link.href ? 'text-accent' : '']"
        >{{ link.label }}</a>
        <div class="mt-4 flex flex-col gap-2">
          <Button type="button" styling="primary" size="md" class-name="w-full" @click="openLeadPopup">
            Рассчитать стоимость
          </Button>
          <a
            :href="phoneHref(phone)"
            :data-cta-placement="CtaPlacement.MobileMenu"
            class="inline-flex min-h-11 items-center justify-center text-2xl font-semibold text-ink transition-colors hover:text-accent"
          >{{ phone }}</a>
          <span class="text-center text-sm text-muted">Саратов и область{{ props.hours ? ` · ${props.hours}` : '' }}</span>
        </div>
      </nav>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CtaPlacement } from '../lib/ctaPlacement'
import { useLeadPopup } from '../lib/useLeadPopup'
import Button from './Button.vue'
import Icon from './Icon.vue'

interface DirectionLink {
  path: string
  crumb: string
  children: { path: string, crumb: string }[]
}

const props = defineProps<{ phone: string, hours: string, path: string, directions: DirectionLink[] }>()
const open = ref(false)
const expanded = ref<string | null>(null)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const links = [
  { href: '/kontakty/', label: 'Контакты' },
]
const buyerLinks = [
  { href: '/zamer/', label: 'Замер' },
  { href: '/dostavka-i-sborka/', label: 'Доставка и сборка' },
]
const phoneHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`
const { show: showLeadDialog } = useLeadPopup()

const isBuyerPath = computed(() => buyerLinks.some(link => link.href === props.path))

function isDirectionActive(direction: DirectionLink) {
  return props.path === direction.path || direction.children.some(child => child.path === props.path)
}

function toggleExpanded(key: string) {
  expanded.value = expanded.value === key ? null : key
}

function onNavClick(event: MouseEvent) {
  if ((event.target as Element | null)?.closest('a'))
    open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value)
    closeMenu()
}

function trapFocus(event: KeyboardEvent) {
  if (!root.value)
    return

  const focusables = [...root.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')]
  const first = focusables[0]
  const last = focusables[focusables.length - 1]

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

function openLeadPopup() {
  open.value = false
  trigger.value?.focus()
  showLeadDialog({ ctaPlacement: CtaPlacement.MobileMenu })
}

function openHeaderPopup() {
  showLeadDialog({ ctaPlacement: CtaPlacement.Header })
}

async function closeMenu() {
  open.value = false
  await nextTick()
  trigger.value?.focus()
}

watch(open, (value) => {
  document.documentElement.classList.toggle('overflow-hidden', value)
  if (!value)
    expanded.value = null
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.documentElement.classList.remove('overflow-hidden')
})
</script>
