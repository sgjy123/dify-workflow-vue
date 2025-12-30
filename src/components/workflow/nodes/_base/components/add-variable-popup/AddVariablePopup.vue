<template>
  <div class="add-variable-popup">
    <div class="popup-header">
      <h3>选择变量</h3>
      <input
        v-model="searchText"
        type="text"
        placeholder="搜索变量..."
        class="search-input"
      />
    </div>
    <div class="popup-body">
      <div
        v-for="node in filteredVars"
        :key="node.id"
        class="node-group"
      >
        <div class="node-title">
          <BlockIcon :type="node.type" size="sm" class="mr-2" />
          <span>{{ node.title }}</span>
        </div>
        <div class="vars-list">
          <div
            v-for="varItem in node.vars"
            :key="varItem.variable"
            class="var-item"
            @click="handleSelect(varItem)"
          >
            <div class="var-info">
              <span class="var-name">{{ varItem.label || varItem.variable }}</span>
              <span class="var-type">{{ getVarTypeLabel(varItem.type) }}</span>
            </div>
            <div class="var-path">{{ varItem.variable }}</div>
          </div>
        </div>
      </div>
      <div v-if="filteredVars.length === 0" class="empty-state">
        {{ searchText ? '没有找到匹配的变量' : '暂无可用变量' }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ValueSelector, Var } from '@/types/workflow'
import BlockIcon from './BlockIcon.vue'

interface Props {
  availableVars: Array<{
    id: string
    title: string
    type: string
    vars: Var[]
  }>
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'select': [value: ValueSelector, varDetail: Var]
}>()

const searchText = ref('')

const filteredVars = computed(() => {
  if (!searchText.value.trim()) {
    return props.availableVars
  }

  const search = searchText.value.toLowerCase()
  return props.availableVars
    .map(node => ({
      ...node,
      vars: node.vars.filter(v =>
        (v.label || v.variable).toLowerCase().includes(search) ||
        v.variable.toLowerCase().includes(search)
      ),
    }))
    .filter(node => node.vars.length > 0)
})

const handleSelect = (varItem: Var) => {
  const valueSelector: ValueSelector = varItem.value || [varItem.variable]
  emit('select', valueSelector, varItem)
}

const getVarTypeLabel = (type?: string): string => {
  if (!type) return ''

  const typeLabels: Record<string, string> = {
    string: '文本',
    number: '数字',
    boolean: '布尔',
    object: '对象',
    array: '数组',
    file: '文件',
  }
  return typeLabels[type] || type
}
</script>

<style scoped>
.add-variable-popup {
  width: 360px;
  max-height: 480px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.popup-header {
  padding: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.popup-header h3 {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 12px 0;
  color: #111827;
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #3b82f6;
}

.popup-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.node-group {
  margin-bottom: 16px;
}

.node-group:last-child {
  margin-bottom: 0;
}

.node-title {
  display: flex;
  align-items: center;
  padding: 8px 8px 4px;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.vars-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.var-item {
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.var-item:hover {
  background-color: #f3f4f6;
}

.var-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.var-name {
  font-size: 14px;
  color: #111827;
  font-weight: 500;
}

.var-type {
  font-size: 12px;
  color: #6b7280;
  padding: 2px 8px;
  background-color: #f3f4f6;
  border-radius: 4px;
}

.var-path {
  font-size: 12px;
  color: #9ca3af;
  font-family: 'Monaco', 'Consolas', monospace;
}

.empty-state {
  padding: 48px 16px;
  text-align: center;
  color: #9ca3af;
  font-size: 14px;
}
</style>