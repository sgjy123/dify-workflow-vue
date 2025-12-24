<template>
  <div class="p-1">
    <ConditionWrap
      :node-id="id"
      :cases="cases"
      :read-only="readOnly"
      :handle-sort-case="handleSortCase"
      :handle-remove-case="handleRemoveCase"
      :handle-add-condition="handleAddCondition"
      :handle-remove-condition="handleRemoveCondition"
      :handle-update-condition="handleUpdateCondition"
      :handle-toggle-condition-logical-operator="handleToggleConditionLogicalOperator"
      :handle-add-sub-variable-condition="handleAddSubVariableCondition"
      :handle-remove-sub-variable-condition="handleRemoveSubVariableCondition"
      :handle-update-sub-variable-condition="handleUpdateSubVariableCondition"
      :handle-toggle-sub-variable-condition-logical-operator="handleToggleSubVariableConditionLogicalOperator"
      :nodes-output-vars="nodesOutputVars"
      :available-nodes="availableNodes"
      :vars-is-var-file-attribute="varsIsVarFileAttribute"
      :filter-var="filterVar"
    />
    <div class="px-4 py-2">
      <Button
        class="w-full"
        variant="tertiary"
        :disabled="readOnly"
        @click="handleAddCase()"
      >
        <RiAddLine class="mr-1 h-4 w-4" />
        ELIF
      </Button>
    </div>
    <div class="mx-3 my-2 h-px bg-divider-subtle" />
    <Field
      :title="t(`${i18nPrefix}.else`)"
      class="px-4 py-2"
    >
      <div class="text-xs font-normal leading-[18px] text-text-tertiary">
        {{ t(`${i18nPrefix}.elseDescription`) }}
      </div>
    </Field>
  </div>
</template>

<script setup lang="ts">
import { RiAddLine } from '@remixicon/react'
import { useI18n } from 'vue-i18n'
import useConfig from './use-config'
import type { IfElseNodeType } from './types'
import ConditionWrap from './components/ConditionWrap.vue'
import Button from '@/components/base/button/Button.vue'
import type { NodePanelProps } from '@/components/workflow/types'
import Field from '@/components/workflow/nodes/_base/components/Field.vue'

const i18nPrefix = 'workflow.nodes.ifElse'

interface Props extends NodePanelProps<IfElseNodeType> {
  id: string
  data: IfElseNodeType
}

const props = defineProps<Props>()
const { t } = useI18n()

const {
  readOnly,
  inputs,
  filterVar,
  handleAddCase,
  handleRemoveCase,
  handleSortCase,
  handleAddCondition,
  handleUpdateCondition,
  handleRemoveCondition,
  handleToggleConditionLogicalOperator,
  handleAddSubVariableCondition,
  handleRemoveSubVariableCondition,
  handleUpdateSubVariableCondition,
  handleToggleSubVariableConditionLogicalOperator,
  nodesOutputVars,
  availableNodes,
  varsIsVarFileAttribute,
} = useConfig(props.id, props.data)

const cases = computed(() => inputs.value.cases || [])
</script>
