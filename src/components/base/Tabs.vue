<!-- components/base/Tabs.vue -->
<template>
  <div class="tabs-container">
    <div
      v-for="tab in tabs"
      :key="tab.key"
      class="tab-item"
      :class="{ 'is-active': activeTab === tab.key }"
      @click="$emit('update:activeTab', tab.key)"
    >
      {{ tab.name }}
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  tabs: { key: string; name: string }[]
  activeTab: string
}>()

defineEmits<{
  (e: 'update:activeTab', value: string): void
}>()
</script>

<style scoped>
.tabs-container {
  display: flex;
  padding: 4px;
  border-bottom: 0.5px solid #e5e7eb;
}
.tab-item {
  padding: 8px 12px;
  font-size: 14px;
  color: #6b7280;
  cursor: pointer;
  border-radius: 6px 6px 0 0;
  transition: all 0.2s;
}
.tab-item:hover {
  color: #374151;
}
.tab-item.is-active {
  color: #1f2937;
  font-weight: 500;
  background-color: #f3f4f6;
}
</style>