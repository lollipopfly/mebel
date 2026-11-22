<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Icon from '../../../shared/components/Icon.vue'
import { track } from '../../../shared/lib/analytics'

const props = defineProps<{ sourcePath: string, kind?: string, projectId?: number }>()
const contact = ref('')
const locality = ref('')
const district = ref('')
const message = ref('')
const kind = ref(props.kind || 'consultation')
const consent = ref(false)
const files = ref<File[]>([])
const status = ref<'idle' | 'sending' | 'success' | 'error'>('idle')
const error = ref('')
const requestId = ref<string | null>(null)

onMounted(() => track('form_open'))
const started = ref(false)

function onFocus() {
  if (!started.value) {
    started.value = true
    track('form_start')
  }
}

function onFiles(event: Event) {
  files.value = Array.from((event.target as HTMLInputElement).files || [])
}

async function submit() {
  error.value = ''
  if (!consent.value) {
    error.value = 'Подтвердите согласие на обработку данных.'

    return
  }
  status.value = 'sending'
  const body = new FormData()

  requestId.value ||= crypto.randomUUID()
  body.set('request_id', requestId.value)
  body.set('contact', contact.value)
  body.set('contact_method', 'phone')
  body.set('kind', kind.value)
  body.set('locality', locality.value)
  body.set('district', district.value)
  body.set('message', message.value)
  body.set('source_path', props.sourcePath)
  body.set('consent', '1')
  body.set('consent_version', '2026-11-09')
  if (props.projectId)
    body.set('project_id', String(props.projectId))
  files.value.forEach(file => body.append('files[]', file))
  try {
    const response = await fetch('/api/lead', { method: 'POST', body })
    const result = await response.json()

    if (!response.ok || !result.accepted)
      throw new Error(result.message || 'Не удалось отправить заявку. Проверьте данные и попробуйте ещё раз.')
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

<template>
  <div v-if="status === 'success'" role="status" class="rounded-3xl border border-ink/20 p-8 bg-white/70">
    <h3 class="display text-4xl">
      Заявка принята
    </h3><p class="mt-4 text-sm leading-7">
      Мы сохранили обращение. Условия и следующий шаг обсудим по указанному контакту.
    </p>
  </div>
  <form v-else class="grid gap-5" enctype="multipart/form-data" @submit.prevent="submit" @focusin="onFocus">
    <div class="grid sm:grid-cols-2 gap-5">
      <label class="grid gap-2 text-sm font-semibold">Телефон для связи <span class="text-accent">*</span><input v-model="contact" required type="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" class="rounded-xl border border-ink/20 bg-white px-4 h-14 outline-none focus:border-accent"></label>
      <label class="grid gap-2 text-sm font-semibold">Что рассчитываем<select v-model="kind" class="rounded-xl border border-ink/20 bg-white px-4 h-14 outline-none focus:border-accent"><option value="consultation">Нужна консультация</option><option value="kitchen">Кухня</option><option value="wardrobe">Шкаф</option></select></label>
    </div>
    <div class="grid sm:grid-cols-2 gap-5">
      <label class="grid gap-2 text-sm font-semibold">Населённый пункт<input v-model="locality" type="text" autocomplete="address-level2" placeholder="Город, село или деревня" class="rounded-xl border border-ink/20 bg-white px-4 h-14 outline-none focus:border-accent"></label>
      <label class="grid gap-2 text-sm font-semibold">Район области <span class="font-normal text-muted">необязательно</span><input v-model="district" type="text" placeholder="Если знаете" class="rounded-xl border border-ink/20 bg-white px-4 h-14 outline-none focus:border-accent"></label>
    </div>
    <label class="grid gap-2 text-sm font-semibold">Расскажите о задаче <span class="font-normal text-muted">необязательно</span><textarea v-model="message" rows="4" placeholder="Размеры, планировка, материалы, пожелания по хранению" class="rounded-xl border border-ink/20 bg-white p-4 outline-none focus:border-accent" /></label>
    <label class="grid gap-2 text-sm font-semibold"><span class="inline-flex items-center gap-2"><Icon name="upload" :size="18" />План, фото или эскиз <span class="font-normal text-muted">необязательно</span></span><input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf" class="block w-full text-xs file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-3 file:text-white" @change="onFiles"><span class="text-xs font-normal text-muted">До 5 файлов, каждый до 10 МБ. JPG, PNG, WebP или PDF.</span></label>
    <label class="flex items-start gap-3 text-xs leading-6"><input v-model="consent" type="checkbox" required class="mt-1 accent-accent"><span>Согласен на обработку данных для ответа на обращение. <a href="/privacy/" class="underline">Политика</a> и <a href="/consent/" class="underline">условия согласия</a>.</span></label>
    <p v-if="error" role="alert" class="text-sm text-red-700">
      {{ error }}
    </p>
    <button type="submit" :disabled="status === 'sending'" class="pill justify-self-start min-w-48 disabled:opacity-60">
      {{ status === 'sending' ? 'Отправляем…' : 'Отправить заявку' }} <Icon name="arrow-right" :size="16" />
    </button>
  </form>
</template>
