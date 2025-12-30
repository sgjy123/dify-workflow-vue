<template>
  <div
    :class="[
      'hidden group-hover:block',
      nodeData.selected && '!block',
    ]"
  >
    <NodeResizeControl
      :position="Position.BottomRight"
      class="!border-none !bg-transparent"
      :min-width="minWidth"
      :min-height="minHeight"
      :max-width="maxWidth"
      @resize="handleResize"
    >
      <div class="absolute bottom-[1px] right-[1px]">
        <slot name="icon">
          <ResizerIcon />
        </slot>
      </div>
    </NodeResizeControl>
  </div>
</template>

<script setup lang="ts">
import { NodeResizeControl, Position } from '@vue-flow/core'
import type { NodeResizeEvent } from '@vue-flow/core'
import { useNodesInteractions } from '@/composables'
import type { CommonNodeType } from '../../../types'

interface Props {
  nodeId: string
  nodeData: CommonNodeType
  minWidth?: number
  minHeight?: number
  maxWidth?: number
}

const props = withDefaults(defineProps<Props>(), {
  minWidth: 258,
  minHeight: 152,
  maxWidth: undefined,
})

const { handleNodeResize } = useNodesInteractions()

const handleResize = (event: NodeResizeEvent) => {
  handleNodeResize(props.nodeId, {
    width: event.dimensions.width,
    height: event.dimensions.height,
  })
}
</script>

<script lang="ts">
// Resizer Icon Component
import { defineComponent, h } from 'vue'

const ResizerIcon = defineComponent({
  name: 'ResizerIcon',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: '16',
        height: '16',
        viewBox: '0 0 16 16',
        fill: 'none',
      },
      [
        h('path', {
          d: 'M5.19009 11.8398C8.26416 10.6196 10.7144 8.16562 11.9297 5.08904',
          stroke: 'black',
          'stroke-opacity': '0.16',
          'stroke-width': '2',
          'stroke-linecap': 'round',
        }),
      ]
    )
  },
})

export { ResizerIcon }
</script>