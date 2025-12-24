<template>
  <div class="control-container">
    <button
      class="control-button"
      :class="{ active: store.controlMode === ControlMode.Pointer }"
      @click="setMode(ControlMode.Pointer)"
      title="选择模式 (V)"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>

    <button
      class="control-button"
      :class="{ active: store.controlMode === ControlMode.Hand }"
      @click="setMode(ControlMode.Hand)"
      title="平移模式 (H)"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M9 11V6a2 2 0 114 0v5m0 0V4a2 2 0 114 0v7m0 0v-1a2 2 0 112 4m-6 4h.01M5 16a2 2 0 012-2h1m0 0V9a2 2 0 114 0v3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useWorkflowStore } from '@/stores/workflow'
import { ControlMode } from '@/types/workflow'

const store = useWorkflowStore()

const setMode = (mode: ControlMode) => {
  store.setControlMode(mode)
}

// 键盘快捷键（可选实现）
// V - 选择模式, H - 平移模式
</script>

<style scoped>
.control-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: white;
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  pointer-events: auto;
}

.control-button {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  color: #6b7280;
  transition: all 0.2s;
}

.control-button:hover {
  background: #f3f4f6;
  color: #111827;
}

.control-button.active {
  background: #dbeafe;
  color: #3b82f6;
}

.control-button svg {
  pointer-events: none;
}
</style>