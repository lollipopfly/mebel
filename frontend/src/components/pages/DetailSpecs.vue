<script setup lang="ts">
import type { Project, FurnitureModel } from '../../lib/api';
defineProps<{ item: Project | FurnitureModel; type: 'project' | 'model' }>();
</script>
<template>
  <section class="section bg-[#e8e3d9]">
    <div class="wrap grid lg:grid-cols-2 gap-12">
      <div>
        <p class="eyebrow text-accent mb-4">
          {{ type === 'project' ? 'О проекте' : 'Комплектация' }}
        </p>
        <h2 class="display section-title">
          {{ type === 'project' ? 'Каждая деталь на месте' : 'Под ваше помещение' }}
        </h2>
        <p class="text-sm leading-7 mt-7">
          {{
            type === 'project'
              ? 'story' in item
                ? item.story
                : ''
              : 'Размеры, материалы и наполнение уточняем на вашем плане и при замере. Итоговый состав фиксируем в расчёте.'
          }}
        </p>
      </div>
      <dl class="border-t border-ink/20">
        <div
          v-for="([key, value], i) in Object.entries(item.specs || {})"
          :key="i"
          class="border-b border-ink/20 py-5 flex justify-between gap-5"
        >
          <dt class="text-xs text-muted">{{ key }}</dt>
          <dd class="text-sm font-semibold text-right">{{ String(value) }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>
