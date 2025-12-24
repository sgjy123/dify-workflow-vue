<template>
  <div v-if="selectedNode" class="node-panel">
    <div class="panel-header">
      <h3>{{ selectedNode.data.title }}</h3>
      <button @click="handleClose">×</button>
    </div>

    <div class="panel-content">
      <!-- 根据节点类型显示不同的配置面板 -->
      <component
        :is="getPanelComponent(selectedNode.data.type)"
        :id="selectedNode.id"
        :data="selectedNode.data"
        @update="handleNodeUpdate"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useWorkflowStore } from '@/stores/workflow'
import { BlockEnum } from '@/types/workflow'

// 导入配置面板组件
import IfElsePanel from './nodes/if-else/Panel.vue'

// ... 其他面板

const store = useWorkflowStore()
const selectedNode = computed(() => store.selectedNode)

const panelComponentMap = {
  [BlockEnum.IfElse]: IfElsePanel,
  // ... 其他面板映射
}

const getPanelComponent = (nodeType: BlockEnum) => {
  return panelComponentMap[nodeType]
}

const handleNodeUpdate = (updatedData: any) => {
  if (selectedNode.value) {
    store.updateNode(selectedNode.value.id, updatedData)
  }
}

const handleClose = () => {
  store.setSelectedNode(null)
}
</script>