// composables/useNodeLoopInteractions.ts

import { useVueFlow } from '@vue-flow/core'
import type {
  BlockEnum,
  Node,
} from '../types'
import {
  generateNewNode,
  getNodeCustomTypeByNodeDataType,
} from '@/components/workflow/utils'
import { LOOP_PADDING } from '../constants'
import { CUSTOM_LOOP_START_NODE } from '../constants'

export const useNodeLoopInteractions = () => {
  const { getNodes, setNodes } = useVueFlow()

  const handleNodeLoopRerender = (nodeId: string) => {
    const nodes = getNodes.value
    const currentNode = nodes.find(n => n.id === nodeId)
    if (!currentNode) return

    const childrenNodes = nodes.filter(n => n.parentNode === nodeId)
    let rightNode: Node | undefined
    let bottomNode: Node | undefined

    childrenNodes.forEach((n) => {
      if (rightNode) {
        if (n.position.x + (n.dimensions?.width || 0) > rightNode.position.x + (rightNode.dimensions?.width || 0))
          rightNode = n
      }
      else {
        rightNode = n
      }
      if (bottomNode) {
        if (n.position.y + (n.dimensions?.height || 0) > bottomNode.position.y + (bottomNode.dimensions?.height || 0))
          bottomNode = n
      }
      else {
        bottomNode = n
      }
    })

    const widthShouldExtend = rightNode &&
      (currentNode.dimensions?.width || 0) < rightNode.position.x + (rightNode.dimensions?.width || 0)
    const heightShouldExtend = bottomNode &&
      (currentNode.dimensions?.height || 0) < bottomNode.position.y + (bottomNode.dimensions?.height || 0)

    if (widthShouldExtend || heightShouldExtend) {
      const newNodes = nodes.map(n => {
        if (n.id === nodeId) {
          const updatedNode = { ...n }
          if (widthShouldExtend && rightNode) {
            const newWidth = rightNode.position.x + (rightNode.dimensions?.width || 0) + LOOP_PADDING.right
            updatedNode.data = { ...updatedNode.data, width: newWidth }
            if (updatedNode.dimensions) {
              updatedNode.dimensions = { ...updatedNode.dimensions, width: newWidth }
            }
          }
          if (heightShouldExtend && bottomNode) {
            const newHeight = bottomNode.position.y + (bottomNode.dimensions?.height || 0) + LOOP_PADDING.bottom
            updatedNode.data = { ...updatedNode.data, height: newHeight }
            if (updatedNode.dimensions) {
              updatedNode.dimensions = { ...updatedNode.dimensions, height: newHeight }
            }
          }
          return updatedNode
        }
        return n
      })

      setNodes(newNodes)
    }
  }

  const handleNodeLoopChildDrag = (node: Node) => {
    const nodes = getNodes.value
    const restrictPosition: { x?: number; y?: number } = { x: undefined, y: undefined }

    if (node.data.isInLoop) {
      const parentNode = nodes.find(n => n.id === node.parentNode)

      if (parentNode) {
        if (node.position.y < LOOP_PADDING.top)
          restrictPosition.y = LOOP_PADDING.top
        if (node.position.x < LOOP_PADDING.left)
          restrictPosition.x = LOOP_PADDING.left
        if (node.position.x + (node.dimensions?.width || 0) > (parentNode.dimensions?.width || 0) - LOOP_PADDING.right)
          restrictPosition.x = (parentNode.dimensions?.width || 0) - LOOP_PADDING.right - (node.dimensions?.width || 0)
        if (node.position.y + (node.dimensions?.height || 0) > (parentNode.dimensions?.height || 0) - LOOP_PADDING.bottom)
          restrictPosition.y = (parentNode.dimensions?.height || 0) - LOOP_PADDING.bottom - (node.dimensions?.height || 0)
      }
    }

    return {
      restrictPosition,
    }
  }

  const handleNodeLoopChildSizeChange = (nodeId: string) => {
    const nodes = getNodes.value
    const currentNode = nodes.find(n => n.id === nodeId)
    if (!currentNode) return

    const parentId = currentNode.parentNode

    if (parentId)
      handleNodeLoopRerender(parentId)
  }

  const handleNodeLoopChildrenCopy = (
    nodeId: string,
    newNodeId: string,
    nodesMetaDataMap: any // 需要从外部传入
  ) => {
    const nodes = getNodes.value
    const childrenNodes = nodes.filter(n => n.parentNode === nodeId && n.type !== CUSTOM_LOOP_START_NODE)

    return childrenNodes.map((child, index) => {
      const childNodeType = child.data.type as BlockEnum
      const defaultValue = nodesMetaDataMap?.[childNodeType]?.defaultValue
      const nodesWithSameType = nodes.filter(node => node.data.type === childNodeType)

      const { newNode } = generateNewNode({
        type: getNodeCustomTypeByNodeDataType(childNodeType),
        data: {
          ...defaultValue,
          ...child.data,
          selected: false,
          _isBundled: false,
          _connectedSourceHandleIds: [],
          _connectedTargetHandleIds: [],
          // 硬编码标题
          title: nodesWithSameType.length > 0
            ? `${defaultValue?.title || childNodeType} ${nodesWithSameType.length + 1}`
            : defaultValue?.title || childNodeType,
          loop_id: newNodeId,
        },
        position: child.position,
        parentId: newNodeId,
        zIndex: child.zIndex,
      })

      newNode.id = `${newNodeId}${newNode.id + index}`
      return newNode
    })
  }

  return {
    handleNodeLoopRerender,
    handleNodeLoopChildDrag,
    handleNodeLoopChildSizeChange,
    handleNodeLoopChildrenCopy,
  }
}
