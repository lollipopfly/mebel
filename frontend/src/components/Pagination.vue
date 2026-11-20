<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ path: string; current: number; last: number }>();
const visible = computed(() =>
  [
    ...new Set([
      1,
      props.last,
      props.current - 2,
      props.current - 1,
      props.current,
      props.current + 1,
      props.current + 2,
    ]),
  ]
    .filter((page) => page >= 1 && page <= props.last)
    .sort((a, b) => a - b),
);
const href = (page: number) => (page === 1 ? props.path : `${props.path}?page=${page}`);
</script>
<template>
  <nav
    v-if="last > 1"
    aria-label="Страницы каталога"
    class="wrap py-10 flex flex-wrap gap-2 justify-center"
  >
    <template v-for="(page, index) in visible" :key="page"
      ><span
        v-if="index > 0 && page > visible[index - 1] + 1"
        aria-hidden="true"
        class="size-11 grid place-items-center"
        >…</span
      ><a
        :href="href(page)"
        :aria-current="page === current ? 'page' : undefined"
        class="size-11 rounded-full border border-ink/20 grid place-items-center text-sm font-bold"
        :class="page === current && 'bg-ink text-paper'"
        >{{ page }}</a
      ></template
    >
  </nav>
</template>
