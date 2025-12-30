<template>
  <div class="node-icon">{{ getNodeIcon(type) }}</div>
</template>
<script setup lang="ts">
import { getNodeIcon } from '@/utils/getNodeIcon'
import { BlockEnum } from '@/types/workflow'
defineProps<{
  type: BlockEnum
}>()
</script>
<style scoped>
.node-icon {
  font-size: 20px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border-radius: 6px;
}
</style>
