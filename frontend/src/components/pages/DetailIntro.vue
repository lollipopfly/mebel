<script setup lang="ts">
import type { Project, FurnitureModel } from '../../lib/api';
const props = defineProps<{ item: Project | FurnitureModel; type: 'project' | 'model' }>();
const isProject = (item: Project | FurnitureModel): item is Project => props.type === 'project';
</script>
<template>
  <div>
    <p class="eyebrow text-accent mb-5">
      {{ type === 'project' ? 'Проект' : 'Модель' }} /
      {{ item.kind === 'kitchen' ? 'Кухня' : 'Шкаф' }}
    </p>
    <h1 class="display text-[clamp(4rem,7vw,7rem)]">{{ item.title }}</h1>
    <p class="text-sm leading-7 mt-6">{{ item.summary }}</p>
    <p class="font-display text-4xl font-bold mt-9">
      {{ item.price ? `${item.price.toLocaleString('ru-RU')} ₽` : 'По расчёту' }}
    </p>
    <p class="text-xs text-muted mt-2">
      {{
        isProject(item)
          ? item.price
            ? `Стоимость комплектации на ${item.price_date?.slice(0, 10)}.`
            : 'Стоимость зависит от размеров и комплектации.'
          : ''
      }}
      {{ item.price_includes }}
    </p>
    <a
      href="#raschet"
      class="pill mt-8"
      :data-analytics="type === 'project' ? 'project_calculate_click' : undefined"
      :data-project-id="type === 'project' ? item.id : undefined"
      >{{ type === 'project' ? 'Рассчитать похожий проект' : 'Рассчитать эту конфигурацию' }}</a
    >
  </div>
</template>
