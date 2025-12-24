/**
 * 节点交互逻辑 Composable
 * 处理节点的拖拽、点击、连接等交互事件
 */
import { CUSTOM_EDGE } from '@/constants'
import { useWorkflowStore } from '@/stores/workflow'
import type { Node, Edge } from '@/types/workflow'
import { ref } from 'vue'

export function useNodeInteractions() {
  const store = useWorkflowStore()

  /**
   * 节点拖拽开始
   */
  const handleNodeDragStart = (event: { node: Node }) => {
    console.log('Node drag start:', event.node.id)
    // 可以在这里添加拖拽开始的逻辑
    // 例如：保存初始位置、显示辅助线等
  }

  /**
   * 节点拖拽中
   */
  const handleNodeDrag = (event: { node: Node }) => {
    // console.log('Node dragging:', event.node.id, event.node.position)
    // 可以在这里添加拖拽过程中的逻辑
    // 例如：实时对齐、碰撞检测等
  }

  /**
   * 节点拖拽结束
   */
  const handleNodeDragStop = (event: { node: Node }) => {
    console.log('Node drag stop:', event.node.id, event.node.position)
    // 可以在这里添加拖拽结束的逻辑
    // 例如：保存位置到后端、触发自动保存等

    // TODO: 实现草稿自动保存
    // handleSyncWorkflowDraft()
  }

  /**
   * 节点鼠标进入
   */
  const handleNodeEnter = (event: { node: Node }) => {
    // console.log('Node enter:', event.node.id)
    // 可以在这里添加悬停效果
  }

  /**
   * 节点鼠标离开
   */
  const handleNodeLeave = (event: { node: Node }) => {
    // console.log('Node leave:', event.node.id)
    // 可以在这里移除悬停效果
  }

  /**
   * 节点点击
   */
  const handleNodeClick = (event: { node: Node }) => {
    console.log('Node clicked:', event.node.id)
    // 可以在这里添加点击逻辑
    // 例如：打开配置面板、选中节点等

    // TODO: 打开节点配置面板
    // openNodePanel(event.node.id)
  }

  /**
   * 节点右键菜单
   */
  const handleNodeContextMenu = (event: { node: Node; event: MouseEvent }) => {
    console.log('Node context menu:', event.node.id)
    event.event.preventDefault()

    // 显示节点右键菜单
    store.setNodeMenu({
      left: event.event.clientX,
      top: event.event.clientY,
      nodeId: event.node.id
    })

    // 关闭画布右键菜单
    store.setPanelMenu(null)
  }

/**
 * 节点连接
 */
const handleConnect = (connection: {
  source: string
  target: string
  sourceHandle?: string | null
  targetHandle?: string | null
}) => {
  console.log('Nodes connected:', connection)

  // 验证连接是否有效
  if (!isValidConnection(connection)) {
    console.warn('Invalid connection attempted:', connection)
    return // 如果无效，则不进行任何操作
  }

  // 创建一个新的边对象
  const newEdge: Edge = {
    id: `e_${connection.source}-${connection.target}_${Date.now()}`, // 生成唯一 ID
    source: connection.source,
    target: connection.target,
    sourceHandle: connection.sourceHandle,
    targetHandle: connection.targetHandle,
    type: CUSTOM_EDGE, // 👈 关键：指定使用我们的自定义边类型
    data: {
      // 您可以根据需要在这里添加初始数据
      // 例如，从源节点和目标节点获取类型信息
      // sourceType: findNode(connection.source)?.data.type,
      // targetType: findNode(connection.target)?.data.type,
    }
  }

  console.log('Creating new edge:', newEdge)

  // 👈 返回新创建的边对象
  return newEdge
}

  /**
   * 连接开始
   */
  const handleConnectStart = (event: {
    nodeId: string | null
    handleId: string | null
    handleType: 'source' | 'target' | null
  }) => {
    console.log('Connect start:', event)
    // 可以在这里显示可连接的目标节点
  }

  /**
   * 连接结束
   */
  const handleConnectEnd = (event: MouseEvent) => {
    console.log('Connect end')
    // 可以在这里清理连接状态
  }

  /**
   * 验证连接是否有效
   */
  const isValidConnection = (connection: {
    source: string
    target: string
    sourceHandle?: string | null
    targetHandle?: string | null
  }): boolean => {
    // 不能连接到自己
    if (connection.source === connection.target) {
      return false
    }

    // TODO: 添加更多验证规则
    // 例如：
    // - 检查节点类型是否可以连接
    // - 检查是否会形成循环
    // - 检查连接数量限制

    return true
  }

  /**
   * 复制节点
   * @param nodes 要复制的节点数组
   * @param edges 相关的边数组
   */
  const handleNodesCopy = (nodes: Node[], edges: Edge[]) => {
    console.log('Copy nodes:', nodes.length)

    // 过滤出选中节点之间的边
    const nodeIds = nodes.map(n => n.id)
    const relatedEdges = edges.filter(
      edge => nodeIds.includes(edge.source) && nodeIds.includes(edge.target)
    )

    store.setClipboardElements({
      nodes,
      edges: relatedEdges
    })

    console.log('已复制到剪贴板:', { nodes: nodes.length, edges: relatedEdges.length })
  }

  /**
   * 粘贴节点
   * 在画布右键菜单的位置粘贴节点
   */
  const handleNodesPaste = (targetPosition?: { x: number; y: number }) => {
    const { clipboardElements, panelMenu } = store

    if (!clipboardElements.nodes.length) {
      console.warn('剪贴板为空，无法粘贴')
      return { nodes: [], edges: [] }
    }

    console.log('Paste nodes:', clipboardElements.nodes.length)

    // 计算粘贴位置：使用传入的位置或右键菜单位置
    const pastePosition = targetPosition || (panelMenu
      ? { x: panelMenu.left, y: panelMenu.top }
      : { x: 0, y: 0 })

    // 计算原始节点的中心点
    const originalNodes = clipboardElements.nodes
    if (originalNodes.length === 0) {
      return { nodes: [], edges: [] }
    }

    const centerX = originalNodes.reduce((sum, n) => sum + n.position.x, 0) / originalNodes.length
    const centerY = originalNodes.reduce((sum, n) => sum + n.position.y, 0) / originalNodes.length

    // 生成 ID 映射表
    const idMap = new Map<string, string>()

    // 复制节点并生成新 ID
    const newNodes: Node[] = originalNodes.map(node => {
      const newId = `${node.data.type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      idMap.set(node.id, newId)

      // 计算新位置：相对于粘贴位置保持原有的相对关系
      const offsetX = node.position.x - centerX
      const offsetY = node.position.y - centerY

      return {
        ...node,
        id: newId,
        position: {
          x: pastePosition.x + offsetX,
          y: pastePosition.y + offsetY
        },
        selected: true, // 新粘贴的节点默认选中
        data: {
          ...node.data,
          _isTempNode: false, // 清除临时标记
        }
      }
    })

    // 复制边并更新节点引用
    const newEdges: Edge[] = clipboardElements.edges.map(edge => {
      const newSource = idMap.get(edge.source)
      const newTarget = idMap.get(edge.target)

      if (!newSource || !newTarget) {
        return null
      }

      return {
        ...edge,
        id: `e_${newSource}_${newTarget}_${Date.now()}`,
        source: newSource,
        target: newTarget,
        selected: true
      }
    }).filter(Boolean) as Edge[]

    console.log('创建新节点:', newNodes.length, '新边:', newEdges.length)

    // 返回新创建的节点和边
    return { nodes: newNodes, edges: newEdges }
  }

  return {
    handleNodeDragStart,
    handleNodeDrag,
    handleNodeDragStop,
    handleNodeEnter,
    handleNodeLeave,
    handleNodeClick,
    handleNodeContextMenu,
    handleConnect,
    handleConnectStart,
    handleConnectEnd,
    isValidConnection,
    handleNodesCopy,
    handleNodesPaste,
  }
}

/**
 * 边交互逻辑
 */
export function useEdgesInteractions() {
  /**
   * 边鼠标进入
   */
  const handleEdgeEnter = (event: { edge: Edge }) => {
    // console.log('Edge enter:', event.edge.id)
    // 可以在这里添加悬停高亮效果
  }

  /**
   * 边鼠标离开
   */
  const handleEdgeLeave = (event: { edge: Edge }) => {
    // console.log('Edge leave:', event.edge.id)
    // 可以在这里移除悬停效果
  }

  /**
   * 边点击
   */
  const handleEdgeClick = (event: { edge: Edge }) => {
    console.log('Edge clicked:', event.edge.id)
    // 可以在这里添加点击逻辑
    // 例如：选中边、显示删除按钮等
  }

  /**
   * 边右键菜单
   */
  const handleEdgeContextMenu = (event: { edge: Edge; event: MouseEvent }) => {
    console.log('Edge context menu:', event.edge.id)
    event.event.preventDefault()

    // TODO: 显示边的右键菜单
    // showEdgeContextMenu(event.edge.id, event.event.clientX, event.event.clientY)
  }

  return {
    handleEdgeEnter,
    handleEdgeLeave,
    handleEdgeClick,
    handleEdgeContextMenu,
  }
}

/**
 * 画布交互逻辑
 */
export function usePanelInteractions() {
  const store = useWorkflowStore()

  /**
   * 画布右键菜单
   */
  const handlePaneContextMenu = (event: MouseEvent) => {
    console.log('Pane context menu')
    event.preventDefault()

    // 显示画布右键菜单
    store.setPanelMenu({
      left: event.clientX,
      top: event.clientY
    })

    // 关闭节点右键菜单
    store.setNodeMenu(null)
  }

  /**
   * 画布点击
   */
  const handlePaneClick = (event: MouseEvent) => {
    console.log('Pane clicked')
    // 可以在这里取消选择所有节点
  }

  /**
   * 取消画布右键菜单
   */
  const handlePaneContextmenuCancel = () => {
    store.setPanelMenu(null)
  }

  /**
   * 取消节点右键菜单
   */
  const handleNodeContextmenuCancel = () => {
    store.setNodeMenu(null)
  }

  /**
   * 添加笔记节点
   */
  const handleAddNote = () => {
    console.log('Add note')
    // TODO: 实现添加笔记节点
    // 在右键菜单位置创建一个笔记节点
  }

  /**
   * 开始运行工作流
   */
  const handleStartWorkflowRun = () => {
    console.log('Start workflow run')
    // TODO: 实现运行工作流
  }

  /**
   * 导出 DSL
   */
  const exportCheck = () => {
    console.log('Export DSL')
    // TODO: 实现导出功能
  }

  return {
    handlePaneContextMenu,
    handlePaneClick,
    handlePaneContextmenuCancel,
    handleNodeContextmenuCancel,
    handleAddNote,
    handleStartWorkflowRun,
    exportCheck,
  }
}

/**
 * 选择交互逻辑
 */
export function useSelectionInteractions() {
  /**
   * 选择开始
   */
  const handleSelectionStart = (event: MouseEvent) => {
    console.log('Selection start')
    // 可以在这里初始化选择框
  }

  /**
   * 选择变化
   */
  const handleSelectionChange = (elements: { nodes: Node[]; edges: Edge[] }) => {
    console.log('Selection changed:', elements)
    // 可以在这里更新选中状态
  }

  /**
   * 选择拖拽
   */
  const handleSelectionDrag = (event: MouseEvent, nodes: Node[]) => {
    console.log('Selection dragging:', nodes.length)
    // 可以在这里处理多选拖拽
  }

  /**
   * 选择右键菜单
   */
  const handleSelectionContextMenu = (event: { nodes: Node[]; edges: Edge[]; event: MouseEvent }) => {
    console.log('Selection context menu:', event.nodes.length, event.edges.length)
    event.event.preventDefault()

    // TODO: 显示多选右键菜单
    // showSelectionContextMenu(event.nodes, event.edges, event.event.clientX, event.event.clientY)
  }

  return {
    handleSelectionStart,
    handleSelectionChange,
    handleSelectionDrag,
    handleSelectionContextMenu,
  }
}