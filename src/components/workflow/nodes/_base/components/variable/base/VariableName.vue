<template>
  <div :class="['system-xs-medium truncate', className]" :title="displayName">
    {{ displayName }}
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { isSystemVar } from '../utils'

interface Props {
  variables: string[]
  className?: string
  notShowFullPath?: boolean
}

const props = defineProps<Props>()

const displayName = computed(() => {
  if (props.notShowFullPath) {
    return props.variables[props.variables.length - 1]
  }

  if (isSystemVar(props.variables)) {
    return props.variables.slice(0).join('.')
  }

  return props.variables.slice(1).join('.')
})
</script>