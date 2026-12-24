<template>
  <Button
    type="button"
    styling="primary"
    size="md"
    class-name="w-56 max-xl:hidden"
    aria-haspopup="dialog"
    :data-cta-placement="CtaPlacement.Header"
    @click="show({ ctaPlacement: CtaPlacement.Header })"
  >
    Рассчитать стоимость
  </Button>
  <Button
    type="button"
    styling="primary"
    size="md"
    class-name="hidden lg:inline-flex xl:hidden"
    aria-haspopup="dialog"
    :data-cta-placement="CtaPlacement.Header"
    @click="show({ ctaPlacement: CtaPlacement.Header })"
  >
    Рассчитать
  </Button>
</template>

<script setup lang="ts">
import Button from '../../../shared/components/Button.vue'
import { CtaPlacement } from '../../../shared/lib/ctaPlacement'
import { useLeadPopup } from '../../../shared/lib/useLeadPopup'

const { show } = useLeadPopup()
</script>
