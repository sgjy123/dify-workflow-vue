<template>
  <Variable02 :class="['h-3.5 w-3.5 shrink-0', className]" />
</template>

<script setup lang="ts">
import { Variable02 } from '@/components/base/icons/src/vender/solid/development/'

interface Props {
  variables: string[]
  className?: string
}

defineProps<Props>()
</script>