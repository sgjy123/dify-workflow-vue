<!-- 辅助组件：VariableNodeLabel.vue -->
<template>
  <div v-if="nodeTitle" class="flex items-center space-x-0.5">
    <div class="system-xs-medium truncate text-text-tertiary" :title="nodeTitle">
      {{ nodeTitle }}
    </div>
    <div class="system-xs-regular text-divider-deep">/</div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  nodeType?: string
  nodeTitle?: string
}

defineProps<Props>()
</script>