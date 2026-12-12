<template>
  <div class="grid min-w-0">
    <section
      v-if="status === 'success'"
      ref="successPanel"
      role="status"
      aria-live="polite"
      tabindex="-1"
      class="min-w-0 outline-none"
    >
      <div class="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-4">
        <div
          class="flex size-12 items-center justify-center rounded-full bg-success text-on-dark"
          aria-hidden="true"
        >
          <Icon name="check" :size="24" />
        </div>

        <h2 id="contact-form-title" class="text-balance font-display text-[32px] font-normal leading-[1.15] tracking-[-.03em] text-ink lg:text-4xl">
          Заявка принята в работу
        </h2>
      </div>

      <p class="mt-3 max-w-[52ch] text-base leading-7 text-muted">
        Спасибо! Заявка получена. Свяжемся с вами по указанному телефону.
      </p>

      <div class="mt-7 border-t border-success/20 pt-6">
        <p class="font-mono text-xs uppercase tracking-[.06em] text-success">
          Что будет дальше
        </p>
        <ol class="mt-4 grid gap-4">
          <li class="grid grid-cols-[32px_minmax(0,1fr)] items-start gap-3">
            <span class="grid size-8 place-items-center rounded-full border border-success/20 bg-surface font-mono text-xs text-success">
              1
            </span>
            <div>
              <p class="font-medium leading-6 text-ink">
                Перезвоним в течение 15–30 минут
              </p>
              <p class="mt-1 text-sm leading-5 text-muted">
                В рабочее время уточним задачу, помещение, размеры и пожелания по будущей мебели.
              </p>
            </div>
          </li>
          <li class="grid grid-cols-[32px_minmax(0,1fr)] items-start gap-3">
            <span class="grid size-8 place-items-center rounded-full border border-success/20 bg-surface font-mono text-xs text-success">
              2
            </span>
            <div>
              <p class="font-medium leading-6 text-ink">
                Подготовим предложение
              </p>
              <p class="mt-1 text-sm leading-5 text-muted">
                Сориентируем по стоимости, материалам и возможной комплектации.
              </p>
            </div>
          </li>
          <li class="grid grid-cols-[32px_minmax(0,1fr)] items-start gap-3">
            <span class="grid size-8 place-items-center rounded-full border border-success/20 bg-surface font-mono text-xs text-success">
              3
            </span>
            <div>
              <p class="font-medium leading-6 text-ink">
                Согласуем следующий шаг
              </p>
              <p class="mt-1 text-sm leading-5 text-muted">
                Договоримся о замере или обсудим доработку проекта.
              </p>
            </div>
          </li>
        </ol>
      </div>

      <div class="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap">
        <Button
          href="/kuhni/"
          styling="primary"
          size="md"
        >
          Перейти в каталог
        </Button>
        <Button
          type="button"
          styling="secondary"
          size="md"
          :show-dot="false"
          @click="returnToForm"
        >
          Отправить ещё сообщение
        </Button>
      </div>
    </section>

    <div v-else>
      <h2 id="contact-form-title" class="font-display text-[32px] font-normal leading-[1.15] tracking-[-.03em] text-ink lg:text-4xl">
        Написать нам
      </h2>

      <form
        ref="formElement"
        class="mt-6 grid gap-4 md:gap-5 lg:mt-8"
        enctype="multipart/form-data"
        method="post"
        @submit.prevent="submit"
        @focusin="onFocus"
      >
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

        <div class="grid gap-4 md:grid-cols-2 md:gap-5">
          <Input
            id="contact-page-name"
            v-model="name"
            label="Имя"
            name="name"
            autocomplete="name"
            placeholder="Ваше имя"
            :maxlength="120"
          />

          <Input
            id="contact-page-email"
            v-model="email"
            label="Электронная почта"
            type="email"
            name="email"
            inputmode="email"
            autocomplete="email"
            placeholder="you@example.com"
            :maxlength="254"
            :error="emailError"
            @focus="clearEmailError"
          />
        </div>

        <Input
          id="contact-page-phone"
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

        <Textarea
          id="contact-page-message"
          v-model="message"
          label="Сообщение"
          name="message"
          placeholder="Расскажите о помещении, размерах или задаче"
          :maxlength="3000"
        />

        <p v-if="error" role="alert" class="text-sm leading-5 text-error">
          {{ error }}
        </p>

        <Checkbox
          id="contact-page-consent"
          v-model="consent"
          name="consent"
          class="cursor-pointer"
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
          styling="dark"
          :disabled="status === 'sending'"
          class-name="justify-self-end"
          @click="trackSubmitAttempt"
        >
          {{ status === 'sending' ? 'Отправляем…' : 'Отправить сообщение' }}
        </Button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { HoneypotPayload } from '../../../shared/api/content'
import { nextTick, ref, watch } from 'vue'
import Button from '../../../shared/components/Button.vue'
import Checkbox from '../../../shared/components/Checkbox.vue'
import Icon from '../../../shared/components/Icon.vue'
import Input from '../../../shared/components/Input.vue'
import Textarea from '../../../shared/components/Textarea.vue'
import { useLeadForm } from './useLeadForm'

interface Props {
  sourcePath: string
  honeypot: HoneypotPayload
}

const props = defineProps<Props>()
const formElement = ref<HTMLFormElement | null>(null)
const successPanel = ref<HTMLElement | null>(null)
const message = ref('')

const {
  name,
  contact,
  email,
  consent,
  status,
  error,
  contactError,
  emailError,
  clearContactError,
  clearEmailError,
  validateContact,
  onFocus,
  trackSubmitAttempt,
  submit,
  reset,
} = useLeadForm({
  sourcePath: () => props.sourcePath,
  intent: () => 'contact',
  placement: 'inline',
  formElement: () => formElement.value,
  kind: () => 'consultation',
  contactInputId: 'contact-page-phone',
  emailInputId: 'contact-page-email',
})

watch(status, async (value) => {
  if (value !== 'success')
    return

  await nextTick()
  successPanel.value?.focus()
})

async function returnToForm() {
  reset()
  await nextTick()
  document.getElementById('contact-page-phone')?.focus()
}
</script>
