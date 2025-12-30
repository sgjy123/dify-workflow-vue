<template>
  <div
    v-if="showAssignVariablePopup"
    ref="popupRef"
    class="absolute z-10"
    :style="{
      left: `${showAssignVariablePopup.x}px`,
      top: `${showAssignVariablePopup.y}px`,
    }"
  >
    <AddVariablePopup
      :available-vars="availableVars"
      @select="handleAddVariable"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { useWorkflowStore } from '@/stores/workflow'
import {
  useIsChatMode,
  useNodeDataUpdate,
  useWorkflow,
  useWorkflowVariables,
} from '../../../composables'
import type {
  ValueSelector,
  Var,
  VarType,
} from '../../../types'
import { useVariableAssigner } from '../../variable-assigner/hooks'
import { filterVar } from '../../variable-assigner/utils'
import AddVariablePopup from './add-variable-popup'

interface Props {
  nodeId: string
  nodeData: any
}

const props = defineProps<Props>()

const popupRef = ref<HTMLDivElement | null>(null)
const workflowStore = useWorkflowStore()
const showAssignVariablePopup = computed(() => workflowStore.showAssignVariablePopup)
const { handleNodeDataUpdate } = useNodeDataUpdate()
const { handleAddVariableInAddVariablePopupWithPosition } = useVariableAssigner()
const isChatMode = useIsChatMode()
const { getBeforeNodesInSameBranch } = useWorkflow()
const { getNodeAvailableVars } = useWorkflowVariables()

const outputType = computed(() => {
  if (!showAssignVariablePopup.value)
    return ''

  const groupEnabled = showAssignVariablePopup.value.variableAssignerNodeData.advanced_settings?.group_enabled

  if (!groupEnabled)
    return showAssignVariablePopup.value.variableAssignerNodeData.output_type

  const group = showAssignVariablePopup.value.variableAssignerNodeData.advanced_settings?.groups.find(
    (group: any) => group.groupId === showAssignVariablePopup.value?.variableAssignerNodeHandleId
  )
  return group?.output_type || ''
})

const availableVars = computed(() => {
  if (!showAssignVariablePopup.value)
    return []

  return getNodeAvailableVars({
    parentNode: showAssignVariablePopup.value.parentNode,
    beforeNodes: [
      ...getBeforeNodesInSameBranch(showAssignVariablePopup.value.nodeId),
      {
        id: showAssignVariablePopup.value.nodeId,
        data: showAssignVariablePopup.value.nodeData,
      } as any,
    ],
    hideEnv: true,
    hideChatVar: !isChatMode.value,
    isChatMode: isChatMode.value,
    filterVar: filterVar(outputType.value as VarType),
  })
    .map((node: any) => ({
      ...node,
      vars: node.isStartNode ? node.vars.filter((v: any) => !v.variable.startsWith('sys.')) : node.vars,
    }))
    .filter((item: any) => item.vars.length > 0)
})

onClickOutside(popupRef, () => {
  if (props.nodeData._holdAddVariablePopup) {
    handleNodeDataUpdate({
      id: props.nodeId,
      data: {
        _holdAddVariablePopup: false,
      },
    })
  }
  else {
    handleNodeDataUpdate({
      id: props.nodeId,
      data: {
        _showAddVariablePopup: false,
      },
    })
    workflowStore.setShowAssignVariablePopup(undefined)
  }
})

const handleAddVariable = (value: ValueSelector, varDetail: Var) => {
  if (showAssignVariablePopup.value) {
    handleAddVariableInAddVariablePopupWithPosition(
      showAssignVariablePopup.value.nodeId,
      showAssignVariablePopup.value.variableAssignerNodeId,
      showAssignVariablePopup.value.variableAssignerNodeHandleId,
      value,
      varDetail,
    )
  }
}
</script>