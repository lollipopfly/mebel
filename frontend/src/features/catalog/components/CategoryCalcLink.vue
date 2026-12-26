<template>
  <Button
    type="button"
    styling="primary"
    size="md"
    aria-haspopup="dialog"
    :data-cta-placement="CtaPlacement.CategoryDetails"
    @click="show({ ctaPlacement: CtaPlacement.CategoryDetails })"
  >
    {{ props.label }}
  </Button>
</template>

<script setup lang="ts">
import Button from '../../../shared/components/Button.vue'
import { CtaPlacement } from '../../../shared/lib/ctaPlacement'
import { useLeadPopup } from '../../../shared/lib/useLeadPopup'

interface Props {
  label: string
}

const props = defineProps<Props>()
const { show } = useLeadPopup()
</script>
