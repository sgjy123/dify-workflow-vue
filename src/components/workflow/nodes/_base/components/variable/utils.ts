import type { ValueSelector } from '@/components/workflow/types'
import { VarType } from '@/components/workflow/types'
import { Type } from '../../../llm/types'

export const isSystemVar = (valueSelector: ValueSelector) => {
  return valueSelector[0] === 'sys' || valueSelector[1] === 'sys'
}

export const isSpecialVar = (varName: string) => {
  return ['sys', 'env', 'conversation', 'current', 'error_message', 'error_type'].includes(varName)
}

export const varTypeToStructType = (varType: VarType): Type => {
  switch (varType) {
    case VarType.string:
      return Type.string
    case VarType.number:
    case VarType.integer:
      return Type.number
    case VarType.boolean:
      return Type.boolean
    case VarType.object:
      return Type.object
    case VarType.array:
    case VarType.arrayString:
    case VarType.arrayNumber:
    case VarType.arrayBoolean:
    case VarType.arrayObject:
    case VarType.arrayFile:
      return Type.array
    default:
      return Type.string
  }
}

export const isExceptionVariable = (variable: string, nodeType?: string) => {
  return (variable === 'error_message' || variable === 'error_type') && hasErrorHandleNode(nodeType)
}

export const hasErrorHandleNode = (nodeType?: string) => {
  // 实现判断节点是否支持错误处理的逻辑
  const errorHandleNodes = ['http-request', 'code', 'tool', 'llm']
  return nodeType ? errorHandleNodes.includes(nodeType) : false
}
