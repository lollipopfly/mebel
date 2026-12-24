import type { CtaPlacement } from './ctaPlacement'
import type { LeadIntent } from './leadIntent'
import { computed, ref } from 'vue'

export interface LeadPopupContext {
  projectId?: number
  projectTitle?: string
  kind?: string
  title?: string
  description?: string
  intent?: LeadIntent
  showFiles?: boolean
  ctaPlacement?: CtaPlacement
}

interface LeadPopupState {
  open: boolean
  context: LeadPopupContext
}

const state = ref<LeadPopupState>({
  open: false,
  context: {},
})

export function useLeadPopup() {
  const isOpen = computed({
    get: () => state.value.open,
    set: (value: boolean) => {
      state.value = {
        ...state.value,
        open: value,
      }
    },
  })

  return {
    isOpen,
    context: computed(() => state.value.context),
    show: (context: LeadPopupContext = {}) => {
      state.value = {
        open: true,
        context: { ...context },
      }
    },
    hide: () => {
      state.value = {
        ...state.value,
        open: false,
      }
    },
  }
}
