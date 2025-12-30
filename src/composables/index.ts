/**
 * Composables 统一导出文件
 * 导出所有可用的 composable 函数
 */

// 导入各个 composable 函数
import { useFloating } from './useFloating'
import { useKeyboard } from './useKeyboard'
import { useNodeInteractions } from './useNodeInteractions'
import { useNodeIterationInteractions } from './useNodeIterationInteractions'
import { useNodeLoopInteractions } from './useNodeLoopInteractions'
import { useNodesReadOnly } from './useNodesReadOnly'
import { useTabs } from './useTabs'
import { useAvailableBlocks } from './useAvailableBlocks'
import { useIsChatMode } from './useIsChatMode'

// 统一导出所有 composable 函数
// 注意：为了兼容性，将 useNodeInteractions 也导出为 useNodesInteractions（复数形式）
export {
  useFloating,
  useKeyboard,
  useNodeInteractions,
  useNodeIterationInteractions,
  useNodeLoopInteractions,
  useNodesReadOnly,
  useTabs,
  // 兼容别名
  useNodeInteractions as useNodesInteractions,
  useAvailableBlocks,
  useIsChatMode
}
