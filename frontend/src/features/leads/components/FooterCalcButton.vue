<template>
  <Button
    type="button"
    styling="contrast"
    size="md"
    aria-haspopup="dialog"
    :show-dot="false"
    @click="show()"
  >
    Рассчитать стоимость
  </Button>
</template>

<script setup lang="ts">
import Button from '../../../shared/components/Button.vue'
import { useLeadPopup } from '../../../shared/lib/useLeadPopup'

const { show } = useLeadPopup()
</script>
