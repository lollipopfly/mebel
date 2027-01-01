<template>
  <Button
    type="button"
    :styling="props.styling"
    size="md"
    :multiline="props.multiline"
    class-name="max-w-full"
    aria-haspopup="dialog"
    data-analytics="project_calculate_click"
    :data-project-id="props.projectId"
    :data-cta-placement="CtaPlacement.ProjectDetailPrice"
    @click="openPopup"
  >
    Узнать цену по вашим размерам
  </Button>
</template>

<script setup lang="ts">
import Button from '../../../shared/components/Button.vue'
import { CtaPlacement } from '../../../shared/lib/ctaPlacement'
import { useLeadPopup } from '../../../shared/lib/useLeadPopup'

interface Props {
  projectId: number
  projectTitle: string
  kind?: string
  styling?: 'primary' | 'dark' | 'contrast'
  multiline?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  kind: undefined,
  styling: 'primary',
})

const { show } = useLeadPopup()

function openPopup() {
  show({
    projectId: props.projectId,
    projectTitle: props.projectTitle,
    kind: props.kind,
    ctaPlacement: CtaPlacement.ProjectDetailPrice,
  })
}
</script>
