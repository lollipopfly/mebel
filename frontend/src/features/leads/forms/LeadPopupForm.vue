<template>
  <div class="grid min-w-0">
    <form
      v-if="status !== 'success'"
      ref="formElement"
      class="grid gap-4 md:gap-5 lg:gap-[22px]"
      enctype="multipart/form-data"
      method="post"
      @submit.prevent="submit"
      @focusin="onFocus"
    >
      <input type="hidden" name="form_intent" :value="props.intent">
      <input v-if="props.projectId" type="hidden" name="project_id" :value="props.projectId">
      <input v-if="props.kind" type="hidden" name="kind" :value="props.kind">
      <div v-if="props.honeypot.enabled" class="hidden" aria-hidden="true">
        <input
          :name="props.honeypot.nameFieldName"
          type="text"
          tabindex="-1"
          autocomplete="off"
        >
        <input
          :name="props.honeypot.validFromFieldName"
          type="text"
          :value="props.honeypot.encryptedValidFrom"
          tabindex="-1"
          autocomplete="off"
        >
      </div>

      <div class="grid gap-4 md:gap-5 lg:gap-[22px]">
        <Input
          id="lead-popup-name"
          v-model="name"
          label="Имя"
          name="name"
          autocomplete="name"
          placeholder="Ваше имя"
        />

        <Input
          id="lead-popup-phone"
          v-model="contact"
          label="Телефон"
          type="tel"
          name="contact"
          inputmode="tel"
          autocomplete="tel"
          required
          :error="contactError"
          @focus="clearContactError"
          @blur="validateContact"
        />

        <FileUpload
          v-if="props.showFiles"
          id="lead-popup-files"
          ref="fileUpload"
          label="Есть планировка или фото?"
          hint="Прикрепите один файл для более точного расчёта"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          :max-files="1"
          :max-size-mb="10"
          :multiple="false"
          compact
          :error="filesError"
          @change="onFilesChange"
          @validity-change="filesInvalid = $event"
        />
      </div>

      <div
        v-if="props.showFiles && filesAttention"
        class="flex flex-col gap-3 rounded-[14px] border border-line bg-surface-soft p-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="max-w-[42ch] text-sm leading-5 text-muted">
          Исправьте вложения или отправьте заявку без них.
        </p>
        <Button
          type="button"
          styling="secondary"
          size="md"
          class-name="w-full sm:w-auto"
          @click="submitWithoutFiles"
        >
          Отправить без файлов
        </Button>
      </div>

      <p v-if="error" role="alert" class="text-sm leading-5 text-error">
        {{ error }}
      </p>

      <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
        <Checkbox
          id="lead-popup-consent"
          v-model="consent"
          name="consent"
          class="min-w-0 flex-1 cursor-pointer"
          required
        >
          <span class="block text-xs leading-[1.5]">
            Я даю согласие на
            <a
              href="/consent/"
              target="_blank"
              rel="noopener noreferrer"
              class="underline underline-offset-4"
              @click.stop
            >обработку персональных данных</a>
            и подтверждаю, что ознакомлен(а) с
            <a
              href="/privacy/"
              target="_blank"
              rel="noopener noreferrer"
              class="underline underline-offset-4"
              @click.stop
            >Политикой конфиденциальности</a>.
          </span>
        </Checkbox>

        <Button
          type="submit"
          styling="primary"
          :disabled="status === 'sending'"
          class-name="w-full shrink-0 md:w-auto md:min-w-48"
          @click="trackSubmitAttempt"
        >
          {{ status === 'sending' ? 'Отправляем…' : submitLabel }}
        </Button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import type { HoneypotPayload } from '../../../shared/api/content'
import type { CtaPlacement } from '../../../shared/lib/ctaPlacement'
import { computed, nextTick, ref, watch } from 'vue'
import Button from '../../../shared/components/Button.vue'
import Checkbox from '../../../shared/components/Checkbox.vue'
import FileUpload from '../../../shared/components/FileUpload.vue'
import Input from '../../../shared/components/Input.vue'
import { LeadIntent } from '../../../shared/lib/leadIntent'
import { useLeadForm } from './useLeadForm'

interface Props {
  sourcePath: string
  honeypot: HoneypotPayload
  projectId?: number
  kind?: string
  intent?: LeadIntent
  ctaPlacement?: CtaPlacement
  showFiles?: boolean
}

interface FileUploadHandle {
  discardAll: () => void
}

const props = withDefaults(defineProps<Props>(), {
  projectId: undefined,
  kind: undefined,
  intent: LeadIntent.HeaderCalc,
  ctaPlacement: undefined,
  showFiles: true,
})

const emit = defineEmits<{
  success: [payload: { filesCount: number }]
}>()

const formElement = ref<HTMLFormElement | null>(null)
const fileUpload = ref<FileUploadHandle | null>(null)
const filesInvalid = ref(false)
const validFilesCount = ref(0)

const {
  name,
  contact,
  consent,
  status,
  error,
  contactError,
  filesError,
  clearContactError,
  clearFilesError,
  clearError,
  validateContact,
  onFocus,
  trackSubmitAttempt,
  submit,
} = useLeadForm({
  sourcePath: () => props.sourcePath,
  intent: () => props.intent,
  contactInputId: 'lead-popup-phone',
  placement: 'popup',
  formElement: () => formElement.value,
  kind: () => props.kind,
  ctaPlacement: () => props.ctaPlacement,
  projectId: () => props.projectId,
  filesInputId: 'lead-popup-files',
  filesInvalid: () => filesInvalid.value,
})
const filesAttention = computed(() => filesInvalid.value || Boolean(filesError.value))
const submitLabel = computed(() => props.intent === LeadIntent.Measurement ? 'Записаться' : 'Получить расчёт')

watch(status, (value) => {
  if (value === 'success')
    emit('success', { filesCount: validFilesCount.value })
})

function onFilesChange(files: File[]) {
  clearFilesError()
  clearError()
  validFilesCount.value = files.length
}

async function submitWithoutFiles() {
  fileUpload.value?.discardAll()
  clearFilesError()
  clearError()
  await nextTick()

  if (formElement.value)
    formElement.value.requestSubmit()
}
</script>
