<template>
  <Button
    type="button"
    styling="primary"
    size="md"
    aria-haspopup="dialog"
    :data-analytics="props.analyticsId"
    @click="openPopup"
  >
    {{ props.label }}
  </Button>
</template>

<script setup lang="ts">
import type { CtaPlacement } from '../../../shared/lib/ctaPlacement'
import type { LeadIntent } from '../../../shared/lib/leadIntent'
import Button from '../../../shared/components/Button.vue'
import { useLeadPopup } from '../../../shared/lib/useLeadPopup'

interface Props {
  label: string
  title: string
  description: string
  intent: LeadIntent
  ctaPlacement?: CtaPlacement
  showFiles?: boolean
  analyticsId?: string
}

const props = withDefaults(defineProps<Props>(), {
  showFiles: true,
  analyticsId: 'hero_lead_click',
})
const { show } = useLeadPopup()

function openPopup() {
  show({
    title: props.title,
    description: props.description,
    intent: props.intent,
    ctaPlacement: props.ctaPlacement,
    showFiles: props.showFiles,
  })
}
</script>
