<script setup lang="ts">
import type { Project, ProjectPage } from '../../lib/api';
import ProjectGrid from '../ProjectGrid.vue';
import Pagination from '../Pagination.vue';
defineProps<{ projects: Project[]; pager: ProjectPage | null; path: string }>();
</script>
<template>
  <section class="wrap pt-16 pb-14">
    <p class="eyebrow text-accent mb-5">Портфолио</p>
    <h1 class="display section-title">Наши работы</h1>
    <p class="text-sm leading-7 mt-6 max-w-xl">
      Кухни и шкафы по индивидуальным размерам. В карточках указаны материалы, габариты и стоимость
      тестовой комплектации.
    </p>
  </section>
  <ProjectGrid :projects="projects" title="Кухни и шкафы" /><Pagination
    v-if="pager"
    :path="path"
    :current="pager.current_page"
    :last="pager.last_page"
  />
</template>
