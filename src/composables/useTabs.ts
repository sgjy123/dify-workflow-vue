// composables/useTabs.ts
import { ref, computed } from 'vue'

export enum TabsEnum {
  Blocks = 'blocks',
  Tools = 'tools',
  Sources = 'sources',
}

export const useTabs = (noBlocks?: boolean, noSources?: boolean, noTools?: boolean) => {
  // 硬编码中文，不使用国际化
  const tabs = computed(() => {
    const t = (key: string) => key // 模拟 t 函数，直接返回 key
    return [
      ...(noBlocks ? [] : [{ key: TabsEnum.Blocks, name: '工作流节点' }]),
      ...(noSources ? [] : [{ key: TabsEnum.Sources, name: '数据源' }]),
      ...(noTools ? [] : [{ key: TabsEnum.Tools, name: '工具' }]),
    ]
  })

  const initialTab = computed(() => {
    if (noBlocks) return noTools ? TabsEnum.Sources : TabsEnum.Tools
    if (noTools) return noBlocks ? TabsEnum.Sources : TabsEnum.Blocks
    return TabsEnum.Blocks
  })

  const activeTab = ref(initialTab.value)

  const setActiveTab = (newTab: TabsEnum) => {
    activeTab.value = newTab
  }

  return {
    tabs,
    activeTab,
    setActiveTab,
  }
}