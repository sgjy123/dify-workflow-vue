<template>
  <div
    :class="[
      'block-icon flex items-center justify-center',
      sizeClass,
    ]"
  >
    <img
      v-if="toolIcon"
      :src="toolIcon"
      :alt="type"
      class="h-full w-full object-contain"
    />
    <div
      v-else
      :class="[
        'flex items-center justify-center font-semibold',
        iconColorClass,
      ]"
    >
      {{ getBlockLabel(type) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { BlockEnum } from '@/types/workflow'

interface Props {
  type: BlockEnum
  size?: 'sm' | 'md' | 'lg'
  toolIcon?: string
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
})

const sizeClass = computed(() => {
  const sizes = {
    sm: 'h-4 w-4 text-xs',
    md: 'h-6 w-6 text-sm',
    lg: 'h-8 w-8 text-base',
  }
  return sizes[props.size]
})

const iconColorClass = computed(() => {
  // 根据不同节点类型返回不同颜色
  const colors: Partial<Record<BlockEnum, string>> = {
    [BlockEnum.Start]: 'bg-green-100 text-green-600',
    [BlockEnum.End]: 'bg-red-100 text-red-600',
    [BlockEnum.LLM]: 'bg-purple-100 text-purple-600',
    [BlockEnum.Tool]: 'bg-blue-100 text-blue-600',
    [BlockEnum.Code]: 'bg-yellow-100 text-yellow-600',
    [BlockEnum.HttpRequest]: 'bg-orange-100 text-orange-600',
    [BlockEnum.IfElse]: 'bg-indigo-100 text-indigo-600',
    [BlockEnum.Iteration]: 'bg-pink-100 text-pink-600',
    [BlockEnum.Loop]: 'bg-cyan-100 text-cyan-600',
    [BlockEnum.KnowledgeRetrieval]: 'bg-teal-100 text-teal-600',
  }
  return colors[props.type] || 'bg-gray-100 text-gray-600'
})

const getBlockLabel = (type: BlockEnum): string => {
  const labels: Record<BlockEnum, string> = {
    [BlockEnum.Start]: '开始',
    [BlockEnum.End]: '结束',
    [BlockEnum.Answer]: '回答',
    [BlockEnum.LLM]: 'LLM',
    [BlockEnum.KnowledgeRetrieval]: '知识库',
    [BlockEnum.QuestionClassifier]: '问题分类',
    [BlockEnum.IfElse]: '条件',
    [BlockEnum.Code]: '代码',
    [BlockEnum.TemplateTransform]: '模板',
    [BlockEnum.HttpRequest]: 'HTTP',
    [BlockEnum.VariableAssigner]: '变量',
    [BlockEnum.VariableAggregator]: '聚合',
    [BlockEnum.Tool]: '工具',
    [BlockEnum.ParameterExtractor]: '参数',
    [BlockEnum.Iteration]: '迭代',
    [BlockEnum.DocExtractor]: '文档',
    [BlockEnum.ListFilter]: '列表',
    [BlockEnum.IterationStart]: '开始',
    [BlockEnum.Assigner]: '赋值',
    [BlockEnum.Agent]: '代理',
    [BlockEnum.Loop]: '循环',
    [BlockEnum.LoopStart]: '开始',
    [BlockEnum.LoopEnd]: '结束',
    [BlockEnum.DataSource]: '数据源',
    [BlockEnum.DataSourceEmpty]: '空',
    [BlockEnum.KnowledgeBase]: '知识库',
  }
  return labels[type] || '?'
}
</script>

<style scoped>
.block-icon {
  border-radius: 6px;
  overflow: hidden;
}
</style>