<template>
  <div :class="['divider', className]"></div>
</template>

<script setup lang="ts">
interface Props {
  className?: string
}

defineProps<Props>()
</script>

<style scoped>
.divider {
  height: 1px;
  background-color: #e5e7eb;
  margin: 8px 0;
}
</style>