<template>
  <div
    :ref="ref"
    :class="[
      'inline-flex h-6 max-w-full items-center space-x-0.5 rounded-md border-[0.5px] border-components-panel-border-subtle bg-components-badge-white-to-dark px-1.5 shadow-xs',
      className
    ]"
    @click="onClick"
  >
    <VariableNodeLabel :node-type="nodeType" :node-title="nodeTitle" />
    <template v-if="notShowFullPath">
      <RiMoreLine class="h-3 w-3 shrink-0 text-text-secondary" />
      <div class="system-xs-regular shrink-0 text-divider-deep">/</div>
    </template>
    <VariableIcon :variables="variables" :class="varColorClassName" />
    <VariableName :variables="variables" :class="varColorClassName" :not-show-full-path="notShowFullPath" />
    <div v-if="variableType" class="system-xs-regular shrink-0 text-text-tertiary">
      {{ capitalize(variableType) }}
    </div>
    <Tooltip v-if="errorMsg" :popup-content="errorMsg" as-child>
      <RiErrorWarningFill class="h-3 w-3 shrink-0 text-text-destructive" />
    </Tooltip>
    <slot name="right-slot" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { capitalize } from 'lodash-es'
import { RiErrorWarningFill, RiMoreLine } from '@remixicon/react'
import type { VariablePayload } from '../types'
import { useVarColor } from '../hooks/useVarColor'
import VariableNodeLabel from './VariableNodeLabel.vue'
import VariableIcon from './VariableIcon.vue'
import VariableName from './VariableName.vue'
import Tooltip from '@/components/base/tooltip/Tooltip.vue'

interface Props extends VariablePayload {}

const props = defineProps<Props>()

const varColorClassName = useVarColor(props.variables, props.isExceptionVariable)
</script>