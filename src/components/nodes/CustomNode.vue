<template>
  <div class="custom-node" :class="{ 'selected': selected }">
    <!-- 输入连接点 -->
    <Handle
      type="target"
      :position="Position.Left"
      class="node-handle node-handle-input"
    />

    <!-- 节点内容 -->
    <div class="node-header">
      <div class="node-icon">
        {{ getNodeIcon(data.type) }}
      </div>
      <div class="node-title">{{ data.title }}</div>
    </div>

    <div class="node-body">
      <div class="node-desc">{{ data.desc }}</div>
      <div class="node-type">{{ data.type }}</div>
    </div>

    <!-- 输出连接点 -->
    <Handle
      type="source"
      :position="Position.Right"
      class="node-handle node-handle-output"
    />
  </div>
</template>

<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core'
import { BlockEnum } from '@/types/workflow'

interface Props {
  id: string
  data: {
    title: string
    desc: string
    type: BlockEnum
  }
  selected?: boolean
}

defineProps<Props>()

const getNodeIcon = (type: BlockEnum) => {
  const iconMap: Record<string, string> = {
    [BlockEnum.Start]: '▶',
    [BlockEnum.End]: '■',
    [BlockEnum.LLM]: '🤖',
    [BlockEnum.Code]: '💻',
    [BlockEnum.Tool]: '🔧',
    [BlockEnum.KnowledgeRetrieval]: '📚',
    [BlockEnum.QuestionClassifier]: '🔀',
    [BlockEnum.IfElse]: '❓',
    [BlockEnum.HttpRequest]: '🌐',
  }
  return iconMap[type] || '📦'
}
</script>

<style scoped>
.custom-node {
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  width: 240px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.2s;
}

.custom-node:hover {
  border-color: #93c5fd;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.custom-node.selected {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.node-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid #f3f4f6;
}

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

.node-title {
  font-weight: 600;
  font-size: 14px;
  color: #111827;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.node-body {
  padding: 12px;
}

.node-desc {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
  line-height: 1.4;
}

.node-type {
  font-size: 11px;
  color: #9ca3af;
  font-family: monospace;
  padding: 2px 6px;
  background: #f9fafb;
  border-radius: 4px;
  display: inline-block;
}

.node-handle {
  width: 12px;
  height: 12px;
  background: white;
  border: 2px solid #3b82f6;
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.2s, transform 0.2s;
}

.custom-node:hover .node-handle {
  opacity: 1;
}

.node-handle:hover {
  background: #3b82f6;
  transform: scale(1.2);
}

.node-handle-input {
  left: -6px;
}

.node-handle-output {
  right: -6px;
}
</style>