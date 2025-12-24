// composables/useFloating.ts
import { type Ref, ref, watch, onMounted, onUnmounted } from 'vue'
import { computePosition, flip, offset, shift, autoUpdate } from '@floating-ui/dom'

export function useFloating(
  triggerRef: Ref<HTMLElement | undefined>,
  floatingRef: Ref<HTMLElement | undefined>,
  options: {
    placement?: string
    offset?: number
  } = {}
) {
  const { placement = 'bottom-start', offset: offsetValue = 6 } = options

  const floatingStyles = ref<Record<string, string>>({})

  let cleanup: (() => void) | undefined

  const updatePosition = async () => {
    if (!triggerRef.value || !floatingRef.value) return

    const { x, y } = await computePosition(triggerRef.value, floatingRef.value, {
      placement: placement as any,
      middleware: [offset(offsetValue), flip(), shift()],
    })

    floatingStyles.value = {
      position: 'absolute',
      left: `${x}px`,
      top: `${y}px`,
      zIndex: 1000,
    }
  }

  onMounted(() => {
    // 使用一个函数来获取 triggerRef 和 floatingRef 的值
    // 这样可以确保我们监听的是响应式的值
    watch(
      () => [triggerRef.value, floatingRef.value],
      ([newTriggerRef, newFloatingRef]) => {
        if (cleanup) {
          cleanup()
        }
        if (newTriggerRef && newFloatingRef) {
          cleanup = autoUpdate(
            newTriggerRef,
            newFloatingRef,
            updatePosition
          )
        }
      },
      { immediate: true }
    )
  })

  onUnmounted(() => {
    if (cleanup) {
      cleanup()
    }
  })

  return {
    floatingStyles,
  }
}