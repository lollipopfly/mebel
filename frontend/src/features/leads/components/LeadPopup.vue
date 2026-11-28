<template>
  <div class="contents">
    <Button
      type="button"
      styling="primary"
      size="md"
      class-name="hidden min-[810px]:inline-flex"
      @click="open = true"
    >
      Рассчитать стоимость
    </Button>

    <ModalDialog
      v-model:open="open"
      labelled-by="lead-popup-title"
      close-label="Закрыть форму расчёта"
    >
      <LeadForm
        :source-path="props.sourcePath"
        :honeypot="props.honeypot"
        intent="header_calc"
        heading="Получите расчёт стоимости и тестовый 3D-проект"
        heading-id="lead-popup-title"
        description="Уточним размеры и комплектацию. В рабочее время подготовим тестовый 3D-проект за 1–2 часа после получения нужных данных."
        submit-label="Получить расчёт"
        success-title="Расчёт принят в работу"
        success-message="Свяжемся в рабочее время, уточним детали и подготовим тестовый 3D-проект."
        show-name
        show-email
        :show-kind="false"
        :show-message="false"
      />
    </ModalDialog>
  </div>
</template>

<script setup lang="ts">
import type { HoneypotPayload } from '../../../shared/api/content'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Button from '../../../shared/components/Button.vue'
import ModalDialog from '../../../shared/components/ModalDialog.vue'
import LeadForm from './LeadForm.vue'

const props = defineProps<{ sourcePath: string, honeypot: HoneypotPayload }>()
const open = ref(false)
const openEvent = 'mebel:open-lead-popup'

function openFromPage() {
  open.value = true
}

onMounted(() => window.addEventListener(openEvent, openFromPage))
onBeforeUnmount(() => window.removeEventListener(openEvent, openFromPage))
</script>
