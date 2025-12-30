<template>
  <Handle
    :id="handleId"
    type="source"
    :position="Position.Right"
    :class="[
      'group/handle z-[1] !h-4 !w-4 !rounded-none !border-none !bg-transparent !outline-none',
      'after:absolute after:right-1.5 after:top-1 after:h-2 after:w-0.5 after:bg-workflow-link-line-handle',
      'transition-all hover:scale-125',
      data._runningStatus === NodeRunningStatus.Succeeded && 'after:bg-workflow-link-line-success-handle',
      data._runningStatus === NodeRunningStatus.Failed && 'after:bg-workflow-link-line-error-handle',
      showExceptionStatus && data._runningStatus === NodeRunningStatus.Exception && 'after:bg-workflow-link-line-failure-handle',
      !connected && 'after:opacity-0',
      handleClassName,
    ]"
    :is-connectable="isConnectable"
    @click="handleHandleClick"
  >
    <!-- 提示框 -->
    <div class="absolute -top-1 left-1/2 hidden -translate-x-1/2 -translate-y-full rounded-lg border-[0.5px] border-components-panel-border bg-components-tooltip-bg p-1.5 shadow-lg group-hover/handle:block">
      <div class="system-xs-regular text-text-tertiary">
        <div class="whitespace-nowrap">
          <span class="system-xs-medium text-text-secondary">点击</span>
          添加下一个节点
        </div>
        <div>
          <span class="system-xs-medium text-text-secondary">拖拽</span>
          连接到现有节点
        </div>
      </div>
    </div>

    <BlockSelector
      v-if="isConnectable && !getNodesReadOnly()"
      :open="open"
      :as-child="true"
      :trigger-class-name="(isOpen: boolean) => `
        hidden absolute -top-0.5 -left-1 pointer-events-none
        ${nodeSelectorClassName}
        group-hover:!flex
        ${data.selected && '!flex'}
        ${isOpen && '!flex'}
      `"
      :available-blocks-types="availableNextBlocks"
      @open-change="handleOpenChange"
      @select="handleSelect"
      :is-parent-hovered="isParentHovered"
      :is-selected="props.isSelected"
    />
  </Handle>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import {
  BlockEnum,
  NodeRunningStatus,
} from '../../../../types'
import type { Node } from '../../../../types'
import BlockSelector from '@/components/workflow/block-selector/BlockSelector.vue'
import {
  useAvailableBlocks,
  useIsChatMode,
  useNodesInteractions,
  useNodesReadOnly,
} from '@/composables'
import { useWorkflowStore } from '@/stores/workflow'

interface Props {
  id: Node['id']
  data: Node['data']
  handleId: string
  handleClassName?: string
  nodeSelectorClassName?: string
  showExceptionStatus?: boolean
  isParentHovered?: boolean
  isSelected?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showExceptionStatus: false,
})

const workflowStore = useWorkflowStore()
const open = ref(true)
const { handleNodeAdd } = useNodesInteractions()
const { getNodesReadOnly } = useNodesReadOnly()
const { availableNextBlocks } = useAvailableBlocks(props.data.type, props.data.isInIteration || props.data.isInLoop)
const isConnectable = ref(true)
const isChatMode = useIsChatMode()

const connected = computed(() => props.data._connectedSourceHandleIds?.includes(props.handleId))

const handleOpenChange = (v: boolean) => {
  open.value = v
}

const handleHandleClick = (e: MouseEvent) => {
  e.stopPropagation()
  open.value = !open.value
}

const handleSelect = (type: BlockEnum, toolDefaultValue?: any) => {
  handleNodeAdd(
    {
      nodeType: type,
      toolDefaultValue,
    },
    {
      prevNodeId: props.id,
      prevNodeSourceHandle: props.handleId,
    },
  )
}

// 自动打开 Start 节点的选择器
watch(
  () => [workflowStore.notInitialWorkflow, props.data.type, isChatMode.value],
  () => {
    if (workflowStore.notInitialWorkflow && props.data.type === BlockEnum.Start && !isChatMode.value)
      open.value = true
  },
  { immediate: true }
)
</script>
