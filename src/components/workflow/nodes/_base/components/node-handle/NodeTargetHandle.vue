<template>
  <Handle
    :id="handleId"
    type="target"
    :position="Position.Left"
    :class="[
      'z-[1] !h-4 !w-4 !rounded-none !border-none !bg-transparent !outline-none',
      'after:absolute after:left-1.5 after:top-1 after:h-2 after:w-0.5 after:bg-workflow-link-line-handle',
      'transition-all hover:scale-125',
      data._runningStatus === NodeRunningStatus.Succeeded && 'after:bg-workflow-link-line-success-handle',
      data._runningStatus === NodeRunningStatus.Failed && 'after:bg-workflow-link-line-error-handle',
      data._runningStatus === NodeRunningStatus.Exception && 'after:bg-workflow-link-line-failure-handle',
      !connected && 'after:opacity-0',
      data.type === BlockEnum.Start && 'opacity-0',
      handleClassName,
    ]"
    :is-connectable="isConnectable"
    @click="handleHandleClick"
  >
    <BlockSelector
      v-if="!connected && isConnectable && !getNodesReadOnly()"
      :open="open"
      :as-child="true"
      placement="left"
      :trigger-class-name="(isOpen: boolean) => `
        hidden absolute -left-0.5 top-0 pointer-events-none
        group-hover:!flex
        ${data.selected && '!flex'}
        ${isOpen && '!flex'}
      `"
      :available-blocks-types="availablePrevBlocks"
      @open-change="handleOpenChange"
      @select="handleSelect"
      :is-parent-hovered="isParentHovered"
      :is-selected="props.isSelected"
    />
  </Handle>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import {
  BlockEnum,
  NodeRunningStatus,
} from '../../../../types'
import type { Node } from '../../../../types'
import BlockSelector from '@/components/workflow/block-selector/BlockSelector.vue'
import { useWorkflowStore } from '@/stores/workflow'
import {
  useAvailableBlocks,
  useNodesInteractions,
  useNodesReadOnly,
} from '@/composables'

interface Props {
  id: Node['id']
  data: Node['data']
  handleId: string
  handleClassName?: string
  nodeSelectorClassName?: string
  isParentHovered?: boolean,
  isSelected?: boolean
}

const props = defineProps<Props>()
const open = ref(true)
const { handleNodeAdd } = useNodesInteractions()
const { getNodesReadOnly } = useNodesReadOnly()
const connected = computed(() => props.data._connectedTargetHandleIds?.includes(props.handleId))
const { availablePrevBlocks } = useAvailableBlocks(props.data.type, props.data.isInIteration || props.data.isInLoop)
// const isConnectable = computed(() => !!availablePrevBlocks?.value?.length)
const isConnectable = ref(true)
const handleOpenChange = (v: boolean) => {
  open.value = v
}
const store = useWorkflowStore()

const handleHandleClick = (e: MouseEvent) => {
  e.stopPropagation()
  // 如果没有连接，打开 BlockSelector
  if (connected.value) {
    open.value = !open.value
  } else {
    // 如果已经连接，显示 PanelContextmenu 菜单
    store.setPanelMenu({
      left: e.clientX - 220,
      top: e.clientY -20
    })
  }
}

const handleSelect = (type: BlockEnum, toolDefaultValue?: any) => {
  handleNodeAdd(
    {
      nodeType: type,
      toolDefaultValue,
    },
    {
      nextNodeId: props.id,
      nextNodeTargetHandle: props.handleId,
    },
  )
}
</script>
