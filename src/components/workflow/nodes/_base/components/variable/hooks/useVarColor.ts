
import { computed } from 'vue'
import type { ValueSelector } from '@/components/workflow/types'
import { isSystemVar } from '../utils'

export function useVarColor(variables: ValueSelector, isExceptionVariable?: boolean) {
  return computed(() => {
    if (isExceptionVariable) return 'text-util-colors-orange-dark-orange-dark-600'
    if (isSystemVar(variables)) return 'text-util-colors-purple-purple-600'
    return 'text-text-accent'
  })
}

