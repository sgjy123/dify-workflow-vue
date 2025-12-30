<!-- PanelContextMenu.vue -->
<template>
  <div
    v-if="store.panelMenu"
    ref="menuRef"
    class="workflow-contextmenu"
    :style="{
      left: `${store.panelMenu.left}px`,
      top: `${store.panelMenu.top}px`
    }"
  >
    <div class="menu-item" ref="addBlockTriggerRef" @click="handleAddBlock">
      <span>添加节点</span>
      <ShortcutsName>A</ShortcutsName>
    </div>

    <div class="menu-item" @click="handleAddNoteClick">
      <span>添加注释</span>
      <ShortcutsName>N</ShortcutsName>
    </div>

    <Divider />

    <div
      class="menu-item"
      :class="{ disabled: !store.clipboardElements.nodes.length }"
      @click="handlePasteClick"
    >
      <span>粘贴</span>
      <ShortcutsName>⌘V</ShortcutsName>
    </div>

    <Divider />

    <div class="menu-item" @click="handleRunClick">
      <span>运行</span>
      <ShortcutsName>⌘R</ShortcutsName>
    </div>

    <Divider />

    <div class="menu-item" @click="handleExportClick">
      <span>导出</span>
    </div>

    <div class="menu-item" @click="handleImportClick">
      <span>导入</span>
    </div>

    <!-- 🔧 NodeSelector 组件 -->
    <NodeSelector
      :open="showNodeSelector"
      :trigger-ref="addBlockTriggerRef"
      @select="handleNodeSelectorSelect"
      @close="handleNodeSelectorClose"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useWorkflowStore } from '@/stores/workflow'
import { useNodeInteractions, usePanelInteractions } from '@/composables/useNodeInteractions'
import { useVueFlow } from '@vue-flow/core'
import Divider from '@/components/base/Divider.vue'
import ShortcutsName from './ShortcutsName.vue'
import NodeSelector from '@/components/workflow/NodeSelector.vue'
import { BlockEnum } from '@/types/workflow'
import { getMockBlocks } from '@/data/mockBlocks'

// 🔧 导入节点类型常量
const CUSTOM_NODE = 'custom' // 根据你的实际定义调整
const NOTE_NODE = 'note'

const store = useWorkflowStore()
const menuRef = ref<HTMLDivElement>()
const addBlockTriggerRef = ref<HTMLDivElement>()
const { addNodes, addEdges } = useVueFlow()

const { handleNodesPaste } = useNodeInteractions()
const {
  handlePaneContextmenuCancel,
  handleNodeContextmenuCancel,
  handleAddNote,
  handleStartWorkflowRun,
  exportCheck,
} = usePanelInteractions()

const showNodeSelector = ref(false)
const savedMenuPosition = ref<{ x: number; y: number } | null>(null)

// 🔧 获取所有可用的节点配置
const availableBlocks = getMockBlocks()

watch(() => store.panelMenu, (newMenu) => {
  if (newMenu) {
    handleNodeContextmenuCancel()
    savedMenuPosition.value = { x: newMenu.left, y: newMenu.top }
  }
})

// 🔧 改进：点击外部关闭所有菜单（包括二级菜单）
const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  const clickedOutsideMenu = menuRef.value && !menuRef.value.contains(target)
  const clickedOutsideNodeSelector = !target.closest('.node-selector-popup')

  if (clickedOutsideMenu && clickedOutsideNodeSelector) {
    showNodeSelector.value = false
    handlePaneContextmenuCancel()
    savedMenuPosition.value = null
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

const handleAddBlock = () => {
  showNodeSelector.value = true
}

const handleNodeSelectorSelect = (nodeType: BlockEnum) => {
  const position = savedMenuPosition.value ||
    (store.panelMenu ? { x: store.panelMenu.left, y: store.panelMenu.top } : { x: 100, y: 100 })

  showNodeSelector.value = false
  handlePaneContextmenuCancel()

  const blockConfig = availableBlocks.find(block => block.metaData.type === nodeType)

  if (!blockConfig) {
    console.error(`未找到节点类型 ${nodeType} 的配置`)
    savedMenuPosition.value = null
    return
  }

  // ✅ 特殊处理 If-Else 节点
  const nodeData = {
    ...blockConfig.defaultValue,
    selected: false,
  }

  // ✅ 为 If-Else 生成唯一的 case_id 和 branch id
  if (nodeType === BlockEnum.IfElse) {
    const caseId = `case_${Date.now()}`
    nodeData.cases = [
      {
        case_id: caseId,
        logical_operator: 'and',
        conditions: [],
      },
    ]
    nodeData._targetBranches = [
      { id: caseId, name: 'IF' },
      { id: 'false', name: 'ELSE' },
    ]
  }

  const newNode = {
    id: `${nodeType}_${Date.now()}`,
    type: 'custom',
    position: { x: position.x, y: position.y },
    data: nodeData,
  }

  console.log('✅ 添加节点:', newNode)
  addNodes([newNode])

  savedMenuPosition.value = null
}

const handleNodeSelectorClose = () => {
  showNodeSelector.value = false
}

// 🔧 新增：添加注释节点功能
const handleAddNoteClick = () => {
  // 获取位置
  const position = savedMenuPosition.value ||
    (store.panelMenu ? { x: store.panelMenu.left, y: store.panelMenu.top } : { x: 100, y: 100 })

  // 创建注释节点
  const newNoteNode = {
    id: `note_${Date.now()}`,
    type: NOTE_NODE, // 🔧 使用 note 类型
    position: { x: position.x, y: position.y },
    data: {
      title: '注释',
      desc: '在这里添加注释内容...',
      type: 'note',
      selected: false,
    },
  }

  console.log('✅ 添加注释节点:', newNoteNode)
  addNodes([newNoteNode])

  // 关闭菜单
  handlePaneContextmenuCancel()
  savedMenuPosition.value = null
}

const handleRunClick = () => {
  handleStartWorkflowRun()
  handlePaneContextmenuCancel()
  savedMenuPosition.value = null
}

const handlePasteClick = () => {
  if (store.clipboardElements.nodes.length) {
    const result = handleNodesPaste()
    if (result && result.nodes && result.nodes.length > 0) {
      addNodes(result.nodes)
      if (result.edges && result.edges.length > 0) {
        addEdges(result.edges)
      }
      console.log(`✅ 粘贴成功:${result.nodes.length} 个节点,${result.edges.length} 条边`)
    } else {
      console.warn('粘贴失败:未返回有效节点')
    }
    handlePaneContextmenuCancel()
    savedMenuPosition.value = null
  }
}

const handleExportClick = () => {
  exportCheck()
  handlePaneContextmenuCancel()
  savedMenuPosition.value = null
}

const handleImportClick = () => {
  store.setShowImportDSLModal(true)
  handlePaneContextmenuCancel()
  savedMenuPosition.value = null
}
</script>

<style scoped>
.workflow-contextmenu {
  position: fixed;
  z-index: 1000;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  padding: 4px 0;
  min-width: 200px;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  cursor: pointer;
  transition: background-color 0.15s;
  font-size: 14px;
}

.menu-item:hover:not(.disabled) {
  background-color: #f3f4f6;
}

.menu-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
