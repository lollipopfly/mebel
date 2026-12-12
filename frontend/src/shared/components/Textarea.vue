<template>
  <label :for="props.id" class="grid gap-2">
    <span v-if="props.label" class="flex items-center gap-1 text-sm font-normal leading-[1.4] text-[#1d1d1b]">
      {{ props.label }}
      <span v-if="props.required" class="text-brand" aria-hidden="true">*</span>
    </span>
    <span
      class="flex w-full overflow-hidden rounded-[14px] border bg-field"
      :class="[
        props.error
          ? 'border-error focus-within:border-error'
          : 'border-field-border focus-within:border-brand',
        props.disabled ? 'opacity-60' : '',
      ]"
    >
      <textarea
        :id="props.id"
        :value="props.modelValue"
        :name="props.name"
        :placeholder="props.placeholder"
        :autocomplete="props.autocomplete"
        :required="props.required"
        :disabled="props.disabled"
        :readonly="props.readonly"
        :rows="props.rows"
        :maxlength="props.maxlength"
        :aria-invalid="props.error ? 'true' : undefined"
        :aria-describedby="descriptionId"
        class="min-h-[144px] w-full min-w-0 resize-y border-0 bg-transparent px-3 py-3 font-body text-base font-normal leading-[1.5] text-control outline-none placeholder:text-placeholder focus:outline-none focus-visible:outline-none!"
        @input="onInput"
      />
    </span>
    <span v-if="props.error" :id="errorId" class="text-sm leading-5 text-error">
      {{ props.error }}
    </span>
    <span v-else-if="props.hint" :id="hintId" class="text-sm leading-5 text-muted">
      {{ props.hint }}
    </span>
  </label>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  id: string
  modelValue: string
  label?: string
  name?: string
  placeholder?: string
  autocomplete?: string
  rows?: number
  maxlength?: number
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  error?: string
  hint?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  name: undefined,
  placeholder: undefined,
  autocomplete: undefined,
  rows: 5,
  maxlength: undefined,
  required: false,
  disabled: false,
  readonly: false,
  error: undefined,
  hint: undefined,
})
const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const errorId = computed(() => `${props.id}-error`)
const hintId = computed(() => `${props.id}-hint`)
const descriptionId = computed(() => {
  if (props.error)
    return errorId.value
  if (props.hint)
    return hintId.value

  return undefined
})

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
}
</script>
