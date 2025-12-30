<template>
  <g>
    <defs v-if="linearGradientId">
      <linearGradient
        :id="linearGradientId"
        gradientUnits="userSpaceOnUse"
        :x1="sourceX"
        :y1="sourceY"
        :x2="targetX"
        :y2="targetY"
      >
        <stop
          offset="0%"
          :style="{
            stopColor: getEdgeColor(_sourceRunningStatus),
            stopOpacity: 1,
          }"
        />
        <stop
          offset="100%"
          :style="{
            stopColor: getEdgeColor(_targetRunningStatus),
            stopOpacity: 1,
          }"
        />
      </linearGradient>
    </defs>

    <BaseEdge
      :id="id"
      :path="edgePath"
      :marker-end="markerEnd"
      :style="edgeStyle"
    />

    <EdgeLabelRenderer>
      <div
        :class="[
          'nopan nodrag',
          'edge-button-container',
          { 'hidden': !data?._hovering && !open },
          data?.isInIteration && `z-[${ITERATION_CHILDREN_Z_INDEX}]`,
          data?.isInLoop && `z-[${LOOP_CHILDREN_Z_INDEX}]`
        ]"
        :style="{
          position: 'absolute',
          transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
          pointerEvents: 'all',
        }"
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
      >
        <div class="edge-button" @click.stop="toggleOpen">
          <span>+</span>
        </div>

        <div v-if="open" class="block-selector-popup">
          <div class="block-option" @click.stop="handleInsert('LLM')">🤖 LLM</div>
          <div class="block-option" @click.stop="handleInsert('Code')">💻 Code</div>
          <div class="block-option" @click.stop="handleInsert('Tool')">🔧 Tool</div>
        </div>
      </div>
    </EdgeLabelRenderer>
  </g>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps, Position } from '@vue-flow/core'
import { BlockEnum } from '@/types/workflow'

// 定义节点运行状态枚举
enum NodeRunningStatus {
  Waiting = 'waiting',
  Running = 'running',
  Succeeded = 'succeeded',
  Failed = 'failed',
  Exception = 'exception',
}

const ITERATION_CHILDREN_Z_INDEX = 1000
const LOOP_CHILDREN_Z_INDEX = 1001

interface Props extends EdgeProps {
  id: string
  sourceX: number
  sourceY: number
  targetX: number
  targetY: number
  sourcePosition: Position
  targetPosition: Position
  data?: {
    _sourceRunningStatus?: NodeRunningStatus
    _targetRunningStatus?: NodeRunningStatus
    _connectedNodeIsHovering?: boolean
    _dimmed?: boolean
    _waitingRun?: boolean
    _isTemp?: boolean
    _hovering?: boolean
    isInIteration?: boolean
    isInLoop?: boolean
    sourceType?: BlockEnum
    targetType?: BlockEnum
  }
}

const props = defineProps<Props>()
const emit = defineEmits(['insert-node'])

// 控制选择器打开状态
const open = ref(false)

// 提取数据以便于计算属性使用
const _sourceRunningStatus = computed(() => props.data?._sourceRunningStatus)
const _targetRunningStatus = computed(() => props.data?._targetRunningStatus)

/**
 * 👇 核心修复：使用 computed 包装路径计算逻辑
 * 只有这样，当 sourceX/Y 或 targetX/Y 变化时，edgePath 才会重新计算
 */
const pathData = computed(() => {
  // 调试信息
  console.log('Source X:', props.sourceX, 'Target X:', props.targetX)
  console.log('Source Y:', props.sourceY, 'Target Y:', props.targetY)

  return getBezierPath({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    sourcePosition: Position.Right,
    targetX: props.targetX,
    targetY: props.targetY,
    targetPosition: Position.Left,
    curvature: 0.16,
  })
})

const edgePath = computed(() => pathData.value[0])
const labelX = computed(() => pathData.value[1])
const labelY = computed(() => pathData.value[2])

// 计算是否需要使用渐变
const linearGradientId = computed(() => {
  const s = _sourceRunningStatus.value
  const t = _targetRunningStatus.value

  const isSourceFinished = s === NodeRunningStatus.Succeeded || s === NodeRunningStatus.Failed || s === NodeRunningStatus.Exception
  const isTargetActive = t === NodeRunningStatus.Succeeded || t === NodeRunningStatus.Failed || t === NodeRunningStatus.Exception || t === NodeRunningStatus.Running

  return (isSourceFinished && isTargetActive) ? props.id : null
})

// 获取边颜色函数
const getEdgeColor = (status?: NodeRunningStatus) => {
  if (status === NodeRunningStatus.Running) return '#2970FF'
  if (status === NodeRunningStatus.Succeeded) return '#00C896'
  if (status === NodeRunningStatus.Failed || status === NodeRunningStatus.Exception) return '#F04438'
  return '#D0D5DD'
}

// 边的样式
const edgeStyle = computed(() => {
  let stroke = '#D0D5DD'

  if (props.selected) {
    stroke = getEdgeColor(NodeRunningStatus.Running)
  } else if (linearGradientId.value) {
    stroke = `url(#${linearGradientId.value})`
  } else if (props.data?._connectedNodeIsHovering) {
    stroke = getEdgeColor(NodeRunningStatus.Running)
  }

  return {
    stroke,
    strokeWidth: 2,
    opacity: props.data?._dimmed ? 0.3 : (props.data?._waitingRun ? 0.7 : 1),
    strokeDasharray: props.data?._isTemp ? '8 8' : undefined,
  }
})

// 事件处理
const handleMouseEnter = () => { if (props.data) props.data._hovering = true }
const handleMouseLeave = () => { if (props.data) props.data._hovering = false }
const toggleOpen = () => { open.value = !open.value }

const handleInsert = (nodeType: string) => {
  open.value = false
  emit('insert-node', {
    source: props.source,
    target: props.target,
    nodeType
  })
}
</script>

<style scoped>
/* 保持原有样式不变 */
.edge-button-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.edge-button {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #ffffff;
  border: 2px solid #2970FF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  color: #2970FF;
  font-weight: bold;
}
.edge-button:hover {
  transform: scale(1.2);
  background-color: #2970FF;
  color: white;
}
.block-selector-popup {
  position: absolute;
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 4px;
  z-index: 1000;
  min-width: 120px;
}
.block-option {
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.2s;
}
.block-option:hover {
  background-color: #f3f4f6;
}
.nodrag { pointer-events: all; }
.nopan { cursor: default; }
.hidden { display: none; }
</style>
