<!-- @/views/WorkflowCanvas.vue -->

<template>
  <div ref="workflowContainerRef" class="workflow-container">
    <!-- 左侧控制按钮 -->
    <div class="control-panel">
      <Control />
    </div>

    <!-- 画布右键菜单 -->
    <PanelContextmenu />
    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      :node-types="nodeTypes"
      :edge-types="edgeTypes"
      :default-viewport="defaultViewport"
      :pan-on-drag="isPanOnDrag"
      :zoom-on-scroll="true"
      :zoom-on-pinch="true"
      :zoom-on-double-click="true"
      :nodes-draggable="!store.nodesReadOnly"
      :nodes-connectable="!store.nodesReadOnly"
      :min-zoom="0.25"
      @node-drag-start="handleNodeDragStart"
      @node-drag="handleNodeDrag"
      @node-drag-stop="handleNodeDragStop"
      @node-click="handleNodeClick"
      @node-context-menu="handleNodeContextMenu"
      @connect="(params) => addEdges([handleConnect(params)])"
      @connect-start="handleConnectStart"
      @connect-end="handleConnectEnd"
      @edge-mouse-enter="handleEdgeEnter"
      @edge-mouse-leave="handleEdgeLeave"
      @edge-click="handleEdgeClick"
      @edge-context-menu="handleEdgeContextMenu"
      @pane-context-menu="handlePaneContextMenu"
      @selection-start="handleSelectionStart"
      @selection-change="handleSelectionChange"
      @selection-drag="handleSelectionDrag"
      @selection-context-menu="handleSelectionContextMenu"
      @node-update="handleNodeUpdate"
    >
      <Background
        :gap="14"
        :size="2"
        pattern-color="#e5e7eb"
      />
      <template #node-custom="nodeProps">
      <component
        :is="getNodeComponent(nodeProps.data.type)"
        v-bind="nodeProps"
      />
    </template>
    </VueFlow>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, markRaw } from 'vue'
import { VueFlow, useVueFlow} from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import type { Node, Edge } from '@/types/workflow'
import { ControlMode, BlockEnum } from '@/types/workflow'
import { CUSTOM_NODE, CUSTOM_EDGE } from '@/constants'
import { useWorkflowStore } from '@/stores/workflow'
import CustomNode from '@/components/nodes/CustomNode.vue'
import NoteNode from '@/components/nodes/NoteNode.vue'
import CustomEdge from '@/components/edges/CustomEdge.vue'
import Control from '@/components/operator/Control.vue'
import IfElseNode from '@/components/workflow/nodes/if-else/IfElseNode.vue'
import PanelContextmenu from '@/components/workflow/PanelContextmenu.vue'
import {
  useNodeInteractions,
  useEdgesInteractions,
  usePanelInteractions,
  useSelectionInteractions
} from '@/composables/useNodeInteractions'
import { useKeyboard } from '@/composables/useKeyboard'

const handleConnect = (params: Connection) => {
  debugger
  const sourceNode = nodes.value.find(n => n.id === params.source)
  const targetNode = nodes.value.find(n => n.id === params.target)

  // ✅ 特殊处理 If-Else 节点的多分支
  if (sourceNode?.data.type === BlockEnum.IfElse) {
    const sourceHandle = params.sourceHandle

    // 确定是哪个分支
    const branch = sourceNode.data._targetBranches?.find(
      b => b.id === sourceHandle
    )
    console.log(params,'params----');
    const newEdge = {
      id: `e${params.source}-${params.target}`,
      source: params.source,
      target: params.target,
      sourceHandle: params.sourceHandle,
      targetHandle: params.targetHandle,
      label: branch?.name || '',
      type: 'custom', // 使用自定义边类型
      data: {
        branchName: branch?.name,
      },
    }

    // 更新目标节点的 _connectedTargetHandleIds
    if (targetNode) {
      if (!targetNode.data._connectedTargetHandleIds) {
        targetNode.data._connectedTargetHandleIds = []
      }
      targetNode.data._connectedTargetHandleIds.push(params.targetHandle)
    }

    // 更新源节点的 _connectedSourceHandleIds
    if (sourceNode) {
      if (!sourceNode.data._connectedSourceHandleIds) {
        sourceNode.data._connectedSourceHandleIds = []
      }
      sourceNode.data._connectedSourceHandleIds.push(params.sourceHandle)
    }

    addEdges([newEdge])
    console.log('✅ If-Else 分支连接:', newEdge)
  } else {
    // 普通节点连接
    const newEdge = {
      id: `e${params.source}-${params.target}`,
      source: params.source,
      target: params.target,
      sourceHandle: params.sourceHandle,
      targetHandle: params.targetHandle,
    }

    // 更新目标节点的 _connectedTargetHandleIds
    if (targetNode) {
      if (!targetNode.data._connectedTargetHandleIds) {
        targetNode.data._connectedTargetHandleIds = []
      }
      targetNode.data._connectedTargetHandleIds.push(params.targetHandle)
    }

    // 更新源节点的 _connectedSourceHandleIds
    if (sourceNode) {
      if (!sourceNode.data._connectedSourceHandleIds) {
        sourceNode.data._connectedSourceHandleIds = []
      }
      sourceNode.data._connectedSourceHandleIds.push(params.sourceHandle)
    }

    addEdges([newEdge])
  }
}

const nodeComponentMap = {

  [BlockEnum.IfElse]: IfElseNode,
  [BlockEnum.Start]: CustomNode, // 添加这行
  [BlockEnum.LLM]: CustomNode,   // 添加这行
  // ... 其他节点映射
}
const getNodeComponent = (nodeType: BlockEnum) => {
  const component = nodeComponentMap[nodeType]

  if (!component) {
    console.error('❌ 未找到组件，使用默认节点')
    return CustomNode
  }

  return component
}


// Node types
const nodeTypes = {
  [CUSTOM_NODE]: markRaw(CustomNode),
  'note': markRaw(NoteNode)
}

// Edge types
const edgeTypes = {
  [CUSTOM_EDGE]: markRaw(CustomEdge)
}

const store = useWorkflowStore()
const workflowContainerRef = ref<HTMLDivElement>()
const { findNode, addNodes, addEdges, removeEdges } = useVueFlow()

// 使用交互 composables
const {
  handleNodeDragStart,
  handleNodeDrag,
  handleNodeDragStop,
  handleNodeClick,
  handleNodeContextMenu,
  handleConnectStart,
  handleConnectEnd,
} = useNodeInteractions()

const {
  handleEdgeEnter,
  handleEdgeLeave,
  handleEdgeClick,
  handleEdgeContextMenu,
} = useEdgesInteractions()

const {
  handlePaneContextMenu,
} = usePanelInteractions()

const {
  handleSelectionStart,
  handleSelectionChange,
  handleSelectionDrag,
  handleSelectionContextMenu,
} = useSelectionInteractions()

// 👇--- 添加这个函数 ---👇
// 处理节点数据更新
const handleNodeUpdate = (nodeId: string, newData: { title: string, desc: string }) => {
  const nodeIndex = nodes.value.findIndex(node => node.id === nodeId)
  if (nodeIndex !== -1) {
    // 更新节点数据
    nodes.value[nodeIndex].data = {
      ...nodes.value[nodeIndex].data,
      ...newData
    }

    // 如果需要，可以在这里添加保存到后端的逻辑
    // store.updateNodeData(nodeId, newData)
  }
}

// 启用键盘快捷键
useKeyboard({
  nodes: () => nodes.value,
  edges: () => edges.value
})

// 初始视口
const defaultViewport = { x: 0, y: 0, zoom: 1 }

// 根据控制模式决定是否可以拖动画布
const isPanOnDrag = computed(() => store.controlMode === ControlMode.Hand)

// 初始节点数据
const nodes = ref<Node[]>([
  {
    id: '1',
    type: CUSTOM_NODE,
    position: { x: 100, y: 100 },
    data: {
      title: '开始',
      desc: '工作流开始节点',
      type: BlockEnum.Start
    }
  },
  {
    id: '2',
    type: CUSTOM_NODE,
    position: { x: 400, y: 100 },
    data: {
      title: 'LLM',
      desc: '大模型',
      type: BlockEnum.LLM
    }
  },
  {
    id: '3',
    type: 'note',
    position: { x: 250, y: 250 },
    data: {
      title: '注释',
      desc: '点击输入注释',
      type: BlockEnum.Start  // 这个可能不需要，可以删除
    }
  }
])

// 初始边数据
const edges = ref<Edge[]>([
  {
    id: 'e1-2',
    source: '1',
    target: '2',
    type: CUSTOM_EDGE,
    data: {
      sourceType: BlockEnum.Start,
      targetType: BlockEnum.LLM
    }
  }
])

// 处理连接线中间按钮的插入节点事件
const handleInsertNode = (params: { source: string, target: string, nodeType: string }) => {
  const sourceNode = findNode(params.source)
  const targetNode = findNode(params.target)

  if (!sourceNode || !targetNode) return

  const newNodePosition = {
    x: (sourceNode.position.x + targetNode.position.x) / 2,
    y: (sourceNode.position.y + targetNode.position.y) / 2 + 50
  }

  const newNodeId = `node-${Date.now()}`
  const newNode = {
    id: newNodeId,
    type: CUSTOM_NODE,
    position: newNodePosition,
    data: {
      title: `${params.nodeType} Node`,
      desc: `New ${params.nodeType} node`,
      type: params.nodeType as BlockEnum
    }
  }

  const newEdge1 = {
    id: `e${params.source}-${newNodeId}`,
    source: params.source,
    target: newNodeId,
    type: CUSTOM_EDGE,
    data: {
      sourceType: sourceNode.data.type,
      targetType: params.nodeType as BlockEnum
    }
  }

  const newEdge2 = {
    id: `e${newNodeId}-${params.target}`,
    source: newNodeId,
    target: params.target,
    type: CUSTOM_EDGE,
    data: {
      sourceType: params.nodeType as BlockEnum,
      targetType: targetNode.data.type
    }
  }

  // 使用 Vue Flow 提供的方法添加节点和边
  addNodes([newNode])
  addEdges([newEdge1, newEdge2])

  // 直接根据 ID 构建要删除的边，而不是先查找
  const edgeToRemoveId = `e${params.source}-${params.target}`
  removeEdges([{ id: edgeToRemoveId }])
}

// 监听画布尺寸变化
const resizeObserver = ref<ResizeObserver>()

onMounted(() => {
  if (workflowContainerRef.value) {
    resizeObserver.value = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { inlineSize, blockSize } = entry.borderBoxSize[0]
        store.setWorkflowCanvasWidth(inlineSize)
        store.setWorkflowCanvasHeight(blockSize)
      }
    })
    resizeObserver.value.observe(workflowContainerRef.value)
  }

  // 监听鼠标移动
  const handleMouseMove = (e: MouseEvent) => {
    const containerRect = workflowContainerRef.value?.getBoundingClientRect()
    if (containerRect) {
      store.setMousePosition({
        pageX: e.clientX,
        pageY: e.clientY,
        elementX: e.clientX - containerRect.left,
        elementY: e.clientY - containerRect.top
      })
    }
  }

  document.addEventListener('mousemove', handleMouseMove)

  onUnmounted(() => {
    resizeObserver.value?.disconnect()
    document.removeEventListener('mousemove', handleMouseMove)
  })
})
</script>

<style scoped>
.workflow-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 960px;
  background-color: #f9fafb;
}

.control-panel {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 10;
  width: 48px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  padding-left: 8px;
  pointer-events: none;
}

/* VueFlow 全局样式覆盖 */
:deep(.vue-flow) {
  background-color: #f9fafb;
}

:deep(.vue-flow__node) {
  cursor: pointer;
}

:deep(.vue-flow__node.selected) {
  transform: scale(1.02);
  filter: brightness(1.1);
}

/* 👇--- 添加这些样式以优化 note 节点的显示 ---👇 */
:deep(.vue-flow__node.note) {
  cursor: text;
}

:deep(.vue-flow__node.note.selected) {
  transform: none;
  filter: none;
}
</style>
