import type { ValueSelector, VarType } from '@/components/workflow/types'

export interface VariablePayload {
  variables: ValueSelector
  nodeType?: string
  nodeTitle?: string
  variableType?: VarType
  className?: string
  errorMsg?: string
  onClick?: (e: MouseEvent) => void
  isExceptionVariable?: boolean
  ref?: any
  notShowFullPath?: boolean
  rightSlot?: any
}
