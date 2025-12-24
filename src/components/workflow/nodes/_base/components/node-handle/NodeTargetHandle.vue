<template>
  <Handle
    :id="handleId"
    type="target"
    :position="Position.Left"
    :class="handleClasses"
    :is-connectable="isConnectable"
  >
    <!-- 可选: 悬停提示 -->
    <div class="absolute -top-1 right-1/2 hidden translate-x-1/2 -translate-y-full rounded-lg border-[0.5px] border-gray-200 bg-white p-1.5 shadow-lg group-hover/handle:block">
      <div class="text-xs text-gray-600">
        <div class="whitespace-nowrap">输入连接点</div>
      </div>
    </div>
  </Handle>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import { NodeRunningStatus } from '@/components/workflow/types'

interface Props {
  id: string
  data: any
  handleId?: string  // 可选,默认为 'target'
  handleClassName?: string
}

const props = withDefaults(defineProps<Props>(), {
  handleId: 'target'
})

// 始终可连接
const isConnectable = computed(() => true)

// 检查是否已连接
const connected = computed(() => {
  return props.data._connectedTargetHandleIds?.includes(props.handleId) || false
})

// Handle 样式类
const handleClasses = computed(() => {
  const classes = [
    'group/handle z-[1] !h-4 !w-4 !rounded-none !border-none !bg-transparent !outline-none',
    'before:absolute before:left-1.5 before:top-1 before:h-2 before:w-0.5 before:bg-blue-500',
    'transition-all hover:scale-125',
  ]

  // 运行状态样式
  if (props.data._runningStatus === NodeRunningStatus.Succeeded) {
    classes.push('before:bg-green-500')
  } else if (props.data._runningStatus === NodeRunningStatus.Failed) {
    classes.push('before:bg-red-500')
  } else if (props.data._runningStatus === NodeRunningStatus.Exception) {
    classes.push('before:bg-orange-500')
  }

  // 未连接时隐藏
  if (!connected.value) {
    classes.push('before:opacity-0')
  }

  // 自定义类名
  if (props.handleClassName) {
    classes.push(props.handleClassName)
  }

  return classes
})
</script>

<style scoped>
/* 可以添加额外样式 */
</style>