<template>
  <div :class="['relative', !isSubVariable && 'pl-[60px]']">
    <div
      v-if="conditions.length > 1"
      :class="[
        'absolute bottom-0 left-0 top-0 w-[60px]',
        isSubVariable && logical_operator === LogicalOperator.and && 'left-[-10px]',
        isSubVariable && logical_operator === LogicalOperator.or && 'left-[-18px]'
      ]"
    >
      <div class="absolute bottom-4 left-[46px] top-4 w-2.5 rounded-l-[8px] border border-r-0 border-divider-deep" />
      <div class="absolute right-0 top-1/2 h-[29px] w-4 -translate-y-1/2 bg-components-panel-bg" />
      <div
        class="absolute right-1 top-1/2 flex h-[21px] -translate-y-1/2 cursor-pointer select-none items-center rounded-md border-[0.5px] border-components-button-secondary-border bg-components-button-secondary-bg px-1 text-[10px] font-semibold text-text-accent-secondary shadow-xs"
        @click="doToggleConditionLogicalOperator"
      >
        {{ logical_operator.toUpperCase() }}
        <RiLoopLeftLine class="ml-0.5 h-3 w-3" />
      </div>
    </div>
    <ConditionItem
      v-for="condition in caseItem.conditions"
      :key="condition.id"
      :class="conditionItemClassName"
      :disabled="disabled"
      :case-id="caseId"
      :condition-id="isSubVariable ? conditionId! : condition.id"
      :condition="condition"
      :is-value-field-short="isValueFieldShort"
      :on-update-condition="onUpdateCondition"
      :on-remove-condition="onRemoveCondition"
      :on-add-sub-variable-condition="onAddSubVariableCondition"
      :on-remove-sub-variable-condition="onRemoveSubVariableCondition"
      :on-update-sub-variable-condition="onUpdateSubVariableCondition"
      :on-toggle-sub-variable-condition-logical-operator="onToggleSubVariableConditionLogicalOperator"
      :node-id="nodeId"
      :nodes-output-vars="nodesOutputVars"
      :available-nodes="availableNodes"
      :filter-var="filterVar"
      :number-variables="numberVariables"
      :file="varsIsVarFileAttribute[condition.id] ? { key: (condition.variable_selector || []).slice(-1)[0] } : undefined"
      :is-sub-variable-key="isSubVariable"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RiLoopLeftLine } from '@remixicon/react'
import {
  LogicalOperator,
  type CaseItem,
  type HandleAddSubVariableCondition,
  type HandleRemoveCondition,
  type HandleToggleConditionLogicalOperator,
  type HandleToggleSubVariableConditionLogicalOperator,
  type HandleUpdateCondition,
  type HandleUpdateSubVariableCondition,
  type handleRemoveSubVariableCondition,
} from '../../types'
import ConditionItem from './ConditionItem.vue'
import type { Node, NodeOutPutVar, Var } from '@/components/workflow/types'

interface Props {
  isSubVariable?: boolean
  disabled?: boolean
  caseId: string
  conditionId?: string
  caseItem: CaseItem
  onRemoveCondition?: HandleRemoveCondition
  onUpdateCondition?: HandleUpdateCondition
  onToggleConditionLogicalOperator?: HandleToggleConditionLogicalOperator
  nodeId: string
  nodesOutputVars: NodeOutPutVar[]
  availableNodes: Node[]
  numberVariables: NodeOutPutVar[]
  filterVar: (varPayload: Var) => boolean
  varsIsVarFileAttribute: Record<string, boolean>
  onAddSubVariableCondition?: HandleAddSubVariableCondition
  onRemoveSubVariableCondition?: handleRemoveSubVariableCondition
  onUpdateSubVariableCondition?: HandleUpdateSubVariableCondition
  onToggleSubVariableConditionLogicalOperator?: HandleToggleSubVariableConditionLogicalOperator
}

const props = defineProps<Props>()

const { conditions, logical_operator } = props.caseItem

const doToggleConditionLogicalOperator = () => {
  if (props.isSubVariable)
    props.onToggleSubVariableConditionLogicalOperator?.(props.caseId, props.conditionId!)
  else
    props.onToggleConditionLogicalOperator?.(props.caseId)
}

const isValueFieldShort = computed(() => {
  if (props.isSubVariable && conditions.length > 1)
    return true
  return false
})

const conditionItemClassName = computed(() => {
  if (!props.isSubVariable)
    return ''
  if (conditions.length < 2)
    return ''
  return logical_operator === LogicalOperator.and ? 'pl-[51px]' : 'pl-[42px]'
})
</script>
