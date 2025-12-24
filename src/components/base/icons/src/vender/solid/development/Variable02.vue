<!-- GENERATE BY script -->
<!-- DO NOT EDIT IT MANUALLY -->

<template>
  <IconBase v-bind="$attrs" :data="data" />
</template>

<script setup lang="ts">
import { defineOptions } from 'vue'
import data from './Variable02.json'
import IconBase from '@/app/components/base/icons/IconBase'
import type { IconData } from '@/app/components/base/icons/IconBase'

defineOptions({
  name: 'Variable02',
  inheritAttrs: false
})

defineProps<{
  class?: string
  style?: string | Record<string, string>
}>()
</script>