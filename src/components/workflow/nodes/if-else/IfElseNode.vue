<template>
  <div class="if-else-node " :class="{ 'selected': selected }" @mouseenter="isHovered = true"
    @mouseleave="isHovered = false">
    <NodeTargetHandle
      :id="id"
      :data="data"
      :handle-id="id"
      handle-class-name="!top-4 !-left-[9px] !translate-y-0"
      :is-parent-hovered="isHovered"
      :is-selected="selected"
    />
    <!-- 节点内容 -->
    <div class="node-header">
      <BlockIcon :type="data.type" />
      <div class="node-title">{{ data.title }}</div>
    </div>
    <div class="px-3">
      <!-- IF/ELIF Cases -->
      <div v-for="(caseItem, index) in cases" :key="caseItem.case_id">
        <div class="branch-header">
          <div class="text-[10px] font-semibold text-text-tertiary">
            {{ casesLength > 1 ? `CASE ${index + 1}` : '' }}
          </div>
          <div class="branch-title">
            {{ index === 0 ? 'IF' : 'ELIF' }}
          </div>
          <NodeSourceHandle
            :id="id"
            :data="data"
            :handle-id="caseItem.case_id"
            handle-class-name="!top-1/2 !-right-[21px] !-translate-y-1/2"
            :is-parent-hovered="isHovered"
            :is-selected="selected"
          />
        </div>
        <div class="conditions-list">
          <div
            v-for="(condition, i) in caseItem.conditions"
            :key="condition.id"
            class="relative flex h-6 items-center px-1"
          >
            <div
              v-if="checkIsConditionSet(condition)"
              class="condition-item-set"
            >
              <!-- 条件已设置的内容 -->
            </div>
            <div
              v-else
              class="condition-item-unset"
            >
              {{ t(`${i18nPrefix}.conditionNotSetup`) }}
            </div>
            <div
              v-if="i !== caseItem.conditions.length - 1"
              class="logical-operator"
            >
              {{ t(`${i18nPrefix}.${caseItem.logical_operator}`) }}
            </div>
          </div>
        </div>
      </div>

      <!-- ELSE 分支 - 修复版 -->
      <div class="branch-header else-branch">
        <div class="branch-title">
          ELSE
        </div>
        <NodeSourceHandle
          :id="id"
          :data="data"
          handle-id="false"
          handle-class-name="!top-1/2 !-right-[21px] !-translate-y-1/2"
          :is-parent-hovered="isHovered"
          :is-selected="selected"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { NodeProps } from '@vue-flow/core'
import NodeSourceHandle from '../_base/components/node-handle/NodeSourceHandle.vue'
import NodeTargetHandle from '../_base/components/node-handle/NodeTargetHandle.vue'
import { isEmptyRelatedOperator } from './utils'
import type { Condition, IfElseNodeType } from './types'
import { VarType } from '../../types'
import BlockIcon from '@/components/common/BlockIcon/BlockIcon.vue'

const i18nPrefix = 'workflow.nodes.ifElse'

interface Props extends NodeProps {
  data: IfElseNodeType
}

const props = defineProps<Props>()
const { t } = useI18n({
  useScope: 'local'
})

const cases = computed(() => props.data.cases)
const casesLength = computed(() => cases.value.length)

// Debug
console.log('=== Handles 渲染检查 ===')
console.log('Cases 数量:', casesLength.value)
console.log('应该渲染的 source handles:', casesLength.value + 1)
cases.value.forEach((caseItem, index) => {
  console.log(`Case ${index} - case_id:`, caseItem.case_id)
})
console.log('ELSE handle-id: false')
// 跟踪父元素是否悬停
const isHovered = ref(false)

const checkIsConditionSet = (condition: Condition): boolean => {
  if (!condition.variable_selector || condition.variable_selector.length === 0)
    return false

  if (condition.sub_variable_condition) {
    const isSet = condition.sub_variable_condition.conditions.every((c) => {
      if (!c.comparison_operator)
        return false

      return (c.varType === VarType.boolean || c.varType === VarType.arrayBoolean) ? true : !!c.value
    })
    return isSet
  }
  else {
    if (isEmptyRelatedOperator(condition.comparison_operator!))
      return true
    return (condition.varType === VarType.boolean || condition.varType === VarType.arrayBoolean) ? true : !!condition.value
  }
}
</script>

<style scoped>
.if-else-node {
  min-width: 240px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease-in-out;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.if-else-node:hover {
  border-color: #93c5fd;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.if-else-node.selected {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.branch-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  height: 24px;
  padding: 0 4px;
  border-bottom: 1px solid #f3f4f6;
}

/* ELSE 分支特殊样式 */
.else-branch {
  justify-content: flex-end;
  margin-top: 8px;
}

.branch-title {
  font-size: 12px;
  font-weight: 600;
  color: #374151;
}

.conditions-list {
  padding: 4px 0;
  margin-top: 2px;
}

.conditions-list > * + * {
  margin-top: 4px;
}

.condition-item-set {
  display: flex;
  align-items: center;
  height: 24px;
  padding: 0 4px;
  background-color: #f9fafb;
  border-radius: 6px;
  font-size: 12px;
  overflow: hidden;
}

.condition-item-unset {
  display: flex;
  align-items: center;
  height: 24px;
  padding: 0 4px;
  background-color: #f9fafb;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 400;
  color: #9ca3af;
}

.logical-operator {
  position: absolute;
  bottom: -10px;
  right: 4px;
  z-index: 10;
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
  line-height: 1.4;
  color: #3b82f6;
  background-color: white;
  padding: 0 2px;
}

.node-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid #f3f4f6;
}
</style>
