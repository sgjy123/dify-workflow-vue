<template>
  <Handle
    :id="handleId"
    type="source"
    :position="Position.Right"
    :class="handleClasses"
    :is-connectable="isConnectable"
    @click="handleHandleClick"
  >
    <!-- 悬停提示 -->
    <div class="absolute -top-1 left-1/2 hidden -translate-x-1/2 -translate-y-full rounded-lg border-[0.5px] border-gray-200 bg-white p-1.5 shadow-lg group-hover/handle:block">
      <div class="text-xs text-gray-600">
        <div class="whitespace-nowrap">
          <span class="font-medium text-gray-900">点击</span> 添加节点
        </div>
        <div>
          <span class="font-medium text-gray-900">拖拽</span> 添加并行分支
        </div>
      </div>
    </div>
  </Handle>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import { NodeRunningStatus } from '@/components/workflow/types'
import type { Node } from '@vue-flow/core'

interface Props {
  id: string
  data: any
  handleId: string
  handleClassName?: string
  nodeSelectorClassName?: string
  showExceptionStatus?: boolean
}

const props = defineProps<Props>()

// 简化：始终可连接
const isConnectable = computed(() => true)

// 简化：检查是否已连接
const connected = computed(() => {
  return props.data._connectedSourceHandleIds?.includes(props.handleId) || false
})

// Handle 样式类
const handleClasses = computed(() => {
  const classes = [
    'group/handle z-[1] !h-4 !w-4 !rounded-none !border-none !bg-transparent !outline-none',
    'after:absolute after:right-1.5 after:top-1 after:h-2 after:w-0.5 after:bg-blue-500',
    'transition-all hover:scale-125',
  ]

  // 运行状态样式
  if (props.data._runningStatus === NodeRunningStatus.Succeeded) {
    classes.push('after:bg-green-500')
  } else if (props.data._runningStatus === NodeRunningStatus.Failed) {
    classes.push('after:bg-red-500')
  } else if (props.showExceptionStatus && props.data._runningStatus === NodeRunningStatus.Exception) {
    classes.push('after:bg-orange-500')
  }

  // 未连接时隐藏
  if (!connected.value) {
    classes.push('after:opacity-0')
  }

  // 自定义类名
  if (props.handleClassName) {
    classes.push(props.handleClassName)
  }

  return classes
})

// 点击处理
const handleHandleClick = (e: MouseEvent) => {
  e.stopPropagation()
  // 这里可以触发添加节点的逻辑
  // 由于删除了 BlockSelector，可以通过事件向父组件传递
  console.log('Handle clicked:', props.handleId)
}
</script>

<style scoped>
/* 如果需要额外的样式可以在这里添加 */
</style>