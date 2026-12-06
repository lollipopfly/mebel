<template>
  <div class="grid min-w-0 max-w-full gap-3">
    <div class="grid min-w-0 gap-2">
      <label
        :for="props.id"
        class="grid cursor-pointer transition-[border-color,background-color,box-shadow] duration-short focus-within:ring-2 focus-within:ring-brand/15 [@media(hover:hover)]:hover:border-accent [@media(hover:hover)]:hover:bg-surface-soft motion-reduce:transition-none"
        :class="[
          props.compact
            ? 'gap-1.5 rounded-[12px] border border-dashed bg-field px-3 py-2.5'
            : 'gap-3 rounded-[14px] border border-dashed bg-field p-4',
          displayedError
            ? 'border-error focus-within:border-error'
            : 'border-control-border focus-within:border-accent',
        ]"
        @click="onUploadAreaClick"
      >
        <template v-if="props.compact">
          <span class="flex items-center justify-between gap-3">
            <span class="flex min-w-0 flex-wrap items-center gap-x-2">
              <span class="text-sm font-medium leading-5 text-ink">{{ props.label }}</span>
              <span v-if="props.optional" class="text-xs font-normal leading-5 text-muted">необязательно</span>
            </span>
            <span class="flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-accent">
              <Icon name="upload" :size="16" />
            </span>
          </span>
          <span v-if="props.hint" :id="hintId" class="text-xs font-normal leading-5 text-muted">
            {{ props.hint }}
          </span>
        </template>
        <span v-else class="flex items-start gap-3">
          <span class="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-accent">
            <Icon name="upload" :size="20" />
          </span>
          <span class="grid min-w-0 flex-1 gap-1">
            <span class="flex flex-wrap items-center gap-x-2 text-sm leading-[1.4]">
              <span class="font-medium text-ink">{{ props.label }}</span>
              <span v-if="props.optional" class="font-normal text-muted">необязательно</span>
            </span>
            <span v-if="props.hint" :id="hintId" class="text-sm font-normal leading-5 text-muted">
              {{ props.hint }}
            </span>
            <span v-if="entries.length" class="text-xs font-normal leading-5 text-muted">
              Принято {{ validFileCount }} из {{ props.maxFiles }}
              <template v-if="invalidFileCount"> · с ошибками {{ invalidFileCount }}</template>
            </span>
          </span>
        </span>
        <input
          :id="props.id"
          ref="fileInput"
          type="file"
          :multiple="props.multiple"
          :accept="props.accept"
          :aria-describedby="describedBy"
          :aria-invalid="displayedError ? 'true' : undefined"
          class="sr-only"
          @change="onFilesChange"
        >
      </label>

      <p
        v-if="displayedError"
        :id="errorId"
        role="alert"
        class="wrap-break-word text-sm leading-5 text-error"
      >
        {{ displayedError }}
      </p>
    </div>

    <div
      v-if="entries.length"
      class="grid min-w-0 max-w-full gap-1.5 overflow-hidden"
      role="list"
      aria-label="Выбранные файлы"
    >
      <div
        v-for="entry in entries"
        :key="entry.id"
        role="listitem"
        class="grid min-w-0 max-w-full grid-cols-[28px_minmax(0,1fr)] items-start gap-x-3 gap-y-1 overflow-hidden rounded-[10px] border px-3 py-2 sm:grid-cols-[28px_minmax(0,1fr)_auto] sm:items-center"
        :class="entry.error
          ? 'border-error/30 bg-error/5'
          : 'border-line bg-surface-soft'"
      >
        <span
          class="flex size-7 shrink-0 items-center justify-center rounded-full"
          :class="entry.error ? 'bg-error/10 text-error' : 'bg-success/10 text-success'"
        >
          <Icon :name="entry.error ? 'close' : 'check'" :size="14" />
        </span>
        <span class="grid min-w-0 max-w-full gap-0 overflow-hidden">
          <span
            class="truncate text-sm font-medium leading-5 text-ink"
            :title="entry.file.name"
          >
            {{ entry.file.name }}
          </span>
          <span class="text-xs leading-4 text-muted">
            {{ formatFileSize(entry.file.size) }}
          </span>
          <span v-if="entry.error" class="line-clamp-2 text-sm leading-5 text-error">
            {{ entry.error }}
          </span>
        </span>

        <div class="col-start-2 flex flex-wrap items-center gap-x-4 sm:col-start-3 sm:row-start-1 sm:justify-self-end">
          <button
            type="button"
            class="inline-flex min-h-11 items-center px-1 text-sm font-medium text-ink underline decoration-current/30 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:min-h-10"
            :aria-label="`Заменить файл ${entry.file.name}`"
            @click="beginReplace(entry)"
          >
            Заменить
          </button>
          <button
            type="button"
            class="inline-flex min-h-11 items-center px-1 text-sm font-medium text-error underline decoration-current/40 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:min-h-10"
            :aria-label="`Удалить файл ${entry.file.name}`"
            @click="removeEntry(entry.id)"
          >
            Удалить
          </button>
        </div>
      </div>

      <div v-if="props.maxFiles > 1" class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-xs leading-5 text-muted">
          {{ filesTotalSize }}
        </p>
        <div class="flex flex-wrap items-center gap-x-4">
          <button
            v-if="invalidFileCount"
            type="button"
            class="inline-flex min-h-11 items-center px-1 text-sm font-medium text-error underline decoration-current/40 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            @click="discardInvalid"
          >
            Удалить ошибочные
          </button>
          <button
            type="button"
            class="inline-flex min-h-11 items-center px-1 text-sm font-medium text-muted underline decoration-current/30 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            @click="discardAll"
          >
            Очистить все
          </button>
        </div>
      </div>
    </div>

    <p class="sr-only" role="status" aria-live="polite">
      {{ liveMessage }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from './Icon.vue'

interface Props {
  id: string
  name?: string
  label?: string
  hint?: string
  accept?: string
  multiple?: boolean
  optional?: boolean
  maxFiles?: number
  maxSizeMb?: number
  error?: string
  compact?: boolean
}

interface FileEntry {
  id: string
  file: File
  error: string
}

const props = withDefaults(defineProps<Props>(), {
  name: 'files[]',
  label: 'Прикрепить файлы',
  hint: undefined,
  accept: undefined,
  multiple: true,
  optional: true,
  maxFiles: 5,
  maxSizeMb: 10,
  error: undefined,
  compact: false,
})
const emit = defineEmits<{
  change: [files: File[]]
  validityChange: [invalid: boolean]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const entries = ref<FileEntry[]>([])
const replaceEntryId = ref<string | null>(null)
const liveMessage = ref('')
let entrySequence = 0
let parentForm: HTMLFormElement | null = null

const validFiles = computed(() => entries.value
  .filter(entry => !entry.error)
  .map(entry => entry.file))
const validFileCount = computed(() => validFiles.value.length)
const invalidFileCount = computed(() => entries.value.filter(entry => entry.error).length)
const hasIssues = computed(() => invalidFileCount.value > 0)
const displayedError = computed(() => props.error
  || (hasIssues.value
    ? 'Исправьте или уберите файлы с ошибками. Их нельзя приложить к заявке.'
    : ''))
const hintId = computed(() => `${props.id}-hint`)
const errorId = computed(() => `${props.id}-error`)
const describedBy = computed(() => [
  props.hint ? hintId.value : undefined,
  displayedError.value ? errorId.value : undefined,
].filter(Boolean).join(' ') || undefined)
const filesTotalSize = computed(() => `Общий размер: ${formatFileSize(
  entries.value.reduce((total, entry) => total + entry.file.size, 0),
)}`)
const allowedRules = computed(() => (props.accept || '')
  .split(',')
  .map(rule => rule.trim().toLowerCase())
  .filter(Boolean))

const extensionLabels: Record<string, string> = {
  jpeg: 'JPG',
  jpg: 'JPG',
  pdf: 'PDF',
  png: 'PNG',
  webp: 'WebP',
}
const allowedFormats = computed(() => {
  const labels = allowedRules.value
    .filter(rule => rule.startsWith('.'))
    .map(rule => rule.slice(1))
    .map(extension => extensionLabels[extension] || extension.toUpperCase())

  return [...new Set(labels)].join(', ')
})

onMounted(() => {
  parentForm = fileInput.value?.form || null
  parentForm?.addEventListener('formdata', onFormData)
  commitEntries(entries.value)
})

onBeforeUnmount(() => {
  parentForm?.removeEventListener('formdata', onFormData)
})

function onFilesChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files || [])

  input.value = ''

  if (!files.length)
    return

  const nextEntries = [...entries.value]
  const replacementIndex = replaceEntryId.value
    ? nextEntries.findIndex(entry => entry.id === replaceEntryId.value)
    : -1

  if (replacementIndex >= 0)
    nextEntries.splice(replacementIndex, 1)

  files.forEach((file, index) => {
    const entry = createEntry(file, validateFile(file, nextEntries))

    if (index === 0 && replacementIndex >= 0)
      nextEntries.splice(Math.min(replacementIndex, nextEntries.length), 0, entry)
    else
      nextEntries.push(entry)
  })

  replaceEntryId.value = null
  liveMessage.value = describeEntries(nextEntries)
  commitEntries(nextEntries)
}

function onUploadAreaClick(event: MouseEvent) {
  if (event.target instanceof HTMLInputElement)
    return

  replaceEntryId.value = props.maxFiles === 1 && entries.value.length === 1
    ? entries.value[0]?.id || null
    : null
}

function beginReplace(entry: FileEntry) {
  replaceEntryId.value = entry.id
  fileInput.value?.click()
}

function removeEntry(id: string) {
  const nextEntries = entries.value.filter(entry => entry.id !== id)

  liveMessage.value = 'Файл убран.'
  commitEntries(nextEntries)
}

function discardInvalid() {
  const nextEntries = entries.value.filter(entry => !entry.error)

  liveMessage.value = invalidFileCount.value
    ? 'Файлы с ошибками убраны.'
    : 'Файлов с ошибками нет.'

  commitEntries(nextEntries)
}

function discardAll() {
  replaceEntryId.value = null

  if (fileInput.value)
    fileInput.value.value = ''

  liveMessage.value = entries.value.length ? 'Все файлы убраны.' : ''
  commitEntries([])
}

function createEntry(file: File, error: string): FileEntry {
  entrySequence += 1

  return {
    id: `file-${entrySequence}`,
    file,
    error,
  }
}

function validateFile(file: File, currentEntries: FileEntry[]) {
  if (isDuplicate(file, currentEntries))
    return 'Этот файл уже добавлен.'

  const maxSizeBytes = props.maxSizeMb * 1024 * 1024

  if (file.size > maxSizeBytes)
    return `Файл больше ${props.maxSizeMb} МБ. Уменьшите его или выберите другой.`

  if (!isAllowedFile(file))
    return `Формат не поддерживается. Можно прикрепить: ${allowedFormats.value || 'JPG, PNG, WebP или PDF'}.`

  const currentValidCount = currentEntries.filter(entry => !entry.error).length

  if (currentValidCount >= props.maxFiles)
    return `Можно приложить не более ${props.maxFiles} файлов. Уберите один из принятых файлов.`

  return ''
}

function isDuplicate(file: File, currentEntries: FileEntry[]) {
  return currentEntries.some(entry => entry.file.name === file.name
    && entry.file.size === file.size
    && entry.file.lastModified === file.lastModified)
}

function isAllowedFile(file: File) {
  if (!allowedRules.value.length)
    return true

  const extension = file.name.split('.').pop()?.toLowerCase() || ''

  return allowedRules.value.some((rule) => {
    if (rule.startsWith('.'))
      return rule === `.${extension}`
    if (rule.endsWith('/*'))
      return file.type.startsWith(rule.slice(0, -1))

    return rule === file.type.toLowerCase()
  })
}

function commitEntries(nextEntries: FileEntry[]) {
  entries.value = nextEntries
  emit('change', validFiles.value)
  emit('validityChange', hasIssues.value)
}

function describeEntries(nextEntries: FileEntry[]) {
  const invalidCount = nextEntries.filter(entry => entry.error).length
  const acceptedCount = nextEntries.length - invalidCount

  if (invalidCount)
    return `Принято файлов: ${acceptedCount}. С ошибками: ${invalidCount}.`

  return `Принято файлов: ${acceptedCount}.`
}

function onFormData(event: Event) {
  const formDataEvent = event as Event & { formData: FormData }

  for (const file of validFiles.value)
    formDataEvent.formData.append(props.name, file, file.name)
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024)
    return `${Math.max(1, Math.ceil(bytes / 1024))} КБ`

  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} МБ`
}

defineExpose({
  discardAll,
  discardInvalid,
})
</script>
