// composables/useNodeIterationInteractions.ts

import { useVueFlow } from '@vue-flow/core'
import { useI18n } from 'vue-i18n'
import type {
  BlockEnum,
  ChildNodeTypeCount,
  Node,
} from '../types'
import {
  generateNewNode,
  getNodeCustomTypeByNodeDataType,
} from '@/components/workflow/utils'
import { ITERATION_PADDING } from '../constants'
import { CUSTOM_ITERATION_START_NODE } from '../constants'

export const useNodeIterationInteractions = () => {
  const { t } = useI18n() // 如果不用i18n，这行可以删除
  const { getNodes, setNodes, findNode } = useVueFlow()

  const handleNodeIterationRerender = (nodeId: string) => {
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
            const newWidth = rightNode.position.x + (rightNode.dimensions?.width || 0) + ITERATION_PADDING.right
            updatedNode.data = { ...updatedNode.data, width: newWidth }
            if (updatedNode.dimensions) {
              updatedNode.dimensions = { ...updatedNode.dimensions, width: newWidth }
            }
          }
          if (heightShouldExtend && bottomNode) {
            const newHeight = bottomNode.position.y + (bottomNode.dimensions?.height || 0) + ITERATION_PADDING.bottom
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

  const handleNodeIterationChildDrag = (node: Node) => {
    const nodes = getNodes.value
    const restrictPosition: { x?: number; y?: number } = { x: undefined, y: undefined }

    if (node.data.isInIteration) {
      const parentNode = nodes.find(n => n.id === node.parentNode)

      if (parentNode) {
        if (node.position.y < ITERATION_PADDING.top)
          restrictPosition.y = ITERATION_PADDING.top
        if (node.position.x < ITERATION_PADDING.left)
          restrictPosition.x = ITERATION_PADDING.left
        if (node.position.x + (node.dimensions?.width || 0) > (parentNode.dimensions?.width || 0) - ITERATION_PADDING.right)
          restrictPosition.x = (parentNode.dimensions?.width || 0) - ITERATION_PADDING.right - (node.dimensions?.width || 0)
        if (node.position.y + (node.dimensions?.height || 0) > (parentNode.dimensions?.height || 0) - ITERATION_PADDING.bottom)
          restrictPosition.y = (parentNode.dimensions?.height || 0) - ITERATION_PADDING.bottom - (node.dimensions?.height || 0)
      }
    }

    return {
      restrictPosition,
    }
  }

  const handleNodeIterationChildSizeChange = (nodeId: string) => {
    const nodes = getNodes.value
    const currentNode = nodes.find(n => n.id === nodeId)
    if (!currentNode) return

    const parentId = currentNode.parentNode

    if (parentId)
      handleNodeIterationRerender(parentId)
  }

  const handleNodeIterationChildrenCopy = (
    nodeId: string,
    newNodeId: string,
    idMapping: Record<string, string>,
    nodesMetaDataMap: any // 需要从外部传入
  ) => {
    const nodes = getNodes.value
    const childrenNodes = nodes.filter(n => n.parentNode === nodeId && n.type !== CUSTOM_ITERATION_START_NODE)
    const newIdMapping = { ...idMapping }
    const childNodeTypeCount: ChildNodeTypeCount = {}

    const copyChildren = childrenNodes.map((child, index) => {
      const childNodeType = child.data.type as BlockEnum
      const nodesWithSameType = nodes.filter(node => node.data.type === childNodeType)

      if (!childNodeTypeCount[childNodeType])
        childNodeTypeCount[childNodeType] = nodesWithSameType.length + 1
      else
        childNodeTypeCount[childNodeType] = childNodeTypeCount[childNodeType] + 1

      const { newNode } = generateNewNode({
        type: getNodeCustomTypeByNodeDataType(childNodeType),
        data: {
          ...nodesMetaDataMap?.[childNodeType]?.defaultValue,
          ...child.data,
          selected: false,
          _isBundled: false,
          _connectedSourceHandleIds: [],
          _connectedTargetHandleIds: [],
          // 硬编码标题，不使用 i18n
          title: nodesWithSameType.length > 0
            ? `${childNodeType} ${childNodeTypeCount[childNodeType]}`
            : childNodeType,
          iteration_id: newNodeId,
          type: childNodeType,
        },
        position: child.position,
        parentId: newNodeId,
        zIndex: child.zIndex,
      })

      newNode.id = `${newNodeId}${newNode.id + index}`
      newIdMapping[child.id] = newNode.id
      return newNode
    })

    return {
      copyChildren,
      newIdMapping,
    }
  }

  return {
    handleNodeIterationRerender,
    handleNodeIterationChildDrag,
    handleNodeIterationChildSizeChange,
    handleNodeIterationChildrenCopy,
  }
}
