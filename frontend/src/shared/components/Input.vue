<template>
  <label :for="props.id" class="grid gap-2">
    <span v-if="props.label" class="flex items-center gap-1 text-sm font-normal leading-[1.4] text-[#1d1d1b]">
      {{ props.label }}
      <span v-if="props.required" class="text-brand" aria-hidden="true">*</span>
      <span v-else-if="props.optional" class="text-muted">необязательно</span>
    </span>
    <span
      class="relative flex h-12 w-full overflow-hidden rounded-[14px] border bg-field md:h-[54px]"
      :class="[
        props.error
          ? 'border-error focus-within:border-error'
          : 'border-field-border focus-within:border-brand',
        props.disabled ? 'opacity-60' : '',
      ]"
    >
      <input
        :id="props.id"
        v-maska="props.type === 'tel' ? phoneMask : undefined"
        :value="props.modelValue"
        :type="props.type"
        :name="props.name"
        :placeholder="resolvedPlaceholder"
        :autocomplete="props.autocomplete"
        :inputmode="props.inputmode"
        :required="props.required"
        :disabled="props.disabled"
        :readonly="props.readonly"
        :aria-invalid="props.error ? 'true' : undefined"
        :aria-describedby="descriptionId"
        class="h-full w-full min-w-0 appearance-none border-0 bg-transparent px-3 font-body text-base font-normal leading-[1.25] text-control outline-none placeholder:text-placeholder focus:outline-none focus-visible:outline-none!"
        @input="onInput"
        @maska="onMaska"
        @focus="$emit('focus', $event)"
        @blur="$emit('blur', $event)"
      >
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
import { vMaska } from 'maska/vue'
import { computed } from 'vue'

interface Props {
  id: string
  modelValue: string
  label?: string
  type?: 'text' | 'email' | 'tel' | 'search' | 'url'
  name?: string
  placeholder?: string
  autocomplete?: string
  inputmode?: 'text' | 'email' | 'tel' | 'search' | 'url'
  required?: boolean
  optional?: boolean
  disabled?: boolean
  readonly?: boolean
  error?: string
  hint?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  type: 'text',
  name: undefined,
  placeholder: undefined,
  autocomplete: undefined,
  inputmode: undefined,
  required: false,
  optional: false,
  disabled: false,
  readonly: false,
  error: undefined,
  hint: undefined,
})
const emit = defineEmits<{
  'update:modelValue': [value: string]
  'focus': [event: FocusEvent]
  'blur': [event: FocusEvent]
}>()

const errorId = computed(() => `${props.id}-error`)
const hintId = computed(() => `${props.id}-hint`)
const resolvedPlaceholder = computed(() => {
  if (props.placeholder)
    return props.placeholder

  return props.type === 'tel' ? '+7 (___) ___-__-__' : undefined
})
const descriptionId = computed(() => {
  if (props.error)
    return errorId.value
  if (props.hint)
    return hintId.value

  return undefined
})

function onInput(event: Event) {
  const input = event.target as HTMLInputElement

  if (props.type === 'tel')
    return
  emit('update:modelValue', input.value)
}

function onMaska(event: Event) {
  if (props.type !== 'tel')
    return

  const detail = (event as CustomEvent<{ masked: string }>).detail

  emit('update:modelValue', detail.masked)
}

const phoneMask = {
  mask: '+7 (###) ###-##-##',
  eager: true,
  preProcess(value: string) {
    const digits = value.replace(/\D/g, '')

    if (value.trim().startsWith('+7'))
      return digits.slice(1)
    if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8')))
      return digits.slice(1)

    return digits
  },
}
</script>
