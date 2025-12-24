<template>
  <div>
    <div v-if="!hideSearch" :class="['var-search-input-wrapper mx-2 mb-2 mt-2', searchBoxClassName]" @click.stop>
      <Input
        v-model="searchText"
        class="var-search-input"
        :show-left-icon="true"
        :show-clear-icon="true"
        :placeholder="t('workflow.common.searchVar') || ''"
        :auto-focus="autoFocus"
        @keydown="handleKeyDown"
        @clear="searchText = ''"
        @blur="onBlur"
      />
    </div>
    <div v-if="!hideSearch" class="relative left-[-4px] h-[0.5px] bg-black/5" style="width: calc(100% + 8px)" />

    <div v-if="filteredVars.length > 0" :class="['max-h-[85vh] overflow-y-auto', maxHeightClass]">
      <div v-for="(item, i) in filteredVars" :key="i" :class="[!item.isFlat && 'mt-3', i === 0 && item.isFlat && 'mt-2']">
        <div
          v-if="!item.isFlat"
          class="system-xs-medium-uppercase truncate px-3 leading-[22px] text-text-tertiary"
          :title="item.title"
        >
          {{ item.title }}
        </div>
        <VarItem
          v-for="(v, j) in item.vars"
          :key="j"
          :title="item.title"
          :node-id="item.nodeId"
          :obj-path="[]"
          :item-data="v"
          :item-width="itemWidth"
          :is-support-file-var="isSupportFileVar"
          :is-exception="v.isException"
          :is-loop-var="item.isLoop"
          :is-flat="item.isFlat"
          :z-index="zIndex"
          :prefer-schema-type="preferSchemaType"
          @change="onChange"
        />
        <div
          v-if="item.isFlat && !filteredVars[i + 1]?.isFlat && !!filteredVars.find(item => !item.isFlat)"
          class="relative mt-[14px] flex items-center space-x-1"
        >
          <div class="h-0 w-3 shrink-0 border border-divider-subtle" />
          <div class="system-2xs-semibold-uppercase text-text-tertiary">{{ t('workflow.debug.lastOutput') }}</div>
          <div class="h-0 shrink-0 grow border border-divider-subtle" />
        </div>
      </div>
    </div>
    <div v-else class="mt-2 pl-3 text-xs font-medium uppercase leading-[18px] text-gray-500">
      {{ t('workflow.common.noVar') }}
    </div>

    <ManageInputField v-if="showManageInputField" @manage="onManageInputField || noop" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { NodeOutPutVar, ValueSelector, Var } from '@/components/workflow/types'
import { checkKeys } from '@/utils/var'
import { isSpecialVar } from './utils'
import Input from '@/components/base/input/Input.vue'
import VarItem from './VarItem.vue'
import ManageInputField from './ManageInputField.vue'

interface Props {
  hideSearch?: boolean
  searchBoxClassName?: string
  vars: NodeOutPutVar[]
  isSupportFileVar?: boolean
  itemWidth?: number
  maxHeightClass?: string
  zIndex?: number
  showManageInputField?: boolean
  autoFocus?: boolean
  preferSchemaType?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  hideSearch: false,
  isSupportFileVar: false,
  autoFocus: true,
  preferSchemaType: false,
})

const emit = defineEmits<{
  change: [valueSelector: ValueSelector, item: Var]
  close?: []
  blur?: []
}>()

const { t } = useI18n()
const searchText = ref('')

const filteredVars = computed(() => {
  return props.vars
    .filter((v) => {
      const children = v.vars.filter(v => checkKeys([v.variable], false).isValid || isSpecialVar(v.variable.split('.')[0]))
      return children.length > 0
    })
    .filter((node) => {
      if (!searchText.value) return node
      const children = node.vars.filter((v) => {
        const searchTextLower = searchText.value.toLowerCase()
        return v.variable.toLowerCase().includes(searchTextLower) || node.title.toLowerCase().includes(searchTextLower)
      })
      return children.length > 0
    })
    .map((node) => {
      let vars = node.vars.filter(v => checkKeys([v.variable], false).isValid || isSpecialVar(v.variable.split('.')[0]))
      if (searchText.value) {
        const searchTextLower = searchText.value.toLowerCase()
        if (!node.title.toLowerCase().includes(searchTextLower))
          vars = vars.filter(v => v.variable.toLowerCase().includes(searchText.value.toLowerCase()))
      }

      return {
        ...node,
        vars,
      }
    })
})

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    e.preventDefault()
    emit('close')
  }
}

const onChange = (valueSelector: ValueSelector, item: Var) => {
  emit('change', valueSelector, item)
}

const onBlur = () => {
  emit('blur')
}

const onManageInputField = () => {
  // 实现管理输入字段逻辑
}

const noop = () => {}
</script>