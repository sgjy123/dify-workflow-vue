<template>
  <div
    v-if="open"
    ref="selectorRef"
    :class="[
      typeof triggerClassName === 'function'
        ? triggerClassName(open)
        : triggerClassName,
    ]"
  >
    <div v-if="isParentHovered || isSelected" class="add-button" @click="$emit('add-case')">
      <div
        class="plus-icon w-4 h-4 leading-4 flex items-center justify-center rounded-full bg-components-button-primary-bg text-text-primary-on-surface hover:bg-components-button-primary-bg-hover"
        >+</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { BlockEnum } from "@/types/workflow";
import BlockIcon from "./../block-icon/BlockIcon.vue";

interface Props {
  open: boolean;
  availableBlocksTypes: BlockEnum[];
  asChild?: boolean;
  placement?: "left" | "right" | "bottom";
  triggerClassName?: string | ((open: boolean) => string);
  isParentHovered?: boolean;
  isSelected?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  asChild: false,
  placement: "right",
});

const emit = defineEmits<{
  "open-change": [value: boolean];
  select: [type: BlockEnum, toolDefaultValue?: any];
  "add-case": [];
}>();

const selectorRef = ref<HTMLElement | null>(null);
const searchText = ref("");

const selectorStyle = computed(() => {
  const styles: Record<string, string> = {
    position: "absolute",
    zIndex: "1000",
  };

  switch (props.placement) {
    case "left":
      styles.right = "100%";
      styles.marginRight = "8px";
      break;
    case "right":
      styles.left = "100%";
      styles.marginLeft = "8px";
      break;
    case "bottom":
      styles.top = "100%";
      styles.marginTop = "8px";
      break;
  }

  return styles;
});

// 节点分类
const categories = computed(() =>
  [
    {
      name: "基础",
      blocks: [BlockEnum.Start, BlockEnum.End, BlockEnum.Answer].filter(
        (block) => props.availableBlocksTypes.includes(block)
      ),
    },
    {
      name: "AI",
      blocks: [
        BlockEnum.LLM,
        BlockEnum.KnowledgeRetrieval,
        BlockEnum.Agent,
      ].filter((block) => props.availableBlocksTypes.includes(block)),
    },
    {
      name: "逻辑",
      blocks: [
        BlockEnum.IfElse,
        BlockEnum.QuestionClassifier,
        BlockEnum.Iteration,
        BlockEnum.Loop,
      ].filter((block) => props.availableBlocksTypes.includes(block)),
    },
    {
      name: "工具",
      blocks: [
        BlockEnum.Tool,
        BlockEnum.Code,
        BlockEnum.HttpRequest,
        BlockEnum.ParameterExtractor,
      ].filter((block) => props.availableBlocksTypes.includes(block)),
    },
    {
      name: "数据",
      blocks: [
        BlockEnum.VariableAssigner,
        BlockEnum.VariableAggregator,
        BlockEnum.ListFilter,
        BlockEnum.DocExtractor,
        BlockEnum.DataSource,
      ].filter((block) => props.availableBlocksTypes.includes(block)),
    },
  ].filter((category) => category.blocks.length > 0)
);

const filteredCategories = computed(() => {
  if (!searchText.value.trim()) {
    return categories.value;
  }

  const search = searchText.value.toLowerCase();
  return categories.value
    .map((category) => ({
      ...category,
      blocks: category.blocks.filter((block) =>
        getBlockName(block).toLowerCase().includes(search)
      ),
    }))
    .filter((category) => category.blocks.length > 0);
});

const handleSelect = (type: BlockEnum) => {
  emit("select", type);
  emit("open-change", false);
  searchText.value = "";
};

const getBlockName = (type: BlockEnum): string => {
  const names: Record<BlockEnum, string> = {
    [BlockEnum.Start]: "开始",
    [BlockEnum.End]: "结束",
    [BlockEnum.Answer]: "回答",
    [BlockEnum.LLM]: "LLM",
    [BlockEnum.KnowledgeRetrieval]: "知识检索",
    [BlockEnum.QuestionClassifier]: "问题分类器",
    [BlockEnum.IfElse]: "条件分支",
    [BlockEnum.Code]: "代码执行",
    [BlockEnum.TemplateTransform]: "模板转换",
    [BlockEnum.HttpRequest]: "HTTP请求",
    [BlockEnum.VariableAssigner]: "变量赋值",
    [BlockEnum.VariableAggregator]: "变量聚合",
    [BlockEnum.Tool]: "工具",
    [BlockEnum.ParameterExtractor]: "参数提取",
    [BlockEnum.Iteration]: "迭代",
    [BlockEnum.DocExtractor]: "文档提取",
    [BlockEnum.ListFilter]: "列表过滤",
    [BlockEnum.IterationStart]: "迭代开始",
    [BlockEnum.Assigner]: "赋值器",
    [BlockEnum.Agent]: "智能体",
    [BlockEnum.Loop]: "循环",
    [BlockEnum.LoopStart]: "循环开始",
    [BlockEnum.LoopEnd]: "循环结束",
    [BlockEnum.DataSource]: "数据源",
    [BlockEnum.DataSourceEmpty]: "空数据源",
    [BlockEnum.KnowledgeBase]: "知识库",
  };
  return names[type] || type;
};

// 点击外部关闭
watch(
  () => props.open,
  (newVal) => {
    if (newVal) {
      setTimeout(() => {
        document.addEventListener("click", handleClickOutside);
      }, 0);
    } else {
      document.removeEventListener("click", handleClickOutside);
    }
  }
);

const handleClickOutside = (e: MouseEvent) => {
  if (selectorRef.value && !selectorRef.value.contains(e.target as Node)) {
    emit("open-change", false);
  }
};
</script>

<style scoped>
.add-button {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 4px;
}
.plus-icon {
  cursor: pointer;
  transition: all 0.2s ease;
  color: white;
  font-size: 14px;
  font-weight: bold;
  background-color: #3b82f6;
}
.plus-icon:hover {
  transform: scale(1.1);
  background-color: #2563eb;
}

.selector-header {
  padding: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #3b82f6;
}

.selector-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.category-group {
  margin-bottom: 12px;
}

.category-group:last-child {
  margin-bottom: 0;
}

.category-title {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  padding: 8px 8px 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.block-option {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s;
  font-size: 14px;
}

.block-option:hover {
  background-color: #f3f4f6;
}

.empty-state {
  padding: 32px 16px;
  text-align: center;
  color: #9ca3af;
  font-size: 14px;
}
</style>
