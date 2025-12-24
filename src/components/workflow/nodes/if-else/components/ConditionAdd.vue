<template>
  <PortalToFollowElem
    :open="open"
    :placement="'bottom-start'"
    :offset="{ mainAxis: 4, crossAxis: 0 }"
    @update:open="setOpen"
  >
    <template #trigger>
      <Button
        size="small"
        :class="className"
        :disabled="disabled"
        @click="setOpen(!open)"
      >
        <RiAddLine class="mr-1 h-3.5 w-3.5" />
        {{ t('workflow.nodes.ifElse.addCondition') }}
      </Button>
    </template>
    <template #content>
      <div class="z-[1000] w-[296px] rounded-lg border-[0.5px] border-components-panel-border bg-components-panel-bg-blur shadow-lg">
        <VarReferenceVars
          :vars="variables"
          :is-support-file-var="true"
          @change="handleSelectVariable"
        />
      </div>
    </template>
  </PortalToFollowElem>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiAddLine } from '@remixicon/react'
import type { HandleAddCondition } from '../types'
import Button from '@/components/base/button/Button.vue'
import PortalToFollowElem from '@/components/base/portal-to-follow-elem/PortalToFollowElem.vue'
import VarReferenceVars from '@/components/workflow/nodes/_base/components/variable/VarReferenceVars.vue'
import type { NodeOutPutVar, ValueSelector, Var } from '@/components/workflow/types'

interface Props {
  className?: string
  caseId: string
  variables: NodeOutPutVar[]
  onSelectVariable: HandleAddCondition
  disabled?: boolean
}

const props = defineProps<Props>()
const { t } = useI18n()
const open = ref(false)

const setOpen = (value: boolean) => {
  open.value = value
}

const handleSelectVariable = (valueSelector: ValueSelector, varItem: Var) => {
  props.onSelectVariable(props.caseId, valueSelector, varItem)
  setOpen(false)
}
</script>