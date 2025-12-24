<template>
  <div
    ref="triggerRef"
    class="inline-block"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <slot />

    <Teleport to="body">
      <Transition
        enter-active-class="transition ease-out duration-100"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition ease-in duration-75"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-if="isVisible"
          ref="tooltipRef"
          :class="[
            'absolute z-50 rounded-lg bg-gray-900 px-3 py-2 text-sm text-white shadow-lg',
            'max-w-xs break-words',
            popupClassName
          ]"
          :style="tooltipStyle"
          role="tooltip"
        >
          <!-- 箭头 -->
          <div
            class="absolute h-2 w-2 rotate-45 bg-gray-900"
            :style="arrowStyle"
          />

          <!-- 内容 -->
          <div class="relative z-10">
            <slot name="content">
              {{ popupContent }}
            </slot>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { computePosition, flip, shift, offset, arrow } from '@floating-ui/dom'

interface Props {
  popupContent?: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
  trigger?: 'hover' | 'click'
  disabled?: boolean
  asChild?: boolean
  popupClassName?: string
  triggerClassName?: string
}

const props = withDefaults(defineProps<Props>(), {
  placement: 'top',
  trigger: 'hover',
  disabled: false,
  asChild: false,
})

const isVisible = ref(false)
const triggerRef = ref<HTMLElement>()
const tooltipRef = ref<HTMLElement>()
const arrowRef = ref<HTMLElement>()
const tooltipStyle = ref({})
const arrowStyle = ref({})

let hideTimer: NodeJS.Timeout | null = null

const updatePosition = async () => {
  if (!triggerRef.value || !tooltipRef.value) return

  const arrowElement = tooltipRef.value.querySelector('.rotate-45') as HTMLElement

  const { x, y, placement, middlewareData } = await computePosition(
    triggerRef.value,
    tooltipRef.value,
    {
      placement: props.placement,
      middleware: [
        offset(8),
        flip(),
        shift({ padding: 8 }),
        arrow({ element: arrowElement }),
      ],
    }
  )

  tooltipStyle.value = {
    left: `${x}px`,
    top: `${y}px`,
  }

  // 箭头位置
  if (middlewareData.arrow) {
    const { x: arrowX, y: arrowY } = middlewareData.arrow

    const staticSide = {
      top: 'bottom',
      right: 'left',
      bottom: 'top',
      left: 'right',
    }[placement.split('-')[0]]

    arrowStyle.value = {
      left: arrowX != null ? `${arrowX}px` : '',
      top: arrowY != null ? `${arrowY}px` : '',
      right: '',
      bottom: '',
      [staticSide!]: '-4px',
    }
  }
}

const show = () => {
  if (props.disabled) return

  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }

  isVisible.value = true
}

const hide = () => {
  hideTimer = setTimeout(() => {
    isVisible.value = false
  }, 100)
}

const handleMouseEnter = () => {
  if (props.trigger === 'hover') {
    show()
  }
}

const handleMouseLeave = () => {
  if (props.trigger === 'hover') {
    hide()
  }
}

watch(isVisible, (newVal) => {
  if (newVal) {
    setTimeout(updatePosition, 0)
  }
})

defineExpose({
  show,
  hide,
})
</script>