<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="buttonClasses"
    @click="handleClick"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'destructive'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'medium',
  disabled: false,
  type: 'button',
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const buttonClasses = computed(() => {
  const classes = [
    'inline-flex items-center justify-center rounded-lg font-medium transition-all',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
  ]

  // 尺寸
  if (props.size === 'small') {
    classes.push('h-8 px-3 text-sm')
  } else if (props.size === 'medium') {
    classes.push('h-10 px-4 text-base')
  } else if (props.size === 'large') {
    classes.push('h-12 px-6 text-lg')
  }

  // 变体样式
  if (props.disabled) {
    classes.push('opacity-50 cursor-not-allowed')
  } else {
    switch (props.variant) {
      case 'primary':
        classes.push(
          'bg-blue-600 text-white hover:bg-blue-700',
          'focus:ring-blue-500'
        )
        break
      case 'secondary':
        classes.push(
          'bg-gray-200 text-gray-900 hover:bg-gray-300',
          'focus:ring-gray-500'
        )
        break
      case 'tertiary':
        classes.push(
          'bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-50',
          'focus:ring-gray-500'
        )
        break
      case 'ghost':
        classes.push(
          'bg-transparent text-gray-700 hover:bg-gray-100',
          'focus:ring-gray-500'
        )
        break
      case 'destructive':
        classes.push(
          'bg-red-600 text-white hover:bg-red-700',
          'focus:ring-red-500'
        )
        break
    }
  }

  if (props.className) {
    classes.push(props.className)
  }

  return classes
})

const handleClick = (event: MouseEvent) => {
  if (!props.disabled) {
    emit('click', event)
  }
}
</script>