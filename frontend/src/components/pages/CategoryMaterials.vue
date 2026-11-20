<script setup lang="ts">
import type { Page } from '../../lib/api';
defineProps<{ page: Page; path: string }>();
</script>
<template>
  <section class="section">
    <div class="wrap grid lg:grid-cols-2 gap-16">
      <div>
        <p class="eyebrow text-accent mb-4">Материалы и наполнение</p>
        <h2 class="display section-title">
          {{ page.blocks?.title || 'Решение для вашего помещения' }}
        </h2>
      </div>
      <div class="text-sm leading-8">
        <p>{{ page.blocks?.body || page.intro }}</p>
        <p class="mt-5">
          {{
            path.startsWith('/kuhni')
              ? 'Сравним материалы фасадов, столешницу, фурнитуру и внутреннее наполнение. Каждую позицию покажем в расчёте.'
              : 'Сравним материалы корпуса и фасадов, тип дверей и наполнение. Каждую позицию покажем в расчёте.'
          }}
        </p>
        <h3 class="font-display text-3xl font-bold mt-9">Как складывается цена</h3>
        <p class="mt-3">
          На стоимость влияют размеры, материалы, механизмы и состав работ. Цены в карточках
          относятся к показанным тестовым комплектациям на указанную дату; ваш проект рассчитаем
          отдельно.
        </p>
      </div>
    </div>
  </section>
</template>
