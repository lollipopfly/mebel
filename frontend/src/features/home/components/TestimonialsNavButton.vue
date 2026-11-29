<template>
  <div
    class="absolute top-1/2 z-10 hidden -translate-y-1/2 min-[1445px]:block"
    :class="props.direction === 'previous' ? '-left-[71px]' : '-right-[71px]'"
  >
    <Button
      styling="outline"
      size="icon"
      :aria-label="props.direction === 'previous' ? 'Предыдущий отзыв' : 'Следующий отзыв'"
      :aria-controls="props.controls"
      :disabled="props.disabled"
      @click="emit('click')"
    >
      <Icon :name="props.direction === 'previous' ? 'arrow-left' : 'arrow-right'" :size="20" />
    </Button>
  </div>
</template>

<script setup lang="ts">
import Button from '../../../shared/components/Button.vue'
import Icon from '../../../shared/components/Icon.vue'

interface Props {
  direction: 'previous' | 'next'
  controls: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})
const emit = defineEmits<{ click: [] }>()
</script>
