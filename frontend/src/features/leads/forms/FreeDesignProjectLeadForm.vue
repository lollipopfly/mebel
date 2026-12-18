<template>
  <div class="grid min-w-0">
    <div
      v-if="status === 'success'"
      role="status"
      aria-live="polite"
      class="col-start-1 row-start-1 self-center rounded-[24px] bg-form-surface p-4 sm:p-5 md:p-7 lg:rounded-[28px]"
    >
      <div class="flex items-start gap-4">
        <span
          class="flex size-12 shrink-0 items-center justify-center rounded-full bg-success text-on-dark"
          aria-hidden="true"
        >
          <Icon name="check" :size="24" />
        </span>
        <div class="min-w-0">
          <h3 class="text-balance font-display text-[clamp(28px,5vw,32px)] font-normal leading-[1.15] tracking-[-.025em]">
            {{ props.successTitle }}
          </h3>
          <p class="mt-3 max-w-[52ch] text-base leading-7 text-muted">
            {{ props.successMessage }}
          </p>
        </div>
      </div>
    </div>

    <form
      ref="formElement"
      class="col-start-1 row-start-1 grid gap-4 transition-opacity duration-short motion-reduce:transition-none md:gap-5 lg:gap-[22px]"
      :class="status === 'success' ? 'pointer-events-none opacity-0' : ''"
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

      <div class="grid gap-4 md:gap-5 lg:gap-[22px]">
        <Input
          id="contact-form-name"
          v-model="name"
          label="Имя"
          name="name"
          autocomplete="name"
          placeholder="Ваше имя"
        />

        <Input
          id="contact-form-phone"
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
      </div>

      <p v-if="error" role="alert" class="text-sm leading-5 text-error">
        {{ error }}
      </p>

      <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
        <Checkbox
          id="contact-form-consent"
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
          {{ status === 'sending' ? 'Отправляем…' : props.submitLabel }}
        </Button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import type { HoneypotPayload } from '../../../shared/api/content'
import type { LeadIntent } from '../../../shared/lib/leadIntent'
import { ref } from 'vue'
import Button from '../../../shared/components/Button.vue'
import Checkbox from '../../../shared/components/Checkbox.vue'
import Icon from '../../../shared/components/Icon.vue'
import Input from '../../../shared/components/Input.vue'
import { LeadIntent as Intent } from '../../../shared/lib/leadIntent'
import { useLeadForm } from './useLeadForm'

interface Props {
  sourcePath: string
  honeypot: HoneypotPayload
  kind?: string
  projectId?: number
  intent?: LeadIntent
  submitLabel?: string
  successTitle?: string
  successMessage?: string
}

const props = withDefaults(defineProps<Props>(), {
  kind: 'consultation',
  projectId: undefined,
  intent: Intent.Calculation,
  submitLabel: 'Отправить заявку',
  successTitle: 'Спасибо, заявка принята',
  successMessage: 'Свяжемся с вами в рабочее время и уточним следующий шаг.',
})
const formElement = ref<HTMLFormElement | null>(null)

const {
  name,
  contact,
  consent,
  status,
  error,
  contactError,
  clearContactError,
  validateContact,
  onFocus,
  trackSubmitAttempt,
  submit,
} = useLeadForm({
  sourcePath: () => props.sourcePath,
  intent: () => props.intent,
  placement: 'inline',
  formElement: () => formElement.value,
  kind: () => props.kind,
  projectId: () => props.projectId,
  contactInputId: 'contact-form-phone',
})
</script>
