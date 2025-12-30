<template>
  <div
    :class="[
      'absolute -top-7 right-0 hidden h-7 pb-1 group-hover:flex',
      data.selected && '!flex',
      open && '!flex',
    ]"
  >
    <div
      class="flex h-6 items-center rounded-lg border-[0.5px] border-components-actionbar-border bg-components-actionbar-bg px-0.5 text-text-tertiary shadow-md backdrop-blur-[5px]"
      @click.stop
    >
      <!-- 运行按钮 -->
      <div
        v-if="canRunBySingle(data.type, isChildNode)"
        class="flex h-5 w-5 cursor-pointer items-center justify-center rounded-md hover:bg-state-base-hover"
        @click="handleRunClick"
      >
        <Stop v-if="isSingleRunning" class="h-3 w-3" />
        <Tooltip v-else :popup-content="'运行此步骤'" :as-child="false">
          <RiPlayLargeLine class="h-3 w-3" />
        </Tooltip>
      </div>

      <!-- 面板操作按钮 -->
      <PanelOperator
        :id="id"
        :data="data"
        :offset="0"
        trigger-class-name="!w-5 !h-5"
        @open-change="handleOpenChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { RiPlayLargeLine } from '@remixicon/react'
import {
  useNodesInteractions,
} from '@/composables'
import type { Node } from '../../../types'
import { NodeRunningStatus } from '../../../types'
import { canRunBySingle } from '../../../utils'
import PanelOperator from './panel-operator'
import { Stop } from '@/app/components/base/icons/src/vender/line/mediaAndDevices'
import Tooltip from '@/app/components/base/tooltip'

interface Props {
  id: Node['id']
  data: Node['data']
}

const props = defineProps<Props>()

const open = ref(false)
const { handleNodeDataUpdate } = useNodeDataUpdate()
const { handleNodeSelect } = useNodesInteractions()
const isSingleRunning = computed(() => props.data._singleRunningStatus === NodeRunningStatus.Running)

const handleOpenChange = (newOpen: boolean) => {
  open.value = newOpen
}

const isChildNode = computed(() => !!(props.data.isInIteration || props.data.isInLoop))

const handleRunClick = () => {
  const nextData: Record<string, any> = {
    _isSingleRun: !isSingleRunning.value,
  }
  if (isSingleRunning.value)
    nextData._singleRunningStatus = undefined

  handleNodeDataUpdate({
    id: props.id,
    data: nextData,
  })
  handleNodeSelect(props.id)
}
</script>