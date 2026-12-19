import type { LeadIntent } from '../../../shared/lib/leadIntent'
import { LeadIntent as Intent } from '../../../shared/lib/leadIntent'
import { leadPopupTexts } from '../../../shared/lib/leadPopupTexts'

export interface LeadCtaPreset {
  label: string
  title: string
  description: string
  intent: LeadIntent
  showFiles: boolean
}

export const infoCtaActions: Record<string, LeadCtaPreset> = {
  measurement: {
    label: 'Записаться на замер',
    title: 'Записаться на замер',
    description: '',
    intent: Intent.Measurement,
    showFiles: false,
  },
  calculation: {
    label: 'Рассчитать стоимость',
    title: leadPopupTexts.title,
    description: leadPopupTexts.description,
    intent: Intent.Calculation,
    showFiles: true,
  },
}

export function resolveInfoCta(blocks: Record<string, unknown> | null | undefined): LeadCtaPreset | null {
  const cta = blocks?.cta

  if (!cta || typeof cta !== 'object')
    return null
  const action = (cta as Record<string, unknown>).action

  if (typeof action !== 'string')
    return null

  return infoCtaActions[action] || null
}
