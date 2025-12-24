<template>
  <div :class="['mb-1 flex last-of-type:mb-0', className]">
    <div
      :class="[
        'grow rounded-lg bg-components-input-bg-normal',
        isHovered && 'bg-state-destructive-hover'
      ]"
    >
      <div class="flex items-center p-1">
        <div class="w-0 grow">
          <Select
            v-if="isSubVarSelect"
            wrapper-class-name="h-6"
            class-name="pl-0 text-xs"
            option-wrap-class-name="w-[165px] max-h-none"
            :default-value="condition.key"
            :items="subVarOptions"
            :hide-checked="true"
            @select="item => handleSubVarKeyChange(item.value)"
          >
            <template #trigger="{ item }">
              <div v-if="item" class="flex cursor-pointer justify-start">
                <div class="inline-flex h-6 max-w-full items-center rounded-md border-[0.5px] border-components-panel-border-subtle bg-components-badge-white-to-dark px-1.5 text-text-accent shadow-xs">
                  <Variable02 class="h-3.5 w-3.5 shrink-0 text-text-accent" />
                  <div class="system-xs-medium ml-0.5 truncate">{{ item?.name }}</div>
                </div>
              </div>
              <div v-else class="system-sm-regular text-left text-components-input-text-placeholder">
                {{ t('common.placeholder.select') }}
              </div>
            </template>
          </Select>
          <ConditionVarSelector
            v-else
            :open="open"
            :value-selector="condition.variable_selector || []"
            :var-type="condition.varType"
            :available-nodes="availableNodes"
            :nodes-output-vars="nodesOutputVars"
            @update:open="setOpen"
            @change="handleVarChange"
          />
        </div>
        <div class="mx-1 h-3 w-[1px] bg-divider-regular" />
        <ConditionOperator
          :disabled="!canChooseOperator"
          :var-type="condition.varType"
          :value="condition.comparison_operator"
          :file="fileAttr"
          @select="handleUpdateConditionOperator"
        />
      </div>

      <!-- 文本输入 -->
      <div
        v-if="!comparisonOperatorNotRequireValue(condition.comparison_operator) && !isNotInput && condition.varType !== VarType.number && !showBooleanInput"
        class="max-h-[100px] overflow-y-auto border-t border-t-divider-subtle px-2 py-1"
      >
        <ConditionInput
          :disabled="disabled"
          :value="condition.value"
          :nodes-output-vars="nodesOutputVars"
          :available-nodes="availableNodes"
          @change="handleUpdateConditionValue"
        />
      </div>

      <!-- 布尔值输入 -->
      <div
        v-if="!comparisonOperatorNotRequireValue(condition.comparison_operator) && !isNotInput && showBooleanInput"
        class="p-1"
      >
        <BoolValue
          :value="condition.value"
          @change="handleUpdateConditionValue"
        />
      </div>

      <!-- 数字输入 -->
      <div
        v-if="!comparisonOperatorNotRequireValue(condition.comparison_operator) && !isNotInput && condition.varType === VarType.number"
        class="border-t border-t-divider-subtle px-2 py-1 pt-[3px]"
      >
        <ConditionNumberInput
          :number-var-type="condition.numberVarType"
          :value="condition.value"
          :variables="numberVariables"
          :is-short="isValueFieldShort"
          :unit="fileAttr?.key === 'size' ? 'Byte' : undefined"
          @number-var-type-change="handleUpdateConditionNumberVarType"
          @value-change="handleUpdateConditionValue"
        />
      </div>

      <!-- 下拉选择 -->
      <div
        v-if="!comparisonOperatorNotRequireValue(condition.comparison_operator) && isSelect"
        class="border-t border-t-divider-subtle"
      >
        <Select
          wrapper-class-name="h-8"
          class-name="rounded-t-none px-2 text-xs"
          :default-value="isArrayValue ? (condition.value)?.[0] : condition.value"
          :items="selectOptions"
          :hide-checked="true"
          :not-clearable="true"
          @select="item => handleUpdateConditionValue(item.value)"
        />
      </div>

      <!-- 子变量条件 -->
      <div
        v-if="!comparisonOperatorNotRequireValue(condition.comparison_operator) && isSubVariable"
        class="p-1"
      >
        <ConditionWrap
          is-sub-variable
          :case-id="caseId"
          :condition-id="conditionId"
          :read-only="!!disabled"
          :cases="condition.sub_variable_condition ? [condition.sub_variable_condition] : []"
          :handle-add-sub-variable-condition="onAddSubVariableCondition"
          :handle-remove-sub-variable-condition="onRemoveSubVariableCondition"
          :handle-update-sub-variable-condition="onUpdateSubVariableCondition"
          :handle-toggle-sub-variable-condition-logical-operator="onToggleSubVariableConditionLogicalOperator"
          :node-id="nodeId"
          :nodes-output-vars="nodesOutputVars"
          :available-nodes="availableNodes"
          :filter-var="filterVar"
        />
      </div>
    </div>
    <div
      class="ml-1 mt-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-tertiary hover:bg-state-destructive-hover hover:text-text-destructive"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
      @click="doRemoveCondition"
    >
      <RiDeleteBinLine class="h-4 w-4" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiDeleteBinLine } from '@remixicon/react'
import { Variable02 } from '@/components/base/icons/src/vender/solid/development'
import type { VarType as NumberVarType } from '../../../tool/types'
import type {
  Condition,
  HandleAddSubVariableCondition,
  HandleRemoveCondition,
  HandleToggleSubVariableConditionLogicalOperator,
  HandleUpdateCondition,
  HandleUpdateSubVariableCondition,
  handleRemoveSubVariableCondition,
} from '../../types'
import { ComparisonOperator } from '../../types'
import { comparisonOperatorNotRequireValue, getOperators } from '../../utils'
import { FILE_TYPE_OPTIONS, SUB_VARIABLES, TRANSFER_METHOD } from '../../../constants'
import ConditionWrap from '../ConditionWrap.vue'
import ConditionOperator from './ConditionOperator.vue'
import ConditionInput from './ConditionInput.vue'
import ConditionVarSelector from './ConditionVarSelector.vue'
import ConditionNumberInput from '../ConditionNumberInput.vue'
import type { Node, NodeOutPutVar, ValueSelector, Var } from '@/components/workflow/types'
import { VarType } from '@/components/workflow/types'
import Select from '@/components/base/select/Select.vue'
import BoolValue from '@/components/workflow/panel/chat-variable-panel/components/BoolValue.vue'

const optionNameI18NPrefix = 'workflow.nodes.ifElse.optionName'

interface Props {
  className?: string
  disabled?: boolean
  caseId: string
  conditionId: string
  condition: Condition
  file?: { key: string }
  isSubVariableKey?: boolean
  isValueFieldShort?: boolean
  onRemoveCondition?: HandleRemoveCondition
  onUpdateCondition?: HandleUpdateCondition
  onAddSubVariableCondition?: HandleAddSubVariableCondition
  onRemoveSubVariableCondition?: handleRemoveSubVariableCondition
  onUpdateSubVariableCondition?: HandleUpdateSubVariableCondition
  onToggleSubVariableConditionLogicalOperator?: HandleToggleSubVariableConditionLogicalOperator
  nodeId: string
  nodesOutputVars: NodeOutPutVar[]
  availableNodes: Node[]
  numberVariables: NodeOutPutVar[]
  filterVar: (varPayload: Var) => boolean
}

const props = withDefaults(defineProps<Props>(), {
  isSubVariableKey: false,
  isValueFieldShort: false,
})

const { t } = useI18n()
const isHovered = ref(false)
const open = ref(false)

const setOpen = (value: boolean) => {
  open.value = value
}

const doUpdateCondition = (newCondition: Condition) => {
  if (props.isSubVariableKey)
    props.onUpdateSubVariableCondition?.(props.caseId, props.conditionId, props.condition.id, newCondition)
  else
    props.onUpdateCondition?.(props.caseId, props.condition.id, newCondition)
}

const canChooseOperator = computed(() => {
  if (props.disabled)
    return false
  if (props.isSubVariableKey)
    return !!props.condition.key
  return true
})

const handleUpdateConditionOperator = (value: ComparisonOperator) => {
  const newCondition = {
    ...props.condition,
    comparison_operator: value,
  }
  doUpdateCondition(newCondition)
}

const handleUpdateConditionNumberVarType = (numberVarType: NumberVarType) => {
  const newCondition = {
    ...props.condition,
    numberVarType,
    value: '',
  }
  doUpdateCondition(newCondition)
}

const isSubVariable = computed(() => {
  return props.condition.varType === VarType.arrayFile
    && [ComparisonOperator.contains, ComparisonOperator.notContains, ComparisonOperator.allOf].includes(props.condition.comparison_operator!)
})

const fileAttr = computed(() => {
  if (props.file)
    return props.file
  if (props.isSubVariableKey) {
    return {
      key: props.condition.key!,
    }
  }
  return undefined
})

const isArrayValue = computed(() => {
  return fileAttr.value?.key === 'transfer_method' || fileAttr.value?.key === 'type'
})

const handleUpdateConditionValue = (value: string | boolean) => {
  if (value === props.condition.value || (isArrayValue.value && value === (props.condition.value as string[])?.[0]))
    return
  const newCondition = {
    ...props.condition,
    value: isArrayValue.value ? [value as string] : value,
  }
  doUpdateCondition(newCondition)
}

const isSelect = computed(() => {
  return props.condition.comparison_operator
    && [ComparisonOperator.in, ComparisonOperator.notIn].includes(props.condition.comparison_operator)
})

const selectOptions = computed(() => {
  if (isSelect.value) {
    if (fileAttr.value?.key === 'type' || props.condition.comparison_operator === ComparisonOperator.allOf) {
      return FILE_TYPE_OPTIONS.map(item => ({
        name: t(`${optionNameI18NPrefix}.${item.i18nKey}`),
        value: item.value,
      }))
    }
    if (fileAttr.value?.key === 'transfer_method') {
      return TRANSFER_METHOD.map(item => ({
        name: t(`${optionNameI18NPrefix}.${item.i18nKey}`),
        value: item.value,
      }))
    }
    return []
  }
  return []
})

const isNotInput = computed(() => isSelect.value || isSubVariable.value)

const isSubVarSelect = props.isSubVariableKey
const subVarOptions = SUB_VARIABLES.map(item => ({
  name: item,
  value: item,
}))

const handleSubVarKeyChange = (key: string) => {
  const newCondition = {
    ...props.condition,
    key,
    varType: key === 'size' ? VarType.number : VarType.string,
    value: '',
    comparison_operator: getOperators(undefined, { key })[0],
  }
  props.onUpdateSubVariableCondition?.(props.caseId, props.conditionId, props.condition.id, newCondition)
}

const doRemoveCondition = () => {
  if (props.isSubVariableKey)
    props.onRemoveSubVariableCondition?.(props.caseId, props.conditionId, props.condition.id)
  else
    props.onRemoveCondition?.(props.caseId, props.condition.id)
}

const handleVarChange = (valueSelector: ValueSelector, _varItem: Var) => {
  // 这里需要实现 getVarType 逻辑，简化版本直接使用 _varItem.type
  const resolvedVarType = _varItem.type

  const newCondition = {
    ...props.condition,
    variable_selector: valueSelector,
    varType: resolvedVarType,
    value: resolvedVarType === VarType.boolean ? false : '',
    comparison_operator: getOperators(resolvedVarType)[0],
  }
  doUpdateCondition(newCondition)
  setOpen(false)
}

const showBooleanInput = computed(() => {
  if (props.condition.varType === VarType.boolean)
    return true
  if (props.condition.varType === VarType.arrayBoolean
    && [ComparisonOperator.contains, ComparisonOperator.notContains].includes(props.condition.comparison_operator!))
    return true
  return false
})
</script>