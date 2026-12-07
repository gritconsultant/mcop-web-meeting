<template>
  <dl class="flex flex-wrap gap-x-8 gap-y-1 text-sm">
    <div v-for="item in items" :key="item.label" class="flex min-w-0 gap-2">
      <dt class="shrink-0 text-neutral-500">{{ item.label }} :</dt>
      <dd class="min-w-0 break-words font-bold">{{ item.value }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
defineProps<{
  items: { label: string; value: string }[];
}>();
</script>
