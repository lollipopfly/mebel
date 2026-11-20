<script setup lang="ts">
import { computed } from 'vue';
import type { Page, Project, ProjectPage, FurnitureModel, Site } from '../../lib/api';
import CategoryHero from './CategoryHero.vue';
import SiblingGrid from './SiblingGrid.vue';
import CategoryMaterials from './CategoryMaterials.vue';
import OrderSteps from './OrderSteps.vue';
import ProjectGrid from '../ProjectGrid.vue';
import Pagination from '../Pagination.vue';
import ModelGrid from '../ModelGrid.vue';
import FaqSection from '../FaqSection.vue';
const props = defineProps<{
  page: Page;
  path: string;
  cover: string;
  siblings: Page[];
  projects: Project[];
  pager: ProjectPage | null;
  models: FurnitureModel[];
  faqs: Site['faqs'];
  delivery: string;
}>();
const selectedFaqs = computed(() => [
  ...(props.page.blocks?.question && props.page.blocks?.answer
    ? [{ question: props.page.blocks.question, answer: props.page.blocks.answer }]
    : []),
  ...props.faqs.filter((f) => f.page_path === '/').slice(0, 3),
]);
</script>
<template>
  <CategoryHero :page="page" :cover="cover" /><SiblingGrid :siblings="siblings" /><ProjectGrid
    :projects="projects"
    :title="page.template === 'direction' ? 'Примеры и комплектации' : 'Подходящие проекты'"
  /><Pagination
    v-if="pager"
    :path="path"
    :current="pager.current_page"
    :last="pager.last_page"
  /><ModelGrid :models="models" /><CategoryMaterials :page="page" :path="path" /><OrderSteps
    :delivery="delivery"
  /><FaqSection :faqs="selectedFaqs" />
</template>
