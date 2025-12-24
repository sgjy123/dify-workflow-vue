// data/mockBlocks.ts
import type { NodeDefault, BlockEnum } from '@/types/workflow'
import type { BlockEnumType, IfElseNodeData } from '@/types/workflow'
import { v4 as uuid4 } from 'uuid'
// 这是一个模拟函数，实际应用中您会从 API 或 store 获取这些数据
export const getMockBlocks = (): NodeDefault[] => {
  // 假设 BlockEnum 和其他类型已从 '@/types/workflow' 导入
  const BlockEnum = {
    LLM: 'llm',
    Code: 'code',
    IfElse: 'if-else',
    KnowledgeRetrieval: 'knowledge-retrieval',
    HttpRequest: 'http-request',
  } as const

  type BlockEnumType = typeof BlockEnum[keyof typeof BlockEnum]

  return [
    {
      metaData: {
        classification: 'logic' as any, // 假设 BlockClassificationEnum
        sort: 1,
        type: BlockEnum.LLM as BlockEnumType,
        title: 'LLM',
        author: 'Dify',
        description: '大型语言模型节点，用于对话、文本生成等。',
      },
      defaultValue: { model: { provider: 'openai', name: 'gpt-3.5-turbo' } },
      checkValid: () => ({ isValid: true }),
    },
    {
      metaData: {
        classification: 'logic' as any,
        sort: 2,
        type: BlockEnum.Code as BlockEnumType,
        title: '代码执行',
        author: 'Dify',
        description: '执行自定义 Python 代码。',
      },
      defaultValue: { code: 'print("Hello World")' },
      checkValid: () => ({ isValid: true }),
    },
    {
      metaData: {
        classification: 'logic',
        sort: 3,
        type: BlockEnum.IfElse,
        title: '条件判断',
        author: 'Dify',
        description: '根据条件分支执行不同的流程。',
        icon: '🔀', // 可选：添加图标
      },
      defaultValue: {
        type: BlockEnum.IfElse,
        title: '条件判断',
        desc: '根据条件分支执行',
        cases: [
          {
            case_id: uuid4(),
            logical_operator: 'and',
            conditions: [],
          },
        ],
        _targetBranches: [
          { id: uuid4(), name: 'IF' },
          { id: 'false', name: 'ELSE' },
        ],
        isInIteration: false,
        isInLoop: false,
      },
      checkValid: (data: IfElseNodeData) => {
        // 验证至少有一个 case
        if (!data.cases || data.cases.length === 0) {
          return { isValid: false, errorMessage: '至少需要一个条件分支' }
        }

        // 验证每个 case 至少有一个条件
        for (const caseItem of data.cases) {
          if (!caseItem.conditions || caseItem.conditions.length === 0) {
            return { isValid: false, errorMessage: '每个条件分支至少需要一个条件' }
          }

          // 验证每个条件都已设置
          for (const condition of caseItem.conditions) {
            if (!condition.variable_selector || condition.variable_selector.length === 0) {
              return { isValid: false, errorMessage: '存在未设置的条件变量' }
            }
            if (!condition.comparison_operator) {
              return { isValid: false, errorMessage: '存在未设置的比较操作符' }
            }
          }
        }

        return { isValid: true }
      },
    },
    {
      metaData: {
        classification: 'tool' as any,
        sort: 4,
        type: BlockEnum.KnowledgeRetrieval as BlockEnumType,
        title: '知识库检索',
        author: 'Dify',
        description: '从知识库中检索相关信息。',
      },
      defaultValue: { query_variable: ['sys', 'query'] },
      checkValid: () => ({ isValid: true }),
    },
    {
      metaData: {
        classification: 'tool' as any,
        sort: 5,
        type: BlockEnum.HttpRequest as BlockEnumType,
        title: 'HTTP 请求',
        author: 'Dify',
        description: '向外部 API 发送 HTTP 请求。',
      },
      defaultValue: { url: 'https://api.example.com', method: 'GET' },
      checkValid: () => ({ isValid: true }),
    },
  ]
}