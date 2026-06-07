<template>
  <section class="placeholder-view glass-panel">
    <div class="panel-title">
      <span>{{ title }}</span>
      <small>{{ subtitle }}</small>
    </div>
    <div class="placeholder-grid">
      <div v-for="item in items" :key="item.title" class="placeholder-tile">
        <strong>{{ item.title }}</strong>
        <p>{{ item.text }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
  items: Array<{ title: string; text: string }>
}>()
</script>
