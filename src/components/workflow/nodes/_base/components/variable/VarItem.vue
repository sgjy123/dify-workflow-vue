<template>
  <PortalToFollowElem
    :open="open"
    placement="left-start"
    @update:open="noop"
  >
    <template #trigger>
      <div
        ref="itemRef"
        :class="[
          (isObj || isStructureOutput) ? 'pr-1' : 'pr-[18px]',
          isHovering && ((isObj || isStructureOutput) ? 'bg-components-panel-on-panel-item-bg-hover' : 'bg-state-base-hover'),
          'relative flex h-6 w-full cursor-pointer items-center rounded-md pl-3',
          className
        ]"
        @click="handleChosen"
        @mousedown.prevent
        @mouseenter="setIsItemHovering(true)"
        @mouseleave="handleMouseLeave"
      >
        <div class="flex w-0 grow items-center">
          <VariableIconWithColor
            v-if="!isFlat"
            :variable-category="variableCategory"
            :is-exception-variable="isException"
          />
          <component :is="flatVarIcon" v-if="isFlat" />

          <div
            v-if="!isEnv && !isChatVar && !isRagVariable"
            :title="itemData.variable"
            class="system-sm-medium ml-1 w-0 grow truncate text-text-secondary"
          >
            {{ varName }}
          </div>
          <div
            v-if="isEnv"
            :title="itemData.variable"
            class="system-sm-medium ml-1 w-0 grow truncate text-text-secondary"
          >
            {{ itemData.variable.replace('env.', '') }}
          </div>
          <div
            v-if="isChatVar"
            :title="itemData.des"
            class="system-sm-medium ml-1 w-0 grow truncate text-text-secondary"
          >
            {{ itemData.variable.replace('conversation.', '') }}
          </div>
          <div
            v-if="isRagVariable"
            :title="itemData.des"
            class="system-sm-medium ml-1 w-0 grow truncate text-text-secondary"
          >
            {{ itemData.variable.split('.').slice(-1)[0] }}
          </div>
        </div>
        <div class="ml-1 shrink-0 text-xs font-normal capitalize text-text-tertiary">
          {{ (preferSchemaType && itemData.schemaType) ? itemData.schemaType : itemData.type }}
        </div>
        <ChevronRight
          v-if="isObj || isStructureOutput"
          :class="['ml-0.5 h-3 w-3 text-text-quaternary', isHovering && 'text-text-tertiary']"
        />
      </div>
    </template>
    <template #content>
      <PickerStructurePanel
        v-if="isStructureOutput || isObj"
        :root="{ nodeId, nodeName: title, attrName: itemData.variable, attrAlias: itemData.schemaType }"
        :payload="structuredOutput!"
        @hovering="setIsChildrenHovering"
        @select="handleSelect"
      />
    </template>
  </PortalToFollowElem>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ChevronRight } from '@/components/base/icons/src/vender/line/arrows'
import { CodeAssistant, MagicEdit } from '@/components/base/icons/src/vender/line/general'
import { Variable02 } from '@/components/base/icons/src/vender/solid/development'
import type { Var, ValueSelector } from '@/components/workflow/types'
import { VarType } from '@/components/workflow/types'
import type { StructuredOutput } from '../../../llm/types'
import { Type } from '../../../llm/types'
import { varTypeToStructType } from './utils'
import type { Field } from '@/components/workflow/nodes/llm/types'
import PortalToFollowElem from '@/components/base/portal-to-follow-elem/PortalToFollowElem.vue'
import PickerStructurePanel from './PickerStructurePanel.vue'
import VariableIconWithColor from './VariableIconWithColor.vue'

interface Props {
  nodeId: string
  title: string
  objPath: string[]
  itemData: Var
  itemWidth?: number
  isSupportFileVar?: boolean
  isException?: boolean
  isLoopVar?: boolean
  isFlat?: boolean
  isInCodeGeneratorInstructionEditor?: boolean
  zIndex?: number
  className?: string
  preferSchemaType?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  change: [valueSelector: ValueSelector, item: Var]
  hovering?: [value: boolean]
}>()

const itemRef = ref<HTMLElement>()
const isItemHovering = ref(false)
const isChildrenHovering = ref(false)
const open = computed(() => (isObj.value || isStructureOutput.value) && isHovering.value)

const isStructureOutput = computed(() =>
  props.itemData.type === VarType.object && (props.itemData.children as StructuredOutput)?.schema?.properties
)
const isFile = computed(() => props.itemData.type === VarType.file && !isStructureOutput.value)
const isObj = computed(() =>
  [VarType.object, VarType.file].includes(props.itemData.type) &&
  props.itemData.children &&
  (props.itemData.children as Var[]).length > 0
)
const isSys = computed(() => props.itemData.variable.startsWith('sys.'))
const isEnv = computed(() => props.itemData.variable.startsWith('env.'))
const isChatVar = computed(() => props.itemData.variable.startsWith('conversation.'))
const isRagVariable = computed(() => props.itemData.isRagVariable)

const flatVarIcon = computed(() => {
  if (!props.isFlat) return null
  const variable = props.itemData.variable
  switch (variable) {
    case 'current':
      return props.isInCodeGeneratorInstructionEditor ? CodeAssistant : MagicEdit
    case 'error_message':
      return Variable02
    default:
      return Variable02
  }
})

const varName = computed(() => {
  if (!props.isFlat) return props.itemData.variable
  if (props.itemData.variable === 'current')
    return props.isInCodeGeneratorInstructionEditor ? 'current_code' : 'current_prompt'
  return props.itemData.variable
})

const objStructuredOutput = computed<StructuredOutput | null>(() => {
  if (!isObj.value) return null
  const properties: Record<string, Field> = {}
  const childrenVars = (props.itemData.children as Var[]) || []
  childrenVars.forEach((c) => {
    properties[c.variable] = {
      type: varTypeToStructType(c.type),
    }
  })
  return {
    schema: {
      type: Type.object,
      properties,
      required: [],
      additionalProperties: false,
    },
  }
})

const structuredOutput = computed(() => {
  if (isStructureOutput.value)
    return props.itemData.children as StructuredOutput
  return objStructuredOutput.value
})

const isHovering = computed(() => isItemHovering.value || isChildrenHovering.value)

const variableCategory = computed(() => {
  if (isEnv.value) return 'environment'
  if (isChatVar.value) return 'conversation'
  if (props.isLoopVar) return 'loop'
  if (isRagVariable.value) return 'rag'
  return 'system'
})

const setIsItemHovering = (value: boolean) => {
  isItemHovering.value = value
}

const handleMouseLeave = () => {
  if (isObj.value || isStructureOutput.value) {
    setTimeout(() => {
      isItemHovering.value = false
    }, 100)
  } else {
    isItemHovering.value = false
  }
}

const setIsChildrenHovering = (value: boolean) => {
  isChildrenHovering.value = value
}

watch(isHovering, (value) => {
  emit('hovering', value)
})

const handleChosen = (e: MouseEvent) => {
  e.stopPropagation()
  if (!props.isSupportFileVar && isFile.value) return

  if (props.isFlat) {
    emit('change', [props.itemData.variable], props.itemData)
  } else if (isSys.value || isEnv.value || isChatVar.value || isRagVariable.value) {
    emit('change', [...props.objPath, ...props.itemData.variable.split('.')], props.itemData)
  } else {
    emit('change', [props.nodeId, ...props.objPath, props.itemData.variable], props.itemData)
  }
}

const handleSelect = (valueSelector: ValueSelector) => {
  emit('change', valueSelector, props.itemData)
}

const noop = () => {}
</script>