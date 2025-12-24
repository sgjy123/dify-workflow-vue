<template>
  <div class="note-node" :class="{ 'selected': selected, 'editing': isEditingTitle || isEditingContent }">
    <div class="note-header">
      <div class="note-icon">📝</div>
      <div
        v-if="!isEditingTitle"
        class="note-title"
        @click="startEditingTitle"
      >
        {{ data.title }}
      </div>
      <input
        v-else
        ref="titleInput"
        v-model="editableTitle"
        class="note-title-input"
        @blur="handleTitleBlur"
        @keydown.enter.stop="handleTitleEnter"
        @keydown.esc="cancelEditingTitle"
      />
    </div>

    <div
      v-if="!isEditingContent"
      class="note-content"
      @click="startEditingContent"
    >
      {{ data.desc }}
    </div>
    <textarea
      v-else
      ref="contentInput"
      v-model="editableContent"
      class="note-content-input"
      @blur="handleContentBlur"
      @keydown.enter.ctrl="handleContentEnter"
      @keydown.esc="cancelEditingContent"
    ></textarea>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'

interface Props {
  id: string
  data: {
    title: string
    desc: string
  }
  selected?: boolean
}

interface Emits {
  (e: 'update', id: string, data: { title: string, desc: string }): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 编辑状态
const isEditingTitle = ref(false)
const isEditingContent = ref(false)
const editableTitle = ref(props.data.title)
const editableContent = ref(props.data.desc)

// 用于聚焦输入框的引用
const titleInput = ref<HTMLInputElement | null>(null)
const contentInput = ref<HTMLTextAreaElement | null>(null)

// 监听 props.data 的变化，同步到 editable 变量
watch(() => props.data, (newData) => {
  if (!isEditingTitle.value) {
    editableTitle.value = newData.title
  }
  if (!isEditingContent.value) {
    editableContent.value = newData.desc
  }
}, { deep: true })

// 开始编辑标题
const startEditingTitle = () => {
  editableTitle.value = props.data.title
  isEditingTitle.value = true
  nextTick(() => {
    titleInput.value?.focus()
    titleInput.value?.select()
  })
}

// 处理标题失去焦点
const handleTitleBlur = () => {
  if (editableTitle.value.trim() !== props.data.title) {
    saveTitle()
  } else {
    isEditingTitle.value = false
  }
}

// 处理标题 Enter 键
const handleTitleEnter = () => {
  titleInput.value?.blur()
}

// 保存标题
const saveTitle = () => {
  emit('update', props.id, {
    title: editableTitle.value.trim() || '无标题',
    desc: props.data.desc
  })
  isEditingTitle.value = false
}

// 取消编辑标题
const cancelEditingTitle = () => {
  editableTitle.value = props.data.title
  isEditingTitle.value = false
}

// 开始编辑内容
const startEditingContent = () => {
  editableContent.value = props.data.desc
  isEditingContent.value = true
  nextTick(() => {
    contentInput.value?.focus()
  })
}

// 处理内容失去焦点
const handleContentBlur = () => {
  if (editableContent.value !== props.data.desc) {
    saveContent()
  } else {
    isEditingContent.value = false
  }
}

// 处理内容 Ctrl+Enter 键
const handleContentEnter = () => {
  contentInput.value?.blur()
}

// 保存内容
const saveContent = () => {
  emit('update', props.id, {
    title: props.data.title,
    desc: editableContent.value
  })
  isEditingContent.value = false
}

// 取消编辑内容
const cancelEditingContent = () => {
  editableContent.value = props.data.desc
  isEditingContent.value = false
}
</script>

<style scoped>
.note-node {
  background: #fef9c3;
  border: 2px solid #fde047;
  border-radius: 8px;
  width: 200px;
  min-height: 100px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.2s;
  position: relative;
}

.note-node:hover {
  border-color: #facc15;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.note-node.selected {
  border-color: #eab308;
  box-shadow: 0 0 0 3px rgba(234, 179, 8, 0.1);
}

.note-node.editing {
  border-color: #eab308;
  box-shadow: 0 0 0 2px rgba(234, 179, 8, 0.2);
}

.note-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  border-bottom: 1px solid #fde047;
}

.note-icon {
  font-size: 18px;
}

.note-title {
  font-weight: 600;
  font-size: 13px;
  color: #713f12;
  flex: 1;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.note-title:hover {
  background-color: rgba(254, 240, 138, 0.3);
}

.note-title-input {
  font-weight: 600;
  font-size: 13px;
  color: #713f12;
  flex: 1;
  background: #fffef7;
  border: 1px solid #facc15;
  border-radius: 4px;
  padding: 2px 4px;
  outline: none;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.note-content {
  padding: 10px;
  font-size: 12px;
  color: #854d0e;
  line-height: 1.5;
  white-space: pre-wrap;
  cursor: pointer;
  min-height: 60px;
  transition: background-color 0.2s;
}

.note-content:hover {
  background-color: rgba(254, 240, 138, 0.2);
}

.note-content-input {
  width: calc(100% - 20px);
  min-height: 60px;
  padding: 10px;
  font-size: 12px;
  color: #854d0e;
  line-height: 1.5;
  background: #fffef7;
  border: 1px solid #facc15;
  border-radius: 4px;
  outline: none;
  resize: vertical;
  font-family: inherit;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 编辑时的视觉提示 */
.note-node.editing::before {
  content: '';
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  border: 1px dashed #facc15;
  border-radius: 10px;
  pointer-events: none;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 0.6;
  }
}
</style>