<template>
  <VariableLabel
    :class="[
      'w-full space-x-[1px] bg-workflow-block-parma-bg px-1 shadow-none',
      className
    ]"
    :variables="variables"
    :node-type="nodeType"
    :node-title="nodeTitle"
    :variable-type="variableType"
    :error-msg="errorMsg"
    :is-exception-variable="isExceptionVariable"
    :not-show-full-path="notShowFullPath"
    @click="onClick"
  >
    <template v-if="rightSlot" #right-slot>
      <slot name="right-slot" />
    </template>
  </VariableLabel>
</template>

<script setup lang="ts">
import VariableLabel from './base/VariableLabel.vue'
import type { VariablePayload } from './types'

interface Props extends VariablePayload {
  className?: string
}

defineProps<Props>()
</script>