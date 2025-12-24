<!-- components/workflow/NodeSelector.vue -->
<template>
  <Teleport to="body">
    <div
      v-if="open"
      ref="floatingRef"
      class="node-selector-popup"
      :style="floatingStyles"
      @click.stop
    >
      <div class="node-selector-content">
        <Tabs
          :tabs="tabs"
          :active-tab="activeTab"
          @update:active-tab="handleActiveTabChange"
        />
        <div class="filter-section">
          <Input
            v-if="activeTab === TabsEnum.Blocks"
            v-model="searchText"
            :placeholder="searchPlaceholder"
            @clear="searchText = ''"
          />
          <!-- Tools 和 Sources 的搜索框可以类似地添加 -->
          <Input
            v-else
            v-model="searchText"
            :placeholder="searchPlaceholder"
            @clear="searchText = ''"
          />
        </div>
        <div class="nodes-list">
          <div
            v-for="block in filteredBlocks"
            :key="block.metaData.type"
            class="node-item"
            @click="handleSelect(block.metaData.type)"
          >
            <div class="node-icon">
              <IconPlus />
            </div>
            <div class="node-info">
              <div class="node-title">{{ block.metaData.title }}</div>
              <div class="node-desc">{{ block.metaData.description }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, toRef, computed, watch } from 'vue'
import { useFloating } from '@/composables/useFloating'
import { useTabs, TabsEnum } from '@/composables/useTabs'
import type { NodeDefault, BlockEnum } from '@/types/workflow'
import Tabs from '@/components/base/Tabs.vue'
import Input from '@/components/base/Input.vue'
import IconPlus from '@/components/base/IconPlus.vue'
import { getMockBlocks } from '@/data/mockBlocks'

const props = defineProps<{
  open: boolean
  triggerRef: toRef<HTMLElement | undefined>
}>()

const emit = defineEmits<{
  (e: 'select', type: BlockEnum): void
  (e: 'close'): void
}>()

const floatingRef = ref<HTMLElement>()
const { floatingStyles } = useFloating(toRef(props, 'triggerRef'), floatingRef, {
  placement: 'right-start',
  offset: 6,
})

const searchText = ref('')
const blocks = ref<NodeDefault[]>(getMockBlocks())

const { tabs, activeTab, setActiveTab } = useTabs(false, true, true) // 只显示 Blocks

const handleActiveTabChange = (newTab: TabsEnum) => {
  setActiveTab(newTab)
}

const searchPlaceholder = computed(() => {
  if (activeTab.value === TabsEnum.Blocks) return '搜索工作流节点'
  if (activeTab.value === TabsEnum.Tools) return '搜索工具'
  if (activeTab.value === TabsEnum.Sources) return '搜索数据源'
  return ''
})

const filteredBlocks = computed(() => {
  if (!searchText.value) return blocks.value
  return blocks.value.filter(block =>
    block.metaData.title.toLowerCase().includes(searchText.value.toLowerCase()) ||
    block.metaData.description?.toLowerCase().includes(searchText.value.toLowerCase())
  )
})

const handleSelect = (type: BlockEnum) => {
  emit('select', type)
  emit('close')
}

// 监听 open 状态，当关闭时清空搜索
watch(() => props.open, (newOpen) => {
  if (!newOpen) {
    searchText.value = ''
  }
})
</script>

<style scoped>
.node-selector-popup {
  border-radius: 8px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  background-color: white;
  border: 0.5px solid #e5e7eb;
  overflow: hidden;
}
.node-selector-content {
  width: 320px;
  max-height: 480px;
  display: flex;
  flex-direction: column;
}
.filter-section {
  padding: 8px;
  border-bottom: 0.5px solid #e5e7eb;
}
.nodes-list {
  flex-grow: 1;
  overflow-y: auto;
  padding: 4px;
}
.node-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s;
}
.node-item:hover {
  background-color: #f3f4f6;
}
.node-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-right: 12px;
  color: #6b7280;
  background-color: #f3f4f6;
  border-radius: 6px;
}
.node-info {
  flex-grow: 1;
}
.node-title {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
}
.node-desc {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}
</style>