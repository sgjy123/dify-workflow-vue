<template>
  <div v-if="retry_config?.retry_enabled && (showDefault ||data._retryIndex)" class="mb-1 px-3">
    <div
       :class="[
         'system-xs-medium-uppercase flex items-center justify-between rounded-md border-[0.5px] border-transparent bg-workflow-block-parma-bg px-[5px] py-1 text-text-tertiary',
         isRunning && 'border-state-accent-active bg-state-accent-hover text-text-accent',
         isSuccessful && 'border-state-success-active bg-state-success-hover text-text-success',
         (isException || isFailed) && 'border-state-warning-active bg-state-warning-hover text-text-warning',
       ]"
     >
      <div class="flex items-center">
        <template v-if="showDefault">重试次数: {{ retry_config.max_retries }}
        </template>
        <template v-if="isRunning">
          <RiLoader2Line class="mr-1 h-3.5 w-3.5 animate-spin" />重试中
        </template>
        <template v-if="isSuccessful">
          <RiCheckboxCircleFill class="mr-1 h-3.5 w-3.5" />重试成功
        </template>
        <template v-if="isFailed || isException">
          <RiAlertFill class="mr-1 h-3.5 w-3.5" />重试失败
        </template>
      </div>
      <div v-if="!showDefault && data._retryIndex">
        {{ data._retryIndex }}/{{ data.retry_config?.max_retries }}
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import {
  RiAlertFill,
  RiCheckboxCircleFill,
  RiLoader2Line,
} from '@remixicon/react'
import type { Node } from '@/app/components/workflow/types'
import { NodeRunningStatus } from '@/app/components/workflow/types'

interface Props {
  id: Node['id']
  data: Node['data']
}

const props = defineProps<Props>()

const { retry_config } = props.data
const showSelectedBorder = computed(() =>
  props.data.selected || props.data._isBundled || props.data._isEntering
)

const isRunning = computed(() =>
  props.data._runningStatus === NodeRunningStatus.Running && !showSelectedBorder.value
)
const isSuccessful = computed(() =>
  props.data._runningStatus === NodeRunningStatus.Succeeded && !showSelectedBorder.value
)
const isFailed = computed(() =>
  props.data._runningStatus === NodeRunningStatus.Failed && !showSelectedBorder.value
)
const isException = computed(() =>
  props.data._runningStatus === NodeRunningStatus.Exception && !showSelectedBorder.value
)
const showDefault = computed(() =>
  !isRunning.value && !isSuccessful.value && !isException.value && !isFailed.value
)
</script>