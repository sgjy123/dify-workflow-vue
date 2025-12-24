<template>
  <div :class="iconClass">
    <Variable02 class="h-3.5 w-3.5 shrink-0" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Variable02 } from '@/components/base/icons/src/vender/solid/development'

interface Props {
  variableCategory?: 'system' | 'environment' | 'conversation' | 'loop' | 'rag'
  isExceptionVariable?: boolean
}

const props = defineProps<Props>()

const iconClass = computed(() => {
  if (props.isExceptionVariable) {
    return 'text-util-colors-orange-dark-orange-dark-600'
  }

  switch (props.variableCategory) {
    case 'system':
      return 'text-util-colors-purple-purple-600'
    case 'environment':
      return 'text-util-colors-teal-teal-600'
    case 'conversation':
      return 'text-util-colors-blue-light-blue-light-600'
    case 'loop':
      return 'text-util-colors-pink-pink-600'
    case 'rag':
      return 'text-util-colors-cyan-cyan-600'
    default:
      return 'text-text-accent'
  }
})
</script>