<!-- components/base/Input.vue -->
<template>
  <div class="input-wrapper">
    <input
      ref="inputRef"
      v-model="inputValue"
      type="text"
      class="input-field"
      :placeholder="placeholder"
    />
    <div v-if="inputValue" class="clear-icon" @click="handleClear">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

const props = defineProps<{
  modelValue: string
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'clear'): void
}>()

const inputRef = ref<HTMLInputElement>()

// 创建一个计算属性来实现 v-model 的双向绑定
const inputValue = computed({
  get() {
    return props.modelValue
  },
  set(value: string) {
    // 当输入框的值改变时，触发 update:modelValue 事件
    emit('update:modelValue', value)
  }
})

const handleClear = () => {
  // 清空时，触发 update:modelValue 事件并传递空字符串
  emit('update:modelValue', '')
  emit('clear')
}

// 自动聚焦
watch(() => props.modelValue, (newVal) => {
  // 当组件首次打开或值被外部改变时聚焦
  if (newVal !== undefined && inputRef.value) {
    setTimeout(() => inputRef.value?.focus(), 0)
  }
}, { immediate: true }) // immediate: true 确保在组件挂载时就执行一次
</script>

<style scoped>
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}
.input-field {
  width: 100%;
  height: 32px;
  padding: 0 32px 0 12px;
  font-size: 14px;
  border: 0.5px solid #e5e7eb;
  border-radius: 6px;
  background: #ffffff;
  outline: none;
}
.input-field:focus {
  border-color: #60a5fa;
}
.clear-icon {
  position: absolute;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  color: #9ca3af;
  cursor: pointer;
  border-radius: 50%;
}
.clear-icon:hover {
  background-color: #e5e7eb;
}
</style>