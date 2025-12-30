// composables/useNodesReadOnly.ts

import { computed } from 'vue'
import { useWorkflowStore } from '@/stores/workflow'

// 需要定义 WorkflowRunningStatus 枚举
export enum WorkflowRunningStatus {
  Running = 'running',
  Succeeded = 'succeeded',
  Failed = 'failed',
  Stopped = 'stopped',
}

export const useNodesReadOnly = () => {
  const workflowStore = useWorkflowStore()

  // 这里需要根据你的实际 store 结构调整
  // 假设 workflowStore 中有这些状态
  const nodesReadOnly = computed(() => {
    // 需要在 workflowStore 中添加这些状态
    // 这里暂时返回 false，需要根据实际情况实现
    return false
    // return workflowStore.workflowRunningData?.result.status === WorkflowRunningStatus.Running
    //   || !!workflowStore.historyWorkflowData
    //   || workflowStore.isRestoring
  })

  const getNodesReadOnly = () => {
    return nodesReadOnly.value
  }

  return {
    nodesReadOnly,
    getNodesReadOnly,
  }
}