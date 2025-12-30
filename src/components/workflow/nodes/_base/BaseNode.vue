<template>
  <div
    ref="nodeRef"
    :class="[
      'relative flex rounded-2xl border',
      showSelectedBorder ? 'border-components-option-card-option-selected-border' : 'border-transparent',
      data._waitingRun && 'opacity-70',
      data._dimmed && 'opacity-30',
    ]"
    :style="{
      width: (data.type === BlockEnum.Iteration || data.type === BlockEnum.Loop) ? `${data.width}px` : 'auto',
      height: (data.type === BlockEnum.Iteration || data.type === BlockEnum.Loop) ? `${data.height}px` : 'auto',
    }"
  >
    <!-- DataSource 标签 -->
    <div
      v-if="data.type === BlockEnum.DataSource"
      class="absolute inset-[-2px] top-[-22px] z-[-1] rounded-[18px] bg-node-data-source-bg p-0.5 backdrop-blur-[6px]"
    >
      <div class="system-2xs-semibold-uppercase flex h-5 items-center px-2.5 text-text-tertiary">
        数据源
      </div>
    </div>

    <!-- 主节点容器 -->
    <div
      :class="[
        'group relative pb-1 shadow-xs',
        'rounded-[15px] border border-transparent',
        (data.type !== BlockEnum.Iteration && data.type !== BlockEnum.Loop) && 'w-[240px] bg-workflow-block-bg',
        (data.type === BlockEnum.Iteration || data.type === BlockEnum.Loop) && 'flex h-full w-full flex-col border-workflow-block-border bg-workflow-block-bg-transparent',
        !data._runningStatus && 'hover:shadow-lg',
        showRunningBorder && '!border-state-accent-solid',
        showSuccessBorder && '!border-state-success-solid',
        showFailedBorder && '!border-state-destructive-solid',
        showExceptionBorder && '!border-state-warning-solid',
        data._isBundled && '!shadow-lg',
      ]"
    >
      <!-- 添加变量弹窗 -->
      <AddVariablePopupWithPosition
        v-if="data._showAddVariablePopup"
        :node-id="id"
        :node-data="data"
      />

      <!-- 节点尺寸调整器 -->
      <NodeResizer
        v-if="data.type === BlockEnum.Iteration || data.type === BlockEnum.Loop"
        :node-id="id"
        :node-data="data"
      />

      <!-- 目标连接点 -->
      <NodeTargetHandle
        v-if="!data._isCandidate"
        :id="id"
        :data="data"
        handle-id="target"
        handle-class-name="!top-4 !-left-[9px] !translate-y-0"
      />

      <!-- 源连接点 -->
      <NodeSourceHandle
        v-if="data.type !== BlockEnum.IfElse && data.type !== BlockEnum.QuestionClassifier && !data._isCandidate"
        :id="id"
        :data="data"
        handle-id="source"
        handle-class-name="!top-4 !-right-[9px] !translate-y-0"
      />

      <!-- 节点控制按钮 -->
      <NodeControl
        v-if="!data._runningStatus && !nodesReadOnly && !data._isCandidate"
        :id="id"
        :data="data"
      />

      <!-- 节点头部 -->
      <div
        :class="[
          'flex items-center rounded-t-2xl px-3 pb-2 pt-3',
          (data.type === BlockEnum.Iteration || data.type === BlockEnum.Loop) && 'bg-transparent',
        ]"
      >
        <BlockIcon
          class="mr-2 shrink-0"
          :type="data.type"
          size="md"
          :tool-icon="toolIcon"
        />

        <div
          :title="data.title"
          class="system-sm-semibold-uppercase mr-1 flex grow items-center truncate text-text-primary"
        >
          <div>{{ data.title }}</div>

          <!-- Iteration 并行模式标记 -->
          <Tooltip
            v-if="data.type === BlockEnum.Iteration && (data as IterationNodeType).is_parallel"
            :popup-content="parallelModeTooltip"
          >
            <div class="system-2xs-medium-uppercase ml-1 flex items-center justify-center rounded-[5px] border-[1px] border-text-warning px-[5px] py-[3px] text-text-warning">
              并行
            </div>
          </Tooltip>
        </div>

        <!-- Iteration 进度 -->
        <div
          v-if="data._iterationLength && data._iterationIndex && data._runningStatus === NodeRunningStatus.Running"
          class="mr-1.5 text-xs font-medium text-text-accent"
        >
          {{ data._iterationIndex > data._iterationLength ? data._iterationLength : data._iterationIndex }}/{{ data._iterationLength }}
        </div>

        <!-- Loop 索引 -->
        <div
          v-if="data.type === BlockEnum.Loop && data._loopIndex && loopIndexText"
          :class="[
            'system-xs-medium mr-2 text-text-tertiary',
            data._runningStatus === NodeRunningStatus.Running && 'text-text-accent',
          ]"
        >
          {{ loopIndexText }}
        </div>

        <!-- 运行状态图标 -->
        <RiLoader2Line
          v-if="isLoading"
          class="h-3.5 w-3.5 animate-spin text-text-accent"
        />
        <RiCheckboxCircleFill
          v-if="!isLoading && (data._runningStatus === NodeRunningStatus.Succeeded || hasVarValue)"
          class="h-3.5 w-3.5 text-text-success"
        />
        <RiErrorWarningFill
          v-if="data._runningStatus === NodeRunningStatus.Failed"
          class="h-3.5 w-3.5 text-text-destructive"
        />
        <RiAlertFill
          v-if="data._runningStatus === NodeRunningStatus.Exception"
          class="h-3.5 w-3.5 text-text-warning-secondary"
        />
      </div>

      <!-- 节点内容 -->
      <div
        v-if="data.type !== BlockEnum.Iteration && data.type !== BlockEnum.Loop"
      >
        <slot :id="id" :data="data" />
      </div>
      <div
        v-else
        class="grow pb-1 pl-1 pr-1"
      >
        <slot :id="id" :data="data" />
      </div>

      <!-- 重试配置 -->
      <RetryOnNode
        v-if="hasRetryNode(data.type)"
        :id="id"
        :data="data"
      />

      <!-- 错误处理 -->
      <ErrorHandleOnNode
        v-if="hasErrorHandleNode(data.type)"
        :id="id"
        :data="data"
      />

      <!-- 节点描述 -->
      <div
        v-if="data.desc && data.type !== BlockEnum.Iteration && data.type !== BlockEnum.Loop"
        class="system-xs-regular whitespace-pre-line break-words px-3 pb-2 pt-1 text-text-tertiary"
      >
        {{ data.desc }}
      </div>

      <!-- MCP Tool 的 Copy ID -->
      <div
        v-if="data.type === BlockEnum.Tool && data.provider_type === ToolTypeEnum.MCP"
        class="px-3 pb-2"
      >
        <CopyID :content="data.provider_id || ''" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import {
  RiAlertFill,
  RiCheckboxCircleFill,
  RiErrorWarningFill,
  RiLoader2Line,
} from '@remixicon/react'
import type { NodeProps } from '../../types'
import {
  BlockEnum,
  NodeRunningStatus,
} from '../../types'
import {
  useNodesReadOnly,
  useToolIcon,
} from '../../composables'
import {
  hasErrorHandleNode,
  hasRetryNode,
} from '../../utils'
import { useNodeIterationInteractions } from '../iteration/use-interactions'
import { useNodeLoopInteractions } from '../loop/use-interactions'
import type { IterationNodeType } from '../iteration/types'
import CopyID from './components/copy-id'
import {
  NodeSourceHandle,
  NodeTargetHandle,
} from './components/node-handle'
import NodeResizer from './components/node-resizer'
import NodeControl from './components/node-control'
import ErrorHandleOnNode from './components/error-handle/error-handle-on-node'
import RetryOnNode from './components/retry/retry-on-node'
import AddVariablePopupWithPosition from './components/add-variable-popup-with-position'
import BlockIcon from '@/app/components/workflow/block-icon'
import Tooltip from '@/app/components/base/tooltip'
import useInspectVarsCrud from '../../composables/use-inspect-vars-crud'
import { ToolTypeEnum } from '../../block-selector/types'

interface Props {
  id: NodeProps['id']
  data: NodeProps['data']
}

const props = defineProps<Props>()

const nodeRef = ref<HTMLDivElement | null>(null)
const { nodesReadOnly } = useNodesReadOnly()
const { handleNodeIterationChildSizeChange } = useNodeIterationInteractions()
const { handleNodeLoopChildSizeChange } = useNodeLoopInteractions()
const toolIcon = useToolIcon(props.data)

// ResizeObserver for Iteration
let iterationResizeObserver: ResizeObserver | null = null
watch(
  () => [props.data.isInIteration, props.data.selected, nodeRef.value],
  () => {
    if (iterationResizeObserver) {
      iterationResizeObserver.disconnect()
      iterationResizeObserver = null
    }

    if (nodeRef.value && props.data.selected && props.data.isInIteration) {
      iterationResizeObserver = new ResizeObserver(() => {
        handleNodeIterationChildSizeChange(props.id)
      })
      iterationResizeObserver.observe(nodeRef.value)
    }
  },
  { immediate: true }
)

// ResizeObserver for Loop
let loopResizeObserver: ResizeObserver | null = null
watch(
  () => [props.data.isInLoop, props.data.selected, nodeRef.value],
  () => {
    if (loopResizeObserver) {
      loopResizeObserver.disconnect()
      loopResizeObserver = null
    }

    if (nodeRef.value && props.data.selected && props.data.isInLoop) {
      loopResizeObserver = new ResizeObserver(() => {
        handleNodeLoopChildSizeChange(props.id)
      })
      loopResizeObserver.observe(nodeRef.value)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  if (iterationResizeObserver) {
    iterationResizeObserver.disconnect()
  }
  if (loopResizeObserver) {
    loopResizeObserver.disconnect()
  }
})

const { hasNodeInspectVars } = useInspectVarsCrud()
const isLoading = computed(() =>
  props.data._runningStatus === NodeRunningStatus.Running ||
  props.data._singleRunningStatus === NodeRunningStatus.Running
)
const hasVarValue = computed(() => hasNodeInspectVars(props.id))
const showSelectedBorder = computed(() =>
  props.data.selected || props.data._isBundled || props.data._isEntering
)

const showRunningBorder = computed(() =>
  props.data._runningStatus === NodeRunningStatus.Running && !showSelectedBorder.value
)
const showSuccessBorder = computed(() =>
  (props.data._runningStatus === NodeRunningStatus.Succeeded || hasVarValue.value) && !showSelectedBorder.value
)
const showFailedBorder = computed(() =>
  props.data._runningStatus === NodeRunningStatus.Failed && !showSelectedBorder.value
)
const showExceptionBorder = computed(() =>
  props.data._runningStatus === NodeRunningStatus.Exception && !showSelectedBorder.value
)

const loopIndexText = computed(() => {
  if (!props.data._loopIndex) return ''

  if (props.data._runningStatus === NodeRunningStatus.Running)
    return `当前循环次数: ${props.data._loopIndex}`
  if (props.data._runningStatus === NodeRunningStatus.Succeeded || props.data._runningStatus === NodeRunningStatus.Failed)
    return `总循环次数: ${props.data._loopIndex}`

  return ''
})

const parallelModeTooltip = computed(() => ({
  title: '并行模式已启用',
  content: '并行模式说明',
}))
</script>