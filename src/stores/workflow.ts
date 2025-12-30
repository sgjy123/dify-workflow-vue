// src/stores/workflow.ts

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ControlMode } from '@/types/workflow'
import type { Node, Edge } from '@/types/workflow'

// 定义历史记录条目的类型
interface UndoItem {
  type: 'delete' | 'add' | 'move' // 预留不同类型的操作
  nodes: Node[]
  edges: Edge[]
}

// 定义鼠标位置类型
interface MousePosition {
  pageX: number;
  pageY: number;
  elementX: number;
  elementY: number;
}

// ✅ 新增：定义节点菜单的类型
interface NodeMenu {
  left: number;
  top: number;
  nodeId: string;
}

export const useWorkflowStore = defineStore('workflow', () => {
  const nodes = ref<Node[]>([])
  const edges = ref<Edge[]>([])
  const selectedNode = ref<Node | null>(null)
  const panelMenu = ref<{ left: number; top: number } | null>(null)
  const clipboardElements = ref<{ nodes: Node[]; edges: Edge[] }>({
    nodes: [],
    edges: [],
  })

  // ✅ 新增：画布尺寸和鼠标位置的状态
  const workflowCanvasWidth = ref(0)
  const workflowCanvasHeight = ref(0)
  const mousePosition = ref<MousePosition>({ pageX: 0, pageY: 0, elementX: 0, elementY: 0 })

  // ✅ 新增：节点菜单的状态
  const nodeMenu = ref<NodeMenu | null>(null)

  // ✅ 新增：设置画布宽度的方法
  const setWorkflowCanvasWidth = (width: number) => {
    workflowCanvasWidth.value = width
  }

  // ✅ 新增：设置画布高度的方法
  const setWorkflowCanvasHeight = (height: number) => {
    workflowCanvasHeight.value = height
  }

  // ✅ 新增：设置鼠标位置的方法
  const setMousePosition = (position: MousePosition) => {
    mousePosition.value = position
  }

  // ✅ 新增：设置画布右键菜单的方法
  const setPanelMenu = (menu: { left: number; top: number } | null) => {
    panelMenu.value = menu
  }

  // ✅ 新增：设置节点右键菜单的方法
  const setNodeMenu = (menu: NodeMenu | null) => {
    nodeMenu.value = menu
  }

  // ✅ 新增：设置剪贴板内容的方法
  const setClipboardElements = (elements: { nodes: Node[]; edges: Edge[] }) => {
    clipboardElements.value = elements
  }

  // ✅ 更新节点数据
  const updateNode = (nodeId: string, data: any) => {
    const nodeIndex = nodes.value.findIndex(n => n.id === nodeId)
    if (nodeIndex !== -1) {
      nodes.value[nodeIndex].data = {
        ...nodes.value[nodeIndex].data,
        ...data,
      }
      console.log('✅ 节点已更新:', nodeId, data)
    }
  }

  // ✅ 设置选中节点
  const setSelectedNode = (node: Node | null) => {
    // 取消之前选中节点的高亮
    if (selectedNode.value) {
      const prevNode = nodes.value.find(n => n.id === selectedNode.value!.id)
      if (prevNode) {
        prevNode.data.selected = false
      }
    }

    // 设置新选中节点
    selectedNode.value = node
    if (node) {
      const currentNode = nodes.value.find(n => n.id === node.id)
      if (currentNode) {
        currentNode.data.selected = true
      }
    }
  }

  // ✅ 删除节点
  const deleteNode = (nodeId: string) => {
    nodes.value = nodes.value.filter(n => n.id !== nodeId)
    edges.value = edges.value.filter(
      e => e.source !== nodeId && e.target !== nodeId
    )
    if (selectedNode.value?.id === nodeId) {
      selectedNode.value = null
    }
  }

  // ✅ 复制节点到剪贴板 (这个方法现在可以被 setClipboardElements 替代，但可以保留)
  const copyNodesToClipboard = (nodesToCopy: Node[]) => {
    const nodeIds = nodesToCopy.map(n => n.id)
    const relatedEdges = edges.value.filter(
      e => nodeIds.includes(e.source) && nodeIds.includes(e.target)
    )

    clipboardElements.value = {
      nodes: JSON.parse(JSON.stringify(nodesToCopy)),
      edges: JSON.parse(JSON.stringify(relatedEdges)),
    }
    console.log('✅ 已复制到剪贴板:', clipboardElements.value)
  }

  const setControlMode = (mode: ControlMode) => {
    ControlMode.value = mode
  }

  return {
    nodes,
    edges,
    selectedNode,
    panelMenu,
    clipboardElements,
    // ✅ 导出新增的状态和方法
    workflowCanvasWidth,
    workflowCanvasHeight,
    mousePosition,
    nodeMenu,
    setWorkflowCanvasWidth,
    setWorkflowCanvasHeight,
    setMousePosition,
    setPanelMenu,
    setNodeMenu,
    setClipboardElements,
    updateNode,
    setSelectedNode,
    deleteNode,
    copyNodesToClipboard,
    setControlMode
  }
})
