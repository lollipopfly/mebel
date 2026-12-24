<template>
  <Button
    type="button"
    styling="contrast"
    size="md"
    :show-dot="false"
    :aria-label="`Рассчитать похожий проект «${props.projectTitle}»`"
    class-name="relative z-20"
    aria-haspopup="dialog"
    data-analytics="project_calculate_click"
    :data-project-analytics-id="props.projectId"
    :data-cta-placement="props.ctaPlacement"
    @click="openPopup"
  >
    Рассчитать
  </Button>
</template>

<script setup lang="ts">
import type { CtaPlacement } from '../lib/ctaPlacement'
import { useLeadPopup } from '../lib/useLeadPopup'
import Button from './Button.vue'

interface Props {
  projectId: number
  projectTitle: string
  kind?: string
  ctaPlacement: CtaPlacement
}

const props = defineProps<Props>()
const { show } = useLeadPopup()

function openPopup() {
  show({
    projectId: props.projectId,
    projectTitle: props.projectTitle,
    kind: props.kind,
    ctaPlacement: props.ctaPlacement,
  })
}
</script>
