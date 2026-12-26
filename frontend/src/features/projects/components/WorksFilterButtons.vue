<template>
  <div class="flex min-w-0 flex-col">
    <div v-if="props.showDirectionTabs" role="group" aria-label="Направления" class="flex flex-wrap items-center gap-2">
      <Chips
        v-for="tab in props.tabs"
        :key="tab.path"
        size="md"
        :active="props.activeDirection === tab.path"
        @click="emit('selectDirection', tab.path)"
      >
        {{ tab.label }}
      </Chips>
    </div>

    <div
      class="grid min-w-0 transition-[grid-template-rows,padding-top] duration-200 ease-out"
      :class="props.subTags.length > 0 ? ['grid-rows-[1fr]', props.showDirectionTabs && 'pt-3'] : 'grid-rows-[0fr] pt-0'"
      :aria-hidden="props.subTags.length === 0"
      :inert="props.subTags.length === 0"
    >
      <div class="min-h-0 min-w-0">
        <div
          class="min-w-0 transition-[opacity,translate] duration-300 ease-out"
          :class="props.subTags.length > 0 ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'"
        >
          <div class="relative -mx-4 md:mx-0">
            <div
              v-if="props.subTags.length > 0"
              ref="subScroll"
              role="group"
              :aria-label="props.subTagsLabel || 'Подкатегории'"
              class="flex min-h-9 flex-nowrap items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:px-0"
              @scroll.passive="updateScrollHint"
            >
              <Chips
                v-for="tag in props.subTags"
                :key="tag.path"
                :size="props.isBigChips ? 'md' : 'sm'"
                :active="props.activeSubcategory === tag.path"
                @click="emit('selectSubcategory', tag.path)"
              >
                {{ tag.label }}
              </Chips>
            </div>
            <span
              v-if="canScrollRight"
              aria-hidden="true"
              class="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-canvas to-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Chips from '../../../shared/components/Chips.vue'

interface Tag {
  path: string
  label: string
}
interface Props {
  tabs: Tag[]
  subTags: Tag[]
  activeDirection: string
  activeSubcategory: string
  subTagsLabel?: string
  showDirectionTabs?: boolean
  isBigChips?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showDirectionTabs: true,
  isBigChips: false,
})
const emit = defineEmits<{
  selectDirection: [path: string]
  selectSubcategory: [path: string]
}>()

const subScroll = ref<HTMLElement | null>(null)
const canScrollRight = ref(false)

function updateScrollHint() {
  const element = subScroll.value

  canScrollRight.value = Boolean(element && element.scrollWidth - element.clientWidth - element.scrollLeft > 2)
}

function scheduleScrollHint() {
  nextTick(updateScrollHint)
}

watch(() => props.subTags, scheduleScrollHint)

onMounted(() => {
  scheduleScrollHint()
  window.addEventListener('resize', updateScrollHint)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateScrollHint)
})
</script>
