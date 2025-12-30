import { computed, ref, ComputedRef } from 'vue'
import { BlockEnum } from '../types'
import { useNodesMetaData } from './useNodesMetaData'

const availableBlocksFilter = (nodeType: BlockEnum, inContainer?: boolean) => {
  if (inContainer && (nodeType === BlockEnum.Iteration || nodeType === BlockEnum.Loop || nodeType === BlockEnum.End || nodeType === BlockEnum.DataSource || nodeType === BlockEnum.KnowledgeBase))
    return false

  if (!inContainer && nodeType === BlockEnum.LoopEnd)
    return false

  return true
}

export const useAvailableBlocks = (nodeType?: BlockEnum, inContainer?: boolean) => {
  const {
    nodes: availableNodes,
  } = useNodesMetaData()
  const availableNodesType = computed(() => availableNodes?.value?.map(node => node.metaData.type) || [])
  const availablePrevBlocks = computed(() => {
    if (!nodeType || nodeType === BlockEnum.Start || nodeType === BlockEnum.DataSource
        || nodeType === BlockEnum.TriggerPlugin || nodeType === BlockEnum.TriggerWebhook
        || nodeType === BlockEnum.TriggerSchedule) {
      return []
    }
    return availableNodesType.value
  })
  const availableNextBlocks = computed(() => {
    if (!nodeType || nodeType === BlockEnum.End || nodeType === BlockEnum.LoopEnd || nodeType === BlockEnum.KnowledgeBase)
      return []
    return availableNodesType.value
  })

  const getAvailableBlocks = (currentNodeType?: BlockEnum, currentInContainer?: boolean) => {
    let availablePrevBlocks = availableNodesType.value
    if (!currentNodeType || currentNodeType === BlockEnum.Start || currentNodeType === BlockEnum.DataSource)
      availablePrevBlocks = []

    let availableNextBlocks = availableNodesType.value
    if (!currentNodeType || currentNodeType === BlockEnum.End || currentNodeType === BlockEnum.LoopEnd || currentNodeType === BlockEnum.KnowledgeBase)
      availableNextBlocks = []

    return {
      availablePrevBlocks: availablePrevBlocks.filter(nType => availableBlocksFilter(nType, currentInContainer)),
      availableNextBlocks: availableNextBlocks.filter(nType => availableBlocksFilter(nType, currentInContainer)),
    }
  }

  return {
    getAvailableBlocks,
    availablePrevBlocks: computed(() => availablePrevBlocks?.value?.filter(nType => availableBlocksFilter(nType, inContainer))),
    availableNextBlocks: computed(() => availableNextBlocks?.value?.filter(nType => availableBlocksFilter(nType, inContainer))),
  }
}
