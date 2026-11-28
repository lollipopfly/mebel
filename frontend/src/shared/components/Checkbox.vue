<template>
  <label :for="props.id" class="flex min-h-11 items-start gap-[10px] py-1 text-sm leading-[1.45] min-[680px]:items-center">
    <span
      class="relative flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border"
      :class="[
        props.modelValue
          ? 'border-brand bg-brand'
          : 'border-[#8a8882] bg-field focus-within:border-[#09f]',
        props.disabled ? 'opacity-60' : '',
      ]"
    >
      <input
        :id="props.id"
        :checked="props.modelValue"
        :name="props.name"
        :required="props.required"
        :disabled="props.disabled"
        type="checkbox"
        class="absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        @change="onChange"
      >
      <Icon
        name="check"
        :size="16"
        class="text-white"
        :class="props.modelValue ? 'opacity-100' : 'opacity-0'"
      />
    </span>
    <span class="min-w-0">
      <slot />
    </span>
  </label>
</template>

<script setup lang="ts">
import Icon from './Icon.vue'

interface Props {
  id: string
  modelValue: boolean
  name?: string
  required?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  name: undefined,
  required: false,
  disabled: false,
})
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

function onChange(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).checked)
}
</script>
