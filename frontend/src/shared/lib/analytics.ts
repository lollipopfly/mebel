import type { LeadIntent } from './leadIntent'

type EventName = 'form_view' | 'popup_open' | 'form_start' | 'form_submit_attempt' | 'lead_submit_success' | 'lead_submit_error' | 'phone_click' | 'email_click' | 'messenger_click' | 'project_view' | 'project_calculate_click'
interface EventData {
  page_type?: string
  project_id?: number
  cta_placement?: string
  placement?: 'inline' | 'popup'
  form_intent?: LeadIntent
  error_stage?: 'validation' | 'server' | 'network'
}

export function track(name: EventName, data: EventData = {}): void {
  if (typeof window === 'undefined')
    return
  window.dispatchEvent(new CustomEvent('mebel:analytics', {
    detail: { name, ...data },
  }))

  const id = Number(import.meta.env.PUBLIC_METRIKA_ID || 0)
  const ym = (window as Window & { ym?: (...args: unknown[]) => void }).ym

  if (import.meta.env.PROD && import.meta.env.PUBLIC_ANALYTICS_ENABLED === 'true' && id && ym) {
    ym(id, 'reachGoal', name, data)
  }
}
