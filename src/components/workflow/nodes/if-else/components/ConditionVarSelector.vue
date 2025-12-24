<template>
  <PortalToFollowElem
    :open="open"
    placement="bottom-start"
    :offset="{ mainAxis: 4, crossAxis: 0 }"
    @update:open="handleOpenChange"
  >
    <template #trigger>
      <div
        class="flex h-6 cursor-pointer items-center space-x-1"
        @click="handleOpenChange(!open)"
      >
        <template v-if="valueSelector.length > 0">
          <VariableLabelInNode
            :variables="valueSelector"
            :var-type="varType"
            class="w-full"
          />
        </template>
        <template v-else>
          <div class="system-sm-regular text-components-input-text-placeholder">
            {{ t('workflow.nodes.ifElse.selectVariable') }}
          </div>
        </template>
      </div>
    </template>
    <template #content>
      <div class="w-[296px] rounded-lg border-[0.5px] border-components-panel-border bg-components-panel-bg-blur shadow-lg">
        <VarReferenceVars
          :vars="nodesOutputVars"
          :is-support-file-var="true"
          @change="handleChange"
        />
      </div>
    </template>
  </PortalToFollowElem>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Node, NodeOutPutVar, ValueSelector, Var, VarType } from '@/components/workflow/types'
import PortalToFollowElem from '@/components/base/portal-to-follow-elem/PortalToFollowElem.vue'
import VarReferenceVars from './VarReferenceVars.vue'
import VariableLabelInNode from './VariableLabelInNode.vue'

interface Props {
  open: boolean
  valueSelector: ValueSelector
  varType?: VarType
  nodesOutputVars: NodeOutPutVar[]
  availableNodes: Node[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:open': [value: boolean]
  change: [valueSelector: ValueSelector, varItem: Var]
}>()

const { t } = useI18n()

const handleOpenChange = (value: boolean) => {
  emit('update:open', value)
}

const handleChange = (valueSelector: ValueSelector, varItem: Var) => {
  emit('change', valueSelector, varItem)
  emit('update:open', false)
}
</script>