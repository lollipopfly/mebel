<template>
  <Button
    type="button"
    styling="primary"
    size="md"
    class-name="w-56 max-lg:hidden"
    aria-haspopup="dialog"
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
