import type { CtaPlacement } from '../../../shared/lib/ctaPlacement'
import type { LeadIntent } from '../../../shared/lib/leadIntent'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { track } from '../../../shared/lib/analytics'

interface Options {
  sourcePath: () => string
  intent: () => LeadIntent
  contactInputId: string
  emailInputId?: string
  placement: 'inline' | 'popup'
  formElement: () => HTMLFormElement | null
  filesInputId?: string
  filesInvalid?: () => boolean
  kind?: () => string | undefined
  ctaPlacement?: () => CtaPlacement | undefined
  projectId?: () => number | undefined
}

export function useLeadForm(options: Options) {
  const name = ref('')
  const contact = ref('')
  const email = ref('')
  const consent = ref(false)
  const status = ref<'idle' | 'sending' | 'success' | 'error'>('idle')
  const error = ref('')
  const requestId = ref<string | null>(null)
  const started = ref(false)
  const contactError = ref('')
  const emailError = ref('')
  const filesError = ref('')
  let observer: IntersectionObserver | undefined
  let lastSubmitAttemptAt = 0

  onMounted(() => {
    if (options.placement === 'popup') {
      track('popup_open', analyticsData())

      return
    }

    const form = options.formElement()

    if (!form)
      return

    if (typeof IntersectionObserver === 'undefined') {
      track('form_view', analyticsData())

      return
    }

    observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting))
        return

      track('form_view', analyticsData())
      observer?.disconnect()
      observer = undefined
    }, { threshold: 0.25 })

    observer.observe(form)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
  })

  function onFocus() {
    if (started.value)
      return

    started.value = true
    track('form_start', analyticsData())
  }

  function analyticsData(extra: { error_stage?: 'validation' | 'server' | 'network' } = {}) {
    const projectId = options.projectId?.()
    const ctaPlacement = options.ctaPlacement?.()

    return {
      placement: options.placement,
      form_intent: options.intent(),
      ...(projectId ? { project_id: projectId } : {}),
      ...(ctaPlacement ? { cta_placement: ctaPlacement } : {}),
      ...extra,
    }
  }

  function trackSubmitAttempt() {
    const now = Date.now()

    if (now - lastSubmitAttemptAt < 500)
      return

    lastSubmitAttemptAt = now
    track('form_submit_attempt', analyticsData())
  }

  function clearContactError() {
    contactError.value = ''
  }

  function clearEmailError() {
    emailError.value = ''
  }

  function clearFilesError() {
    filesError.value = ''
  }

  function clearError() {
    error.value = ''
  }

  function reset() {
    status.value = 'idle'
    error.value = ''
    requestId.value = null
    contactError.value = ''
    emailError.value = ''
    filesError.value = ''
    consent.value = false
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
    trackSubmitAttempt()
    await submitForm(event.currentTarget as HTMLFormElement)
  }

  async function submitForm(form: HTMLFormElement) {
    error.value = ''
    emailError.value = ''
    filesError.value = ''

    if (!validateContact()) {
      document.getElementById(options.contactInputId)?.focus()
      track('lead_submit_error', analyticsData({ error_stage: 'validation' }))

      return
    }

    if (options.filesInvalid?.()) {
      status.value = 'error'
      error.value = 'Исправьте или уберите файлы с ошибками. Либо отправьте заявку без вложений.'
      document.getElementById(options.filesInputId || '')?.focus()
      track('lead_submit_error', analyticsData({ error_stage: 'validation' }))

      return
    }

    if (!consent.value) {
      error.value = 'Подтвердите согласие на обработку данных.'
      track('lead_submit_error', analyticsData({ error_stage: 'validation' }))

      return
    }

    status.value = 'sending'
    const body = new FormData(form)

    requestId.value ||= crypto.randomUUID()
    body.set('request_id', requestId.value)
    body.set('contact_method', 'phone')
    body.set('kind', options.kind?.() || 'consultation')
    body.set('form_intent', options.intent())
    body.set('source_path', options.sourcePath())
    body.set('consent', '1')
    body.set('consent_version', '2026-12-08')

    const projectId = options.projectId?.()

    if (projectId)
      body.set('project_id', String(projectId))

    const ctaPlacement = options.ctaPlacement?.()

    if (ctaPlacement)
      body.set('cta_placement', ctaPlacement)

    try {
      const response = await fetch('/api/lead', { method: 'POST', body })
      const result = await response.json() as {
        accepted?: boolean
        message?: string
        errors?: Record<string, string[]>
      }
      const fieldMessages = Object.values(result.errors || {}).flat()
      const contactMessage = result.errors?.contact?.[0]
      const emailMessage = result.errors?.email?.[0]
      const filesMessage = Object.entries(result.errors || {})
        .find(([field]) => field === 'files' || field.startsWith('files.'))?.[1]?.[0]

      if (!response.ok || !result.accepted) {
        if (contactMessage) {
          contactError.value = contactMessage
          status.value = 'error'
          document.getElementById(options.contactInputId)?.focus()
          track('lead_submit_error', analyticsData({ error_stage: 'server' }))

          return
        }

        if (emailMessage && options.emailInputId) {
          emailError.value = emailMessage
          status.value = 'error'
          document.getElementById(options.emailInputId)?.focus()
          track('lead_submit_error', analyticsData({ error_stage: 'server' }))

          return
        }

        if (filesMessage) {
          filesError.value = filesMessage
          status.value = 'error'
          track('lead_submit_error', analyticsData({ error_stage: 'server' }))

          return
        }

        throw new Error(
          fieldMessages[0]
          || 'Не удалось отправить заявку. Проверьте данные и попробуйте ещё раз.',
        )
      }

      status.value = 'success'
      track('lead_submit_success', analyticsData())
    }
    catch (errorValue) {
      status.value = 'error'
      error.value = errorValue instanceof Error
        ? errorValue.message
        : 'Ошибка отправки'

      track('lead_submit_error', analyticsData({ error_stage: 'network' }))
    }
  }

  return {
    name,
    contact,
    email,
    consent,
    status,
    error,
    contactError,
    emailError,
    filesError,
    clearContactError,
    clearEmailError,
    clearFilesError,
    clearError,
    reset,
    validateContact,
    onFocus,
    trackSubmitAttempt,
    submit,
  }
}
