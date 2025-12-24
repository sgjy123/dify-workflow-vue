<template>
  <div :class="[className, inline && 'flex w-full items-center justify-between']">
    <div
      :class="['flex items-center justify-between', supportFold && 'cursor-pointer']"
      @click="supportFold && toggleFold()"
    >
      <div class="flex h-6 items-center">
        <div :class="isSubTitle ? 'system-xs-medium-uppercase text-text-tertiary' : 'system-sm-semibold-uppercase text-text-secondary'">
          {{ title }} <span v-if="required" class="text-text-destructive">*</span>
        </div>
        <Tooltip v-if="tooltip" :popup-content="tooltip" popup-class-name="ml-1" trigger-class-name="w-4 h-4 ml-1" />
      </div>
      <div class="flex">
        <div v-if="operations">{{ operations }}</div>
        <RiArrowDownSLine
          v-if="supportFold"
          class="h-4 w-4 cursor-pointer text-text-tertiary transition-transform"
          :style="{ transform: fold ? 'rotate(-90deg)' : 'rotate(0deg)' }"
        />
      </div>
    </div>
    <div v-if="children && (!supportFold || (supportFold && !fold))" :class="!inline && 'mt-1'">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RiArrowDownSLine } from '@remixicon/react'
import Tooltip from '@/components/base/tooltip/Tooltip.vue'

interface Props {
  className?: string
  title: string | any
  tooltip?: string | any
  isSubTitle?: boolean
  supportFold?: boolean
  children?: any
  operations?: any
  inline?: boolean
  required?: boolean
}

withDefaults(defineProps<Props>(), {
  supportFold: false,
  inline: false,
  required: false,
})

const fold = ref(true)
const toggleFold = () => {
  fold.value = !fold.value
}
</script>