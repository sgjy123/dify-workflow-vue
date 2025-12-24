<template>
  <div class="flex h-6 items-center rounded-md bg-workflow-block-parma-bg px-1">
    <VariableLabelInText
      class="w-0 grow"
      :variables="variableSelector"
      :node-title="node?.data.title"
      :node-type="node?.data.type"
      :is-exception-variable="isException"
      :not-show-full-path="true"
    />
    <div
      class="mx-1 shrink-0 text-xs font-medium text-text-primary"
      :title="operatorName"
    >
      {{ operatorName }}
    </div>
    <div
      v-if="!notHasValue"
      class="shrink-[3] truncate text-xs text-text-secondary"
      :title="formatValue"
    >
      {{ isSelect ? selectName : formatValue }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useVueFlow } from '@vue-flow/core'
import { ComparisonOperator } from '../types'
import {
  comparisonOperatorNotRequireValue,
  isComparisonOperatorNeedTranslate,
} from '../utils'
import { FILE_TYPE_OPTIONS, TRANSFER_METHOD } from '../constants'
import { isSystemVar } from '@/components/workflow/nodes/_base/components/variable/utils'
import { isExceptionVariable } from '@/components/workflow/utils/variable'
import type { CommonNodeType, Node } from '@/components/workflow/types'
import VariableLabelInText from '@/components/workflow/nodes/_base/components/variable/VariableLabelInText.vue'

interface Props {
  variableSelector: string[]
  labelName?: string
  operator: ComparisonOperator
  value: string | string[] | boolean
}

const props = defineProps<Props>()
const { t } = useI18n()
const { getNodes } = useVueFlow()

const node = computed<Node<CommonNodeType> | undefined>(() => {
  const nodes = getNodes.value
  return nodes.find(n => n.id === props.variableSelector[0]) as Node<CommonNodeType>
})

const variableName = computed(() => {
  return props.labelName || (isSystemVar(props.variableSelector)
    ? props.variableSelector.slice(0).join('.')
    : props.variableSelector.slice(1).join('.'))
})

const operatorName = computed(() => {
  return isComparisonOperatorNeedTranslate(props.operator)
    ? t(`workflow.nodes.ifElse.comparisonOperator.${props.operator}`)
    : props.operator
})

const notHasValue = computed(() => comparisonOperatorNotRequireValue(props.operator))
const isException = computed(() => isExceptionVariable(variableName.value, node.value?.data.type))

const formatValue = computed(() => {
  if (notHasValue.value)
    return ''

  if (Array.isArray(props.value))
    return props.value[0]

  if (props.value === true || props.value === false)
    return props.value ? 'True' : 'False'

  return (props.value as string).replace(/{{#([^#]*)#}}/g, (a, b) => {
    const arr: string[] = b.split('.')
    if (isSystemVar(arr))
      return `{{${b}}}`
    return `{{${arr.slice(1).join('.')}}}`
  })
})

const isSelect = computed(() => {
  return props.operator === ComparisonOperator.in || props.operator === ComparisonOperator.notIn
})

const selectName = computed(() => {
  if (isSelect.value) {
    const name = [...FILE_TYPE_OPTIONS, ...TRANSFER_METHOD].find(
      item => item.value === (Array.isArray(props.value) ? props.value[0] : props.value)
    )
    return name
      ? t(`workflow.nodes.ifElse.optionName.${name.i18nKey}`).replace(/{{#([^#]*)#}}/g, (a, b) => {
          const arr: string[] = b.split('.')
          if (isSystemVar(arr))
            return `{{${b}}}`
          return `{{${arr.slice(1).join('.')}}}`
        })
      : ''
  }
  return ''
})
</script>