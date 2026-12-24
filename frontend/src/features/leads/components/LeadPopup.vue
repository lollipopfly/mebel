<template>
  <ModalDialog
    v-model:open="isOpen"
    :title="modalTitle"
    :description="modalDescription"
    :description-emphasis="props.descriptionEmphasis && !submitted"
    :tone="submitted ? 'success' : 'default'"
    :title-icon="submitted ? 'success' : undefined"
    close-label="Закрыть форму расчёта"
  >
    <LeadPopupForm
      v-if="!submitted"
      class="mt-4 md:mt-5 lg:mt-[22px]"
      :source-path="props.sourcePath"
      :honeypot="props.honeypot"
      :project-id="context.projectId"
      :kind="context.kind"
      :intent="context.intent || (context.projectId ? LeadIntent.ProjectRequest : LeadIntent.HeaderCalc)"
      :cta-placement="context.ctaPlacement"
      :show-files="context.showFiles !== false"
      @success="onSuccess"
    />

    <div
      v-else-if="attachedFilesCount"
      ref="successPanel"
      role="status"
      aria-live="polite"
      tabindex="-1"
      class="mt-5 border-t border-success/20 pt-5 outline-none"
    >
      <p class="text-sm leading-5 text-muted">
        К заявке прикреплено файлов: {{ attachedFilesCount }}.
      </p>
    </div>
  </ModalDialog>
</template>

<script setup lang="ts">
import type { HoneypotPayload } from '../../../shared/api/content'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import ModalDialog from '../../../shared/components/ModalDialog.vue'
import { LeadIntent } from '../../../shared/lib/leadIntent'
import { useLeadPopup } from '../../../shared/lib/useLeadPopup'
import LeadPopupForm from '../forms/LeadPopupForm.vue'

interface Props {
  sourcePath: string
  honeypot: HoneypotPayload
  title: string
  description: string
  descriptionEmphasis?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  descriptionEmphasis: false,
})
const { isOpen, context, hide } = useLeadPopup()
const submitted = ref(false)
const attachedFilesCount = ref(0)
const successPanel = ref<HTMLElement | null>(null)
const modalTitle = computed(() => submitted.value
  ? 'Заявка на расчёт принята'
  : context.value.title || (context.value.projectId
    ? 'Рассчитаем стоимость похожего проекта'
    : props.title))
const modalDescription = computed(() => submitted.value
  ? 'Перезвоним, уточним параметры и подготовим стоимость. К расчёту бесплатно добавим предварительный 3D-проект.'
  : context.value.description !== undefined
    ? context.value.description
    : props.description)

watch(isOpen, (open) => {
  if (!open)
    return

  submitted.value = false
  attachedFilesCount.value = 0
})

async function onSuccess(payload: { filesCount: number }) {
  submitted.value = true
  attachedFilesCount.value = payload.filesCount
  await nextTick()

  if (successPanel.value)
    successPanel.value.focus()
  else
    document.querySelector<HTMLElement>('[data-modal-dialog]')?.focus()
}

onBeforeUnmount(hide)
</script>
