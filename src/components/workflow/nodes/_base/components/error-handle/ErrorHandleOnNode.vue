<template>
  <div v-if="error_strategy" class="relative px-3 pb-2 pt-1">
    <div
      :class="[
        'relative flex h-6 items-center justify-between rounded-md bg-workflow-block-parma-bg px-[5px]',
        data._runningStatus === NodeRunningStatus.Exception && 'border-[0.5px] border-components-badge-status-light-warning-halo bg-state-warning-hover',
      ]"
    >
      <div class="system-xs-medium-uppercase text-text-tertiary">
        失败时
      </div>
      <div
        :class="[
          'system-xs-medium text-text-secondary',
          data._runningStatus === NodeRunningStatus.Exception && 'text-text-warning',
        ]"
      >
        <template v-if="error_strategy === ErrorHandleTypeEnum.defaultValue">
          输出默认值
        </template>
        <template v-if="error_strategy === ErrorHandleTypeEnum.failBranch">
          失败分支
        </template>
      </div>

      <!-- 失败分支的连接点 -->
      <NodeSourceHandle
        v-if="error_strategy === ErrorHandleTypeEnum.failBranch"
        :id="id"
        :data="data"
        :handle-id="ErrorHandleTypeEnum.failBranch"
        handle-class-name="!top-1/2 !-right-[21px] !-translate-y-1/2 after:!bg-workflow-link-line-failure-button-bg"
        node-selector-class-name="!bg-workflow-link-line-failure-button-bg"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch, onMounted } from 'vue'
import { useUpdateNodeInternals } from '@vue-flow/core'
import { NodeSourceHandle } from '../node-handle'
import { ErrorHandleTypeEnum } from './types'
import type { Node } from '@/app/components/workflow/types'
import { NodeRunningStatus } from '@/app/components/workflow/types'

interface Props {
  id: Node['id']
  data: Node['data']
}

const props = defineProps<Props>()

const { error_strategy } = props.data
const updateNodeInternals = useUpdateNodeInternals()

watch(
  () => props.data.error_strategy,
  (newStrategy) => {
    if (newStrategy === ErrorHandleTypeEnum.failBranch) {
      updateNodeInternals(props.id)
    }
  }
)

onMounted(() => {
  if (error_strategy === ErrorHandleTypeEnum.failBranch) {
    updateNodeInternals(props.id)
  }
})
</script>