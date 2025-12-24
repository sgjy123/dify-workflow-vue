<template>
  <div :class="['relative', wrapperClassName]">
    <div
      ref="triggerRef"
      :class="['cursor-pointer', className]"
      @click="toggleOpen"
    >
      <slot name="trigger" :item="selectedItem">
        <div
          :class="[
            'flex items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2',
            'hover:border-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200',
            disabled && 'opacity-50 cursor-not-allowed'
          ]"
        >
          <span class="truncate">{{ selectedItem?.name || placeholder }}</span>
          <svg
            class="h-4 w-4 text-gray-500 transition-transform"
            :class="{ 'rotate-180': isOpen }"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </slot>
    </div>

    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="dropdownRef"
        :class="['absolute z-50 mt-1 rounded-lg border border-gray-200 bg-white shadow-lg', optionWrapClassName]"
        :style="dropdownStyle"
      >
        <div class="max-h-60 overflow-y-auto py-1">
          <div
            v-for="item in items"
            :key="item.value"
            :class="[
              'flex items-center justify-between px-3 py-2 cursor-pointer transition-colors',
              'hover:bg-gray-100',
              item.value === modelValue && 'bg-blue-50 text-blue-600'
            ]"
            @click="handleSelect(item)"
          >
            <span>{{ item.name }}</span>
            <svg
              v-if="!hideChecked && item.value === modelValue"
              class="h-4 w-4"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fill-rule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clip-rule="evenodd"
              />
            </svg>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { computePosition, flip, shift } from '@floating-ui/dom'

export interface SelectItem {
  name: string
  value: string | number | boolean
}

interface Props {
  modelValue?: string | number | boolean
  defaultValue?: string | number | boolean
  items: SelectItem[]
  placeholder?: string
  disabled?: boolean
  wrapperClassName?: string
  className?: string
  optionWrapClassName?: string
  hideChecked?: boolean
  notClearable?: boolean
  popupInnerClassName?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请选择',
  disabled: false,
  hideChecked: false,
  notClearable: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number | boolean]
  select: [item: SelectItem]
}>()

const isOpen = ref(false)
const triggerRef = ref<HTMLElement>()
const dropdownRef = ref<HTMLElement>()
const dropdownStyle = ref({})

const selectedItem = computed(() => {
  const value = props.modelValue ?? props.defaultValue
  return props.items.find(item => item.value === value)
})

const toggleOpen = () => {
  if (!props.disabled) {
    isOpen.value = !isOpen.value
  }
}

const handleSelect = (item: SelectItem) => {
  emit('update:modelValue', item.value)
  emit('select', item)
  isOpen.value = false
}

const updatePosition = async () => {
  if (!triggerRef.value || !dropdownRef.value) return

  const { x, y } = await computePosition(triggerRef.value, dropdownRef.value, {
    placement: 'bottom-start',
    middleware: [flip(), shift({ padding: 8 })],
  })

  dropdownStyle.value = {
    left: `${x}px`,
    top: `${y}px`,
    minWidth: `${triggerRef.value.offsetWidth}px`,
  }
}

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  if (
    triggerRef.value?.contains(target) ||
    dropdownRef.value?.contains(target)
  ) {
    return
  }
  isOpen.value = false
}

watch(isOpen, (newVal) => {
  if (newVal) {
    setTimeout(updatePosition, 0)
  }
})

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>