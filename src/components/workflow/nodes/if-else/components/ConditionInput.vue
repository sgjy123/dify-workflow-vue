<template>
  <div class="relative">
    <textarea
      ref="textareaRef"
      :value="modelValue"
      :disabled="disabled"
      :placeholder="t('workflow.nodes.ifElse.enterValue')"
      class="system-sm-regular block w-full resize-none rounded-lg border-0 bg-transparent px-0 py-0 text-text-primary placeholder:text-components-input-text-placeholder focus:outline-none focus:ring-0"
      :rows="1"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
    />
    <VarReferencePicker
      v-if="showVarPicker"
      :nodes-output-vars="nodesOutputVars"
      :available-nodes="availableNodes"
      :position="varPickerPosition"
      @select="handleVarSelect"
      @close="showVarPicker = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Node, NodeOutPutVar, ValueSelector, Var } from '@/components/workflow/types'
import VarReferencePicker from './VarReferencePicker.vue'

interface Props {
  value?: string
  disabled?: boolean
  nodesOutputVars: NodeOutPutVar[]
  availableNodes: Node[]
}

const props = withDefaults(defineProps<Props>(), {
  value: '',
  disabled: false,
})

const emit = defineEmits<{
  change: [value: string]
}>()

const { t } = useI18n()
const textareaRef = ref<HTMLTextAreaElement>()
const modelValue = ref(props.value)
const showVarPicker = ref(false)
const varPickerPosition = ref({ top: 0, left: 0 })

watch(() => props.value, (val) => {
  modelValue.value = val
})

const handleInput = (e: Event) => {
  const target = e.target as HTMLTextAreaElement
  modelValue.value = target.value
  emit('change', target.value)
  autoResize()

  // 检测是否输入了变量引用触发符
  const text = target.value
  const cursorPos = target.selectionStart
  const textBeforeCursor = text.substring(0, cursorPos)

  if (textBeforeCursor.endsWith('{{')) {
    showVarPicker.value = true
    updateVarPickerPosition()
  }
}

const handleFocus = () => {
  // 可以在这里添加聚焦逻辑
}

const handleBlur = () => {
  setTimeout(() => {
    showVarPicker.value = false
  }, 200)
}

const handleVarSelect = (valueSelector: ValueSelector, varItem: Var) => {
  const textarea = textareaRef.value
  if (!textarea) return

  const cursorPos = textarea.selectionStart
  const text = textarea.value
  const beforeCursor = text.substring(0, cursorPos - 2) // 去掉 {{
  const afterCursor = text.substring(cursorPos)

  const varPath = valueSelector.join('.')
  const newValue = `${beforeCursor}{{${varPath}}}${afterCursor}`

  modelValue.value = newValue
  emit('change', newValue)
  showVarPicker.value = false

  nextTick(() => {
    const newCursorPos = beforeCursor.length + varPath.length + 4 // 4 = {{ }}
    textarea.setSelectionRange(newCursorPos, newCursorPos)
    textarea.focus()
  })
}

const autoResize = () => {
  const textarea = textareaRef.value
  if (!textarea) return

  textarea.style.height = 'auto'
  textarea.style.height = `${textarea.scrollHeight}px`
}

const updateVarPickerPosition = () => {
  const textarea = textareaRef.value
  if (!textarea) return

  const rect = textarea.getBoundingClientRect()
  varPickerPosition.value = {
    top: rect.bottom,
    left: rect.left,
  }
}
</script>