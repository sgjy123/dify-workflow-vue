import { computed } from 'vue'
import {useHooksStore} from '../stores/stores-hooks/hooksStore'
export const useNodesMetaData = () => {
  const hooksStore = useHooksStore()
  // 对应原代码中的 useHooksStore(s => s.availableNodesMetaData)
  const availableNodesMetaData = computed(() => hooksStore.availableNodesMetaData)
  return computed(() => ({
    nodes: availableNodesMetaData.value?.nodes || [],
    nodesMap: availableNodesMetaData.value?.nodesMap || {},
  }))
}
