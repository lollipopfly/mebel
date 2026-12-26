<template>
  <div ref="root" class="contents">
    <section v-if="hasFilters" class="order-1 px-4 pt-6 lg:px-6 xl:px-8">
      <div class="mx-auto max-w-[1280px]">
        <WorksFilterButtons
          :tabs="tabs"
          :sub-tags="subTags"
          :active-direction="activeDirection"
          :active-subcategory="activeSubcategory"
          :sub-tags-label="subTagsLabel"
          :show-direction-tabs="tagMode || showDirectionTabs"
          :is-big-chips="isBigChips"
          @select-direction="selectDirection"
          @select-subcategory="selectSubcategory"
        />
      </div>
    </section>

    <div v-if="hasMore" class="order-3 mt-10 flex justify-center px-4 lg:mt-12">
      <Button styling="outline" size="md" :show-dot="false" @click="showMore">
        Показать ещё
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import Button from '../../../shared/components/Button.vue'
import { WORKS_INITIAL_VISIBLE } from '../../../shared/lib/constants'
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
interface CatalogTag {
  slug: string
  name: string
}
interface Props {
  directions: Direction[]
  tags?: CatalogTag[]
  initialDirection?: string
  initialVisible?: number
  showDirectionTabs?: boolean
  isBigChips?: boolean
  showFilters?: boolean
}
interface Tab {
  path: string
  label: string
}

const props = withDefaults(defineProps<Props>(), {
  tags: () => [],
  initialDirection: '',
  initialVisible: WORKS_INITIAL_VISIBLE,
  showDirectionTabs: true,
  isBigChips: false,
  showFilters: true,
})

const root = ref<HTMLElement | null>(null)
const activeDirection = ref(props.initialDirection)
const activeSubcategory = ref('')
const visibleLimit = ref(props.initialVisible)
const cards = ref<HTMLElement[]>([])
const matchedCount = ref(0)

const tagMode = computed(() => props.tags.length > 0)
const hasFilters = computed(() => props.showFilters && (tagMode.value || props.directions.length > 0))
const tabs = computed<Tab[]>(() => tagMode.value
  ? [
      { path: '', label: 'Все проекты' },
      ...props.tags.map(tag => ({ path: tag.slug, label: tag.name })),
    ]
  : [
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
const subTags = computed<Tab[]>(() => {
  if (tagMode.value)
    return []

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
  const catalog = root.value?.closest<HTMLElement>('[data-works-catalog]')

  cards.value = Array.from(catalog?.querySelectorAll<HTMLElement>('[data-work-card]') || [])
}

function parseList(value: string | undefined) {
  try {
    const parsed = JSON.parse(value || '[]')

    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  }
  catch {
    return []
  }
}

function cardMatches(card: HTMLElement) {
  if (tagMode.value)
    return !activeDirection.value || parseList(card.dataset.projectTags).includes(activeDirection.value)

  const paths = parseList(card.dataset.categoryPaths)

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
