// src/utils/nodeUtils.ts
import {BlockEnum} from "../types";

export const getNodeIcon = (type: BlockEnum) => {
  const iconMap: Record<string, string> = {
    [BlockEnum.Start]: '▶',
    [BlockEnum.End]: '■',
    [BlockEnum.LLM]: '🤖',
    [BlockEnum.Code]: '💻',
    [BlockEnum.Tool]: '🔧',
    [BlockEnum.KnowledgeRetrieval]: '📚',
    [BlockEnum.QuestionClassifier]: '🔀',
    [BlockEnum.IfElse]: '❓',
    [BlockEnum.HttpRequest]: '🌐',
  }
  return iconMap[type] || '📦'
}
