<template>
  <div class="flex items-center gap-2 rounded-md bg-gray-50 px-2 py-1">
    <span class="system-xs-regular text-text-tertiary font-mono truncate max-w-[180px]">
      {{ content }}
    </span>
    <button
      class="copy-btn flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors hover:bg-gray-200"
      :class="copied ? 'text-green-600' : 'text-gray-600'"
      @click="handleCopy"
    >
      <CheckIcon v-if="copied" class="h-3 w-3" />
      <CopyIcon v-else class="h-3 w-3" />
      {{ copied ? '已复制' : '复制' }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  content: string
}

const props = defineProps<Props>()
const copied = ref(false)

const handleCopy = async () => {
  try {
    await navigator.clipboard.writeText(props.content)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  }
  catch (error) {
    console.error('复制失败:', error)
  }
}
</script>

<script lang="ts">
// 简单的图标组件
import { defineComponent, h } from 'vue'

export const CopyIcon = defineComponent({
  name: 'CopyIcon',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      [
        h('rect', { x: '9', y: '9', width: '13', height: '13', rx: '2', ry: '2' }),
        h('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }),
      ]
    )
  },
})

export const CheckIcon = defineComponent({
  name: 'CheckIcon',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      [h('polyline', { points: '20 6 9 17 4 12' })]
    )
  },
})
</script>

<style scoped>
.copy-btn {
  white-space: nowrap;
}
</style>