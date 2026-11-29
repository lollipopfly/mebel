<template>
  <div :class="props.keepHeightOnSuccess ? 'grid min-w-0' : undefined">
    <div
      v-if="status === 'success'"
      role="status"
      aria-live="polite"
      class="rounded-[24px] bg-form-surface p-4 min-[480px]:p-5 min-[680px]:p-7 min-[810px]:rounded-[28px]" :class="[
        props.keepHeightOnSuccess ? 'col-start-1 row-start-1 self-center' : '',
      ]"
    >
      <h3 class="text-balance font-display text-[clamp(1.75rem,5vw,2rem)] font-normal leading-[1.15] tracking-[-.025em]">
        {{ props.successTitle }}
      </h3>
      <p class="mt-4 max-w-[52ch] text-base leading-7 text-muted">
        {{ props.successMessage }}
      </p>
    </div>

    <form
      class="grid gap-4 transition-opacity duration-200 motion-reduce:transition-none min-[680px]:gap-5 min-[1000px]:gap-[22px]" :class="[
        props.keepHeightOnSuccess ? 'col-start-1 row-start-1' : '',
        status === 'success'
          ? props.keepHeightOnSuccess
            ? 'pointer-events-none opacity-0'
            : 'hidden'
          : '',
      ]"
      :inert="status === 'success'"
      :aria-hidden="status === 'success' ? 'true' : undefined"
      enctype="multipart/form-data"
      method="post"
      @submit.prevent="submit"
      @focusin="onFocus"
    >
      <input type="hidden" name="form_intent" :value="props.intent">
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

      <div v-if="props.heading" class="grid gap-2 pb-2 pr-10 min-[680px]:pr-16">
        <h3
          :id="props.headingId"
          class="text-balance font-display text-[clamp(1.4rem,4vw,1.625rem)] font-light leading-[1.1] tracking-[-.03em] text-[#1d1d1b]"
        >
          {{ props.heading }}
        </h3>
        <p v-if="props.description" class="max-w-[52ch] text-sm leading-6 text-muted">
          {{ props.description }}
        </p>
      </div>

      <div class="grid gap-4 min-[680px]:gap-5 min-[1000px]:gap-[22px]">
        <Input
          v-if="props.showName"
          id="lead-name"
          v-model="name"
          label="Имя"
          name="name"
          autocomplete="name"
          placeholder="Ваше имя"
          required
        />

        <Input
          id="lead-contact"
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

        <label v-if="props.showKind" class="grid gap-2 text-sm font-normal leading-[1.4]">
          Что рассчитываем
          <span class="relative flex h-[54px] w-full overflow-hidden rounded-[14px] border border-field-border bg-field focus-within:border-brand">
            <select
              v-model="kind"
              name="kind"
              class="h-full w-full appearance-none border-0 bg-transparent px-3 font-body text-base font-normal leading-[1.25] text-control outline-none focus:outline-none focus-visible:outline-none!"
            >
              <option value="consultation">Нужна консультация</option>
              <option value="kitchen">Кухня</option>
              <option value="wardrobe">Шкаф</option>
            </select>
          </span>
        </label>

        <Input
          v-if="props.showEmail"
          id="lead-email"
          v-model="email"
          label="E-mail"
          type="email"
          name="email"
          autocomplete="email"
          inputmode="email"
          placeholder="name@example.ru"
          optional
        />

        <label v-if="props.showMessage" class="grid gap-2 text-sm font-normal leading-[1.4]">
          <span>
            Расскажите о задаче
            <span class="font-normal text-muted">необязательно</span>
          </span>
          <span class="relative flex h-[150px] w-full overflow-hidden rounded-[14px] border border-field-border bg-field focus-within:border-brand">
            <textarea
              v-model="message"
              name="message"
              rows="4"
              placeholder="Размеры, планировка, материалы, пожелания по хранению"
              class="h-full w-full resize-none border-0 bg-transparent p-3 font-body text-base font-normal leading-[1.35] text-control outline-none placeholder:text-placeholder focus:outline-none focus-visible:outline-none!"
            />
          </span>
        </label>

        <label v-if="props.showFiles" class="grid gap-2 text-sm font-normal leading-[1.4]">
          <span class="inline-flex items-center gap-2">
            <Icon name="upload" :size="18" />
            План, фото или эскиз
            <span class="font-normal text-muted">необязательно</span>
          </span>
          <input
            type="file"
            name="files[]"
            multiple
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            class="block w-full rounded-[14px] border border-field-border bg-field p-3 text-sm leading-5 text-muted file:mr-4 file:rounded-full file:border-0 file:bg-dark file:px-4 file:py-2.5 file:text-sm file:text-on-dark"
          >
          <span class="text-sm font-normal leading-5 text-muted">
            До 5 файлов, каждый до 10 МБ. JPG, PNG, WebP или PDF.
          </span>
        </label>
      </div>

      <p v-if="error" role="alert" class="text-sm leading-5 text-error">
        {{ error }}
      </p>

      <div class="flex flex-col gap-3 min-[680px]:flex-row min-[680px]:items-center min-[680px]:justify-between min-[680px]:gap-4">
        <Checkbox
          id="lead-consent"
          v-model="consent"
          name="consent"
          class="min-w-0 flex-1"
          required
        >
          Я принимаю условия
          <a href="/privacy/" target="_blank" class="underline" @click.stop>политики конфиденциальности</a>
        </Checkbox>

        <Button
          type="submit"
          size="lg"
          styling="dark"
          :disabled="status === 'sending'"
          class-name="w-full shrink-0 min-[680px]:w-auto min-[680px]:min-w-48"
        >
          {{ status === 'sending' ? 'Отправляем…' : props.submitLabel }}
        </Button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import type { HoneypotPayload } from '../../../shared/api/content'
import { onMounted, ref } from 'vue'
import Button from '../../../shared/components/Button.vue'
import Checkbox from '../../../shared/components/Checkbox.vue'
import Icon from '../../../shared/components/Icon.vue'
import Input from '../../../shared/components/Input.vue'
import { track } from '../../../shared/lib/analytics'

interface Props {
  sourcePath: string
  honeypot: HoneypotPayload
  kind?: string
  projectId?: number
  intent?: string
  heading?: string
  description?: string
  headingId?: string
  submitLabel?: string
  successTitle?: string
  successMessage?: string
  showName?: boolean
  showEmail?: boolean
  showKind?: boolean
  showMessage?: boolean
  showFiles?: boolean
  keepHeightOnSuccess?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  kind: 'consultation',
  projectId: undefined,
  intent: 'calculation',
  heading: undefined,
  description: undefined,
  headingId: 'lead-form-title',
  submitLabel: 'Отправить заявку',
  successTitle: 'Спасибо, заявка принята',
  successMessage: 'Свяжемся с вами в рабочее время и уточним следующий шаг.',
  showName: false,
  showEmail: false,
  showKind: true,
  showMessage: true,
  showFiles: true,
  keepHeightOnSuccess: false,
})

const name = ref('')
const contact = ref('')
const email = ref('')
const message = ref('')
const kind = ref(props.kind)
const consent = ref(false)
const status = ref<'idle' | 'sending' | 'success' | 'error'>('idle')
const error = ref('')
const requestId = ref<string | null>(null)
const started = ref(false)
const contactError = ref('')

onMounted(() => track('form_open'))

function onFocus() {
  if (started.value)
    return

  started.value = true
  track('form_start')
}

function clearContactError() {
  contactError.value = ''
}

function validateContact(): boolean {
  const digits = contact.value.replace(/\D/g, '')
  const nationalDigits = digits.startsWith('7') ? digits.slice(1) : digits

  if (!nationalDigits) {
    contactError.value = 'Введите номер телефона.'

    return false
  }

  if (digits.length !== 11) {
    contactError.value = 'Введите номер телефона полностью: 11 цифр.'

    return false
  }

  contactError.value = ''

  return true
}

async function submit(event: SubmitEvent) {
  const form = event.currentTarget as HTMLFormElement

  error.value = ''

  if (!validateContact()) {
    document.getElementById('lead-contact')?.focus()

    return
  }

  if (!consent.value) {
    error.value = 'Подтвердите согласие на обработку данных.'

    return
  }

  status.value = 'sending'
  const body = new FormData(form)

  requestId.value ||= crypto.randomUUID()
  body.set('request_id', requestId.value)
  body.set('contact_method', 'phone')
  body.set('kind', kind.value)
  body.set('form_intent', props.intent)
  body.set('source_path', props.sourcePath)
  body.set('consent', '1')
  body.set('consent_version', '2026-11-09')
  if (props.projectId)
    body.set('project_id', String(props.projectId))

  try {
    const response = await fetch('/api/lead', { method: 'POST', body })
    const result = await response.json() as {
      accepted?: boolean
      message?: string
      errors?: Record<string, string[]>
    }
    const contactMessage = result.errors?.contact?.[0]

    if (!response.ok || !result.accepted) {
      if (contactMessage) {
        contactError.value = contactMessage
        status.value = 'error'
        document.getElementById('lead-contact')?.focus()
        track('lead_submit_error')

        return
      }

      throw new Error(result.message || 'Не удалось отправить заявку. Проверьте данные и попробуйте ещё раз.')
    }

    status.value = 'success'
    track('lead_submit_success')
  }
  catch (e) {
    status.value = 'error'
    error.value = e instanceof Error
      ? e.message
      : 'Ошибка отправки'

    track('lead_submit_error')
  }
}
</script>
