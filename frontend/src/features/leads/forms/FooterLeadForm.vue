<template>
  <form
    v-if="status !== 'success'"
    ref="formElement"
    class="grid gap-3"
    enctype="multipart/form-data"
    method="post"
    @submit.prevent="submit"
    @focusin="onFocus"
  >
    <input type="hidden" name="form_intent" :value="LeadIntent.Calculation">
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

    <div class="flex flex-col gap-2 rounded-3xl border border-on-dark/20 bg-on-dark/5 p-2 sm:flex-row sm:items-center sm:rounded-full sm:pl-5 sm:pr-1.5">
      <input
        id="footer-lead-phone"
        v-maska="phoneMask"
        :value="contact"
        type="tel"
        name="contact"
        inputmode="tel"
        autocomplete="tel"
        placeholder="Ваш номер телефона"
        required
        :aria-invalid="contactError ? 'true' : undefined"
        aria-describedby="footer-lead-phone-error"
        class="h-11 min-w-0 flex-1 appearance-none border-0 bg-transparent px-3 font-body text-base text-on-dark outline-none placeholder:text-on-dark/50 focus:outline-none sm:px-0"
        @maska="onMaska"
        @focus="clearContactError"
        @blur="validateContact"
      >
      <Button
        type="submit"
        styling="light"
        size="md"
        :disabled="status === 'sending'"
        class-name="shrink-0"
        @click="trackSubmitAttempt"
      >
        {{ status === 'sending' ? 'Отправляем…' : 'Рассчитать' }}
      </Button>
    </div>

    <p v-if="contactError" id="footer-lead-phone-error" class="text-sm leading-5 text-on-dark">
      {{ contactError }}
    </p>
    <p v-if="error" role="alert" class="text-sm leading-5 text-on-dark">
      {{ error }}
    </p>

    <Checkbox
      id="footer-lead-consent"
      v-model="consent"
      name="consent"
      class="items-start text-xs leading-[1.5] text-on-dark-muted"
      required
    >
      <span class="block">
        Я даю согласие на
        <a
          href="/consent/"
          target="_blank"
          rel="noopener noreferrer"
          class="underline underline-offset-4 transition-colors duration-short hover:text-on-dark"
          @click.stop
        >обработку персональных данных</a>
        и подтверждаю, что ознакомлен(а) с
        <a
          href="/privacy/"
          target="_blank"
          rel="noopener noreferrer"
          class="underline underline-offset-4 transition-colors duration-short hover:text-on-dark"
          @click.stop
        >Политикой конфиденциальности</a>.
      </span>
    </Checkbox>
  </form>

  <p v-else role="status" aria-live="polite" class="max-w-[42ch] text-base leading-7 text-on-dark">
    Заявка принята. Перезвоним в рабочее время и уточним детали расчёта.
  </p>
</template>

<script setup lang="ts">
import type { HoneypotPayload } from '../../../shared/api/content'
import { vMaska } from 'maska/vue'
import { ref } from 'vue'
import Button from '../../../shared/components/Button.vue'
import Checkbox from '../../../shared/components/Checkbox.vue'
import { LeadIntent } from '../../../shared/lib/leadIntent'
import { useLeadForm } from './useLeadForm'

interface Props {
  sourcePath: string
  honeypot: HoneypotPayload
}

const props = defineProps<Props>()
const formElement = ref<HTMLFormElement | null>(null)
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

const {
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
  intent: () => LeadIntent.Calculation,
  contactInputId: 'footer-lead-phone',
  placement: 'inline',
  formElement: () => formElement.value,
})

function onMaska(event: Event) {
  contact.value = (event as CustomEvent<{ masked: string }>).detail.masked
}
</script>
