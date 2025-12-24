/**
 * 键盘快捷键 Composable - 全功能整合版
 */
import { onMounted, onUnmounted, nextTick } from 'vue'
import { useWorkflowStore } from '@/stores/workflow'
import { useNodeInteractions, usePanelInteractions } from './useNodeInteractions'
import { useVueFlow } from '@vue-flow/core'

export function useKeyboard() {
  const store = useWorkflowStore()

  // 从 Vue Flow 获取核心方法
  const {
    addNodes,
    addEdges,
    removeNodes,
    removeEdges,
    getSelectedNodes,
    getSelectedEdges,
    getEdges
  } = useVueFlow()

  // 从交互逻辑中获取 Copy/Paste 和 运行方法
  const { handleNodesCopy, handleNodesPaste } = useNodeInteractions()
  const { handleStartWorkflowRun } = usePanelInteractions()

  const handleKeyDown = (e: KeyboardEvent) => {
    const isCtrl = e.ctrlKey || e.metaKey
    const isAlt = e.altKey
    const key = e.key.toLowerCase()

    // 1. 过滤输入框：当用户在输入文字时，禁用快捷键（防止删掉节点）
    const target = e.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return
    }

    // --- 【功能 A：复制 Ctrl + C】 ---
    if (isCtrl && key === 'c') {
      const selectedNodes = getSelectedNodes.value
      if (selectedNodes.length > 0) {
        e.preventDefault()
        // 找出选中节点之间的连线
        const nodeIds = selectedNodes.map(n => n.id)
        const relatedEdges = getEdges.value.filter(
          edge => nodeIds.includes(edge.source) && nodeIds.includes(edge.target)
        )
        handleNodesCopy(selectedNodes, relatedEdges)
        console.log(`✅ 已复制 ${selectedNodes.length} 个节点`)
      }
    }

    // --- 【功能 B：粘贴 Ctrl + V】 ---
    if (isCtrl && key === 'v') {
      if (store.clipboardElements.nodes.length > 0) {
        e.preventDefault()
        const result = handleNodesPaste() // 这里会生成带有新 ID 的节点和边
        if (result && result.nodes.length > 0) {
          addNodes(result.nodes)
          // 延迟添加边，确保节点已渲染
          nextTick(() => {
            addEdges(result.edges)
          })
          console.log(`✅ 已粘贴 ${result.nodes.length} 个节点`)
        }
      }
    }

    // --- 【功能 C：删除 Delete / Backspace】 ---
    if (key === 'delete' || key === 'backspace') {
      if (store.nodesReadOnly) return

      const nodesToDelete = [...getSelectedNodes.value]
      const edgesToDelete = [...getSelectedEdges.value]

      if (nodesToDelete.length > 0 || edgesToDelete.length > 0) {
        e.preventDefault()

        // 记录撤销快照：找出由于删节点而会被级联删除的边
        const nodeIds = nodesToDelete.map(n => n.id)
        const cascadingEdges = getEdges.value.filter(
          edge => nodeIds.includes(edge.source) || nodeIds.includes(edge.target)
        )
        const allEdgesSnapshot = Array.from(new Set([...edgesToDelete, ...cascadingEdges]))

        // 存入 Store 的撤销栈
        store.pushToUndoStack({
          type: 'delete',
          nodes: nodesToDelete,
          edges: allEdgesSnapshot
        })

        // 执行删除
        removeNodes(nodesToDelete)
        removeEdges(edgesToDelete)
      }
    }

    // --- 【功能 D：撤销 Ctrl + Z】 ---
    if (isCtrl && key === 'z') {
      e.preventDefault()
      const lastAction = store.popFromUndoStack()
      if (lastAction && lastAction.type === 'delete') {
        addNodes(lastAction.nodes)
        nextTick(() => {
          addEdges(lastAction.edges)
        })
        console.log('↩️ 已撤销删除')
      }
    }

    // --- 【功能 E：运行 Alt + R】 ---
    if (isAlt && key === 'r') {
      e.preventDefault()
      handleStartWorkflowRun()
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
  })
}