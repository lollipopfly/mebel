<template>
  <div ref="root" class="pb-6 lg:pb-8">
    <section class="px-4 lg:px-6 xl:px-8">
      <div class="mx-auto max-w-[1280px]">
        <WorksFilterButtons
          :tabs="tabs"
          :sub-tags="subTags"
          :active-direction="activeDirection"
          :active-subcategory="activeSubcategory"
          :sub-tags-label="subTagsLabel"
          @select-direction="selectDirection"
          @select-subcategory="selectSubcategory"
        />
      </div>
    </section>

    <slot />

    <div v-if="hasMore" class="mt-10 flex justify-center px-4 lg:mt-12">
      <button
        type="button"
        class="inline-flex min-h-11 items-center rounded-full border border-control-border bg-surface px-5 text-sm font-medium text-ink transition-colors duration-short hover:border-accent hover:text-accent"
        @click="showMore"
      >
        Показать ещё
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import WorksFilterButtons from './WorksFilterButtons.vue'

interface DirectionChild {
  path: string
  crumb: string
}
interface Direction {
  path: string
  crumb: string
  children: DirectionChild[]
}
interface Props {
  directions: Direction[]
  initialVisible?: number
}
interface Tag {
  path: string
  label: string
}

const props = withDefaults(defineProps<Props>(), {
  initialVisible: 12,
})

const root = ref<HTMLElement | null>(null)
const activeDirection = ref('')
const activeSubcategory = ref('')
const visibleLimit = ref(props.initialVisible)
const cards = ref<HTMLElement[]>([])
const matchedCount = ref(0)

const tabs = computed(() => [
  { path: '', label: 'Все' },
  ...props.directions.map(direction => ({ path: direction.path, label: direction.crumb })),
])
const activeDirectionItem = computed(() => props.directions.find(direction => direction.path === activeDirection.value) || null)
const rootByPath = computed(() => {
  const map = new Map<string, string>()

  for (const direction of props.directions) {
    map.set(direction.path, direction.path)
    for (const child of direction.children)
      map.set(child.path, direction.path)
  }

  return map
})
const subTags = computed<Tag[]>(() => {
  const current = activeDirectionItem.value

  if (!current)
    return []

  return [
    { path: '', label: `Все ${current.crumb.toLowerCase()}` },
    ...current.children.map(child => ({
      path: child.path,
      label: shortLabel(child.crumb, current.crumb),
    })),
  ]
})
const subTagsLabel = computed(() => activeDirectionItem.value ? `Категории: ${activeDirectionItem.value.crumb}` : 'Популярные категории')
const hasMore = computed(() => matchedCount.value > visibleLimit.value)

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function shortLabel(crumb: string, directionCrumb: string) {
  const word = escapeRegExp(directionCrumb.toLowerCase())
  const lower = crumb.toLowerCase()

  if (lower === directionCrumb.toLowerCase())
    return crumb

  const cleaned = crumb
    .replace(new RegExp(`\\s+${word}$`, 'i'), '')
    .replace(new RegExp(`^${word}\\s+`, 'i'), '')
    .trim()

  if (!cleaned)
    return crumb

  return `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}`
}

function resetPaging() {
  visibleLimit.value = props.initialVisible
}

function selectDirection(path: string) {
  activeDirection.value = path
  activeSubcategory.value = ''
  resetPaging()
}

function selectSubcategory(path: string) {
  if (!activeDirection.value && path) {
    const owner = props.directions.find(direction => direction.children.some(child => child.path === path))

    if (owner)
      activeDirection.value = owner.path
  }
  activeSubcategory.value = path
  resetPaging()
}

function showMore() {
  visibleLimit.value += props.initialVisible
}

function collectCards() {
  cards.value = Array.from(root.value?.querySelectorAll<HTMLElement>('[data-work-card]') || [])
}

function cardMatches(card: HTMLElement) {
  let paths: string[] = []

  try {
    const parsed = JSON.parse(card.dataset.categoryPaths || '[]')

    if (Array.isArray(parsed))
      paths = parsed.filter((item): item is string => typeof item === 'string')
  }
  catch {
    paths = []
  }

  if (activeSubcategory.value)
    return paths.includes(activeSubcategory.value)

  if (activeDirection.value)
    return paths.some(path => rootByPath.value.get(path) === activeDirection.value)

  return true
}

function animateIn(targets: HTMLElement[]) {
  if (targets.length === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return

  const motionClasses = ['transition-[opacity,translate]', 'duration-1000', 'ease-gratto-reveal']

  for (const card of targets) {
    card.classList.remove(...motionClasses)
    card.classList.add('opacity-0', 'translate-y-12')
    void card.offsetWidth
  }

  requestAnimationFrame(() => {
    for (const card of targets) {
      card.classList.add(...motionClasses)
      card.classList.remove('opacity-0', 'translate-y-12')
    }
  })
}

let visibleCards = new Set<HTMLElement>()

function applyFilters(animateFilter: boolean) {
  const matched = cards.value.filter(cardMatches)
  const nextVisible = new Set(matched.slice(0, visibleLimit.value))
  const entering = animateFilter
    ? [...nextVisible]
    : [...nextVisible].filter(card => !visibleCards.has(card))

  for (const card of cards.value) {
    if (nextVisible.has(card)) {
      card.hidden = false
    }
    else {
      card.hidden = true
      card.classList.remove('opacity-0', 'translate-y-12')
    }
  }

  visibleCards = nextVisible
  matchedCount.value = matched.length

  if (animateFilter)
    entering.forEach(card => card.hidden = false)

  animateIn(entering)
}

onMounted(() => {
  collectCards()
  applyFilters(false)
})

watch([activeDirection, activeSubcategory, visibleLimit], (next, previous) => {
  const filterChanged = next[0] !== previous[0] || next[1] !== previous[1]

  applyFilters(filterChanged)
}, { flush: 'post' })
</script>
