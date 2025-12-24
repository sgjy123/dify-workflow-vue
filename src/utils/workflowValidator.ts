import type { Node, Edge } from '@vue-flow/core'
import { BlockEnum } from '@/types/workflow'
import type { IfElseNodeData } from '@/types/workflow'

export interface ValidationResult {
  isValid: boolean
  errors: Array<{
    nodeId: string
    message: string
  }>
}

export const validateWorkflow = (
  nodes: Node[],
  edges: Edge[]
): ValidationResult => {
  const errors: Array<{ nodeId: string; message: string }> = []

  // 1. 检查是否有 Start 节点
  const hasStart = nodes.some(n => n.data.type === BlockEnum.Start)
  if (!hasStart) {
    errors.push({
      nodeId: 'global',
      message: '工作流必须包含一个开始节点',
    })
  }

  // 2. 检查每个节点
  for (const node of nodes) {
    const { type } = node.data

    // ✅ 验证 If-Else 节点
    if (type === BlockEnum.IfElse) {
      const data = node.data as IfElseNodeData

      // 检查是否有条件
      if (!data.cases || data.cases.length === 0) {
        errors.push({
          nodeId: node.id,
          message: 'If-Else 节点至少需要一个条件分支',
        })
        continue
      }

      // 检查每个分支
      for (let i = 0; i < data.cases.length; i++) {
        const caseItem = data.cases[i]

        if (!caseItem.conditions || caseItem.conditions.length === 0) {
          errors.push({
            nodeId: node.id,
            message: `分支 ${i + 1} 需要至少一个条件`,
          })
          continue
        }

        // 检查每个条件是否完整
        for (let j = 0; j < caseItem.conditions.length; j++) {
          const condition = caseItem.conditions[j]

          if (!condition.variable_selector || condition.variable_selector.length === 0) {
            errors.push({
              nodeId: node.id,
              message: `分支 ${i + 1} 条件 ${j + 1} 未选择变量`,
            })
          }

          if (!condition.comparison_operator) {
            errors.push({
              nodeId: node.id,
              message: `分支 ${i + 1} 条件 ${j + 1} 未选择操作符`,
            })
          }

          // 检查是否需要值
          const needsValue = !['empty', 'not empty', 'exists', 'not exists'].includes(
            condition.comparison_operator || ''
          )

          if (needsValue && !condition.value) {
            errors.push({
              nodeId: node.id,
              message: `分支 ${i + 1} 条件 ${j + 1} 未设置值`,
            })
          }
        }
      }

      // ✅ 检查 If-Else 节点的连接
      const outgoingEdges = edges.filter(e => e.source === node.id)
      const branches = data._targetBranches || []

      if (outgoingEdges.length < branches.length) {
        errors.push({
          nodeId: node.id,
          message: `If-Else 节点需要连接所有分支 (${outgoingEdges.length}/${branches.length})`,
        })
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}