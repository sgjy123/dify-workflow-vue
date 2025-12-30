<template>
  <div class="panel-operator relative">
    <button
      :class="['operator-trigger', triggerClassName]"
      @click.stop="toggle"
    >
      <DotsVerticalIcon class="h-3 w-3" />
    </button>

    <Teleport to="body">
      <Transition name="menu-fade">
        <div
          v-if="isOpen"
          ref="menuRef"
          class="operator-menu"
          :style="menuStyle"
          @click.stop
        >
          <div class="menu-item" @click="handleEdit">
            <EditIcon class="h-4 w-4" />
            <span>编辑</span>
          </div>
          <div class="menu-item" @click="handleCopy">
            <CopyIcon class="h-4 w-4" />
            <span>复制</span>
          </div>
          <div class="menu-item" @click="handleDuplicate">
            <DuplicateIcon class="h-4 w-4" />
            <span>复制节点</span>
          </div>
          <div class="menu-divider" />
          <div class="menu-item danger" @click="handleDelete">
            <DeleteIcon class="h-4 w-4" />
            <span>删除</span>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import { onClickOutside } from '@vueuse/core'
import type { Node } from '@/types/workflow'
import { useWorkflowStore } from '@/stores/workflow'

interface Props {
  id: Node['id']
  data: Node['data']
  offset?: number
  triggerClassName?: string
}

const props = withDefaults(defineProps<Props>(), {
  offset: 0,
})

const emit = defineEmits<{
  'open-change': [value: boolean]
}>()

const workflowStore = useWorkflowStore()
const isOpen = ref(false)
const menuRef = ref<HTMLElement | null>(null)
const menuStyle = ref<Record<string, string>>({})

const toggle = (e: MouseEvent) => {
  isOpen.value = !isOpen.value
  emit('open-change', isOpen.value)

  if (isOpen.value) {
    nextTick(() => {
      updateMenuPosition(e)
    })
  }
}

const updateMenuPosition = (e: MouseEvent) => {
  if (!menuRef.value) return

  const menuRect = menuRef.value.getBoundingClientRect()
  let left = e.clientX + props.offset
  let top = e.clientY + props.offset

  // 边界检测
  if (left + menuRect.width > window.innerWidth - 8) {
    left = e.clientX - menuRect.width - props.offset
  }
  if (top + menuRect.height > window.innerHeight - 8) {
    top = e.clientY - menuRect.height - props.offset
  }

  menuStyle.value = {
    position: 'fixed',
    left: `${left}px`,
    top: `${top}px`,
    zIndex: '9999',
  }
}

onClickOutside(menuRef, () => {
  isOpen.value = false
  emit('open-change', false)
})

const handleEdit = () => {
  workflowStore.setSelectedNode(
    workflowStore.nodes.find(n => n.id === props.id) || null
  )
  isOpen.value = false
  emit('open-change', false)
}

const handleCopy = () => {
  const node = workflowStore.nodes.find(n => n.id === props.id)
  if (node) {
    workflowStore.copyNodesToClipboard([node])
  }
  isOpen.value = false
  emit('open-change', false)
}

const handleDuplicate = () => {
  const node = workflowStore.nodes.find(n => n.id === props.id)
  if (node) {
    // 实现节点复制逻辑
    console.log('复制节点:', node)
  }
  isOpen.value = false
  emit('open-change', false)
}

const handleDelete = () => {
  if (confirm('确定要删除这个节点吗？')) {
    workflowStore.deleteNode(props.id)
  }
  isOpen.value = false
  emit('open-change', false)
}
</script>

<script lang="ts">
// 菜单图标组件
import { defineComponent, h } from 'vue'

export const DotsVerticalIcon = defineComponent({
  name: 'DotsVerticalIcon',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'currentColor',
      },
      [
        h('circle', { cx: '12', cy: '5', r: '2' }),
        h('circle', { cx: '12', cy: '12', r: '2' }),
        h('circle', { cx: '12', cy: '19', r: '2' }),
      ]
    )
  },
})

export const EditIcon = defineComponent({
  name: 'EditIcon',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
      },
      [
        h('path', { d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }),
        h('path', { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' }),
      ]
    )
  },
})

export const CopyIcon = defineComponent({
  name: 'CopyIcon',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
      },
      [
        h('rect', { x: '9', y: '9', width: '13', height: '13', rx: '2' }),
        h('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }),
      ]
    )
  },
})

export const DuplicateIcon = defineComponent({
  name: 'DuplicateIcon',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
      },
      [
        h('rect', { x: '9', y: '9', width: '13', height: '13', rx: '2' }),
        h('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }),
      ]
    )
  },
})

export const DeleteIcon = defineComponent({
  name: 'DeleteIcon',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
      },
      [
        h('polyline', { points: '3 6 5 6 21 6' }),
        h('path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }),
        h('line', { x1: '10', y1: '11', x2: '10', y2: '17' }),
        h('line', { x1: '14', y1: '11', x2: '14', y2: '17' }),
      ]
    )
  },
})
</script>

<style scoped>
.operator-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  transition: background-color 0.15s;
  cursor: pointer;
  border: none;
  background: transparent;
}

.operator-trigger:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.operator-menu {
  min-width: 160px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0,0, 0.12);
  padding: 4px;
  overflow: hidden;
}
.menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  color: #374151;
  transition: background-color 0.15s;
}
.menu-item:hover {
  background-color: #f3f4f6;
  }
.menu-item.danger {
  color: #dc2626;
  }
.menu-item.danger:hover {
  background-color: #fee2e2;
  }
.menu-divider {
  height: 1px;
  background-color: #e5e7eb;
  margin: 4px 0;
  }  .menu-fade-enter-active,
  .menu-fade-leave-active {
  transition: opacity 0.15s, transform 0.15s;
  }.menu-fade-enter-from,
  .menu-fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>