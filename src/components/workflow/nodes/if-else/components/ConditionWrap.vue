<template>
  <div>
    <Sortable
      :list="sortableCases"
      :options="{
        handle: '.handle',
        ghostClass: 'bg-components-panel-bg',
        animation: 150,
        disabled: readOnly || isSubVariable
      }"
      @update:list="handleSortCase"
    >
      <div
        v-for="(item, index) in cases"
        :key="item.case_id"
      >
        <div
          :class="[
            'group relative rounded-[10px] bg-components-panel-bg',
            willDeleteCaseId === item.case_id && 'bg-state-destructive-hover',
            !isSubVariable && 'min-h-[40px] px-3 py-1',
            isSubVariable && 'px-1 py-2'
          ]"
        >
          <template v-if="!isSubVariable">
            <RiDraggable
              :class="[
                'handle absolute left-1 top-2 hidden h-3 w-3 cursor-pointer text-text-quaternary',
                casesLength > 1 && 'group-hover:block'
              ]"
            />
            <div
              :class="[
                'absolute left-4 text-[13px] font-semibold leading-4 text-text-secondary',
                casesLength === 1 ? 'top-2.5' : 'top-1'
              ]"
            >
              {{ index === 0 ? 'IF' : 'ELIF' }}
              <div
                v-if="casesLength > 1"
                class="text-[10px] font-medium text-text-tertiary"
              >
                CASE {{ index + 1 }}
              </div>
            </div>
          </template>

          <div v-if="item.conditions.length" class="mb-2">
            <ConditionList
              :disabled="readOnly"
              :case-item="item"
              :case-id="isSubVariable ? caseId! : item.case_id"
              :condition-id="conditionId"
              :on-update-condition="handleUpdateCondition"
              :on-remove-condition="handleRemoveCondition"
              :on-toggle-condition-logical-operator="handleToggleConditionLogicalOperator"
              :node-id="nodeId"
              :nodes-output-vars="nodesOutputVars"
              :available-nodes="availableNodes"
              :filter-var="filterVar"
              :number-variables="numberVariables"
              :vars-is-var-file-attribute="varsIsVarFileAttribute"
              :on-add-sub-variable-condition="handleAddSubVariableCondition"
              :on-remove-sub-variable-condition="handleRemoveSubVariableCondition"
              :on-update-sub-variable-condition="handleUpdateSubVariableCondition"
              :on-toggle-sub-variable-condition-logical-operator="handleToggleSubVariableConditionLogicalOperator"
              :is-sub-variable="isSubVariable"
            />
          </div>

          <div
            :class="[
              'flex items-center justify-between pr-[30px]',
              !item.conditions.length && !isSubVariable && 'mt-1',
              !item.conditions.length && isSubVariable && 'mt-2',
              !isSubVariable && 'pl-[60px]'
            ]"
          >
            <template v-if="isSubVariable">
              <Select
                popup-inner-class-name="w-[165px] max-h-none"
                :value="''"
                :items="subVarOptions"
                :hide-checked="true"
                @select="value => handleAddSubVariableCondition?.(caseId!, conditionId!, value.value)"
              >
                <template #trigger>
                  <Button size="small" :disabled="readOnly">
                    <RiAddLine class="mr-1 h-3.5 w-3.5" />
                    {{ t('workflow.nodes.ifElse.addSubVariable') }}
                  </Button>
                </template>
              </Select>
            </template>
            <template v-else>
              <ConditionAdd
                :disabled="readOnly"
                :case-id="item.case_id"
                :variables="availableVariables"
                :on-select-variable="handleAddCondition!"
              />
            </template>

            <Button
              v-if="(index === 0 && casesLength > 1) || index > 0"
              class="hover:bg-components-button-destructive-ghost-bg-hover hover:text-components-button-destructive-ghost-text"
              size="small"
              variant="ghost"
              :disabled="readOnly"
              @click="handleRemoveCase?.(item.case_id)"
              @mouseenter="willDeleteCaseId = item.case_id"
              @mouseleave="willDeleteCaseId = ''"
            >
              <RiDeleteBinLine class="mr-1 h-3.5 w-3.5" />
              {{ t('common.operation.remove') }}
            </Button>
          </div>
        </div>
        <div v-if="!isSubVariable" class="mx-3 my-2 h-px bg-divider-subtle" />
      </div>
    </Sortable>

    <Button
      v-if="cases.length === 0"
      size="small"
      :disabled="readOnly"
      @click="handleAddSubVariableCondition?.(caseId!, conditionId!)"
    >
      <RiAddLine class="mr-1 h-3.5 w-3.5" />
      {{ t('workflow.nodes.ifElse.addSubVariable') }}
    </Button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiAddLine, RiDeleteBinLine, RiDraggable } from '@remixicon/react'
import { Sortable } from 'sortablejs-vue3'
import type {
  CaseItem,
  HandleAddCondition,
  HandleAddSubVariableCondition,
  HandleRemoveCondition,
  HandleToggleConditionLogicalOperator,
  HandleToggleSubVariableConditionLogicalOperator,
  HandleUpdateCondition,
  HandleUpdateSubVariableCondition,
  handleRemoveSubVariableCondition,
} from '../types'
import type { Node, NodeOutPutVar, Var } from '../../../types'
import { VarType } from '../../../types'
import { SUB_VARIABLES } from '../../constants'
import ConditionList from './ConditionList.vue'
import ConditionAdd from './ConditionAdd.vue'
import Button from '@/components/base/button/Button.vue'
import Select from '@/components/base/select/Select.vue'

interface Props {
  isSubVariable?: boolean
  caseId?: string
  conditionId?: string
  cases: CaseItem[]
  readOnly: boolean
  handleSortCase?: (sortedCases: (CaseItem & { id: string })[]) => void
  handleRemoveCase?: (caseId: string) => void
  handleAddCondition?: HandleAddCondition
  handleRemoveCondition?: HandleRemoveCondition
  handleUpdateCondition?: HandleUpdateCondition
  handleToggleConditionLogicalOperator?: HandleToggleConditionLogicalOperator
  handleAddSubVariableCondition?: HandleAddSubVariableCondition
  handleRemoveSubVariableCondition?: handleRemoveSubVariableCondition
  handleUpdateSubVariableCondition?: HandleUpdateSubVariableCondition
  handleToggleSubVariableConditionLogicalOperator?: HandleToggleSubVariableConditionLogicalOperator
  nodeId: string
  nodesOutputVars: NodeOutPutVar[]
  availableNodes: Node[]
  varsIsVarFileAttribute?: Record<string, boolean>
  filterVar: (varPayload: Var) => boolean
}

const props = withDefaults(defineProps<Props>(), {
  isSubVariable: false,
  varsIsVarFileAttribute: () => ({}),
})

const { t } = useI18n()
const willDeleteCaseId = ref('')

const casesLength = computed(() => props.cases.length)
const sortableCases = computed(() => props.cases.map(caseItem => ({ ...caseItem, id: caseItem.case_id })))

const subVarOptions = computed(() => SUB_VARIABLES.map(item => ({
  name: item,
  value: item,
})))

const numberVariables = computed(() => {
  // 需要从 availableVars 中过滤出 number 类型的变量
  return props.nodesOutputVars.filter(v =>
    v.vars.some(variable => variable.type === VarType.number)
  )
})

const availableVariables = computed(() => {
  // 通过 filterVar 过滤变量
  return props.nodesOutputVars.filter(v =>
    v.vars.some(variable => props.filterVar(variable))
  )
})
</script>