<template>
  <Select
    wrapper-class-name="h-6"
    class-name="!pl-1.5 !pr-0.5 text-xs"
    option-wrap-class-name="w-[165px]"
    :default-value="value"
    :items="operatorItems"
    :disabled="disabled"
    :hide-checked="true"
    @select="item => handleSelect(item.value as ComparisonOperator)"
  >
    <template #trigger="{ item }">
      <div
        v-if="item"
        class="flex h-6 items-center justify-center space-x-0.5 truncate text-xs font-medium text-text-primary"
        :title="item.name"
      >
        {{ item.name }}
      </div>
    </template>
  </Select>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ComparisonOperator } from '../../types'
import { getOperators, isComparisonOperatorNeedTranslate } from '../../utils'
import type { VarType } from '@/components/workflow/types'
import Select from '@/components/base/select/Select.vue'

interface Props {
  varType?: VarType
  value?: ComparisonOperator
  disabled?: boolean
  file?: { key: string }
}

const props = defineProps<Props>()
const emit = defineEmits<{
  select: [value: ComparisonOperator]
}>()

const { t } = useI18n()

const operators = computed(() => getOperators(props.varType, props.file))

const operatorItems = computed(() => {
  return operators.value.map((op) => ({
    name: isComparisonOperatorNeedTranslate(op)
      ? t(`workflow.nodes.ifElse.comparisonOperator.${op}`)
      : op,
    value: op,
  }))
})

const handleSelect = (value: ComparisonOperator) => {
  emit('select', value)
}
</script>