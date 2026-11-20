<script setup lang="ts">
defineProps<{ items: { name: string; path: string }[] }>();
</script>
<template>
  <div class="wrap pt-5">
    <nav aria-label="Хлебные крошки" class="flex flex-wrap gap-2 text-[11px] text-muted">
      <span v-for="(item, i) in items" :key="`${item.path}-${i}`"
        ><a :href="item.path" class="hover:text-accent">{{ item.name }}</a
        ><span v-if="i < items.length - 1" class="ml-2" aria-hidden="true">/</span></span
      >
    </nav>
  </div>
</template>
