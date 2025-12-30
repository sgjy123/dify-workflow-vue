// stores/hooksStore.js
import { defineStore } from 'pinia'

export const useHooksStore = defineStore('hooks', {
    state: () => ({
        availableNodesMetaData: {
            nodes: [],
            nodesMap: undefined
        },
        refreshAll: function(props) {
            Object.assign(this, props)
        },
        doSyncWorkflowDraft: async (notRefreshWhenSyncError, callback) => {
            // 实现逻辑
        },
        syncWorkflowDraftWhenPageClose: () => {
            // 实现逻辑
        },
        handleRefreshWorkflowDraft: () => {
            // 实现逻辑
        },
        handleBackupDraft: () => {
            // 实现逻辑
        },
        handleLoadBackupDraft: () => {
            // 实现逻辑
        },
        handleRestoreFromPublishedWorkflow: (...args) => {
            // 实现逻辑
        },
        handleRun: (params, callback, options) => {
            // 实现逻辑
        },
        handleStopRun: (...args) => {
            // 实现逻辑
        },
        handleStartWorkflowRun: () => {
            // 实现逻辑
        },
        handleWorkflowStartRunInWorkflow: () => {
            // 实现逻辑
        },
        handleWorkflowStartRunInChatflow: () => {
            // 实现逻辑
        },
        handleWorkflowTriggerScheduleRunInWorkflow: (nodeId) => {
            // 实现逻辑
        },
        handleWorkflowTriggerWebhookRunInWorkflow: (params) => {
            // 实现逻辑
        },
        handleWorkflowTriggerPluginRunInWorkflow: (nodeId) => {
            // 实现逻辑
        },
        handleWorkflowRunAllTriggersInWorkflow: (nodeIds) => {
            // 实现逻辑
        },
        getWorkflowRunAndTraceUrl: (runId) => {
            return { runUrl: '', traceUrl: '' }
        },
        exportCheck: async () => {
            // 实现逻辑
        },
        handleExportDSL: async (include, flowId) => {
            // 实现逻辑
        },
        fetchInspectVars: async (params) => {
            // 实现逻辑
        },
        hasNodeInspectVars: (nodeId) => {
            // 实现逻辑
            return false
        },
        hasSetInspectVar: (nodeId, name, sysVars, conversationVars) => {
            // 实现逻辑
            return false
        },
        fetchInspectVarValue: async (selector, schemaTypeDefinitions) => {
            // 实现逻辑
        },
        editInspectVarValue: async (nodeId, varId, value) => {
            // 实现逻辑
        },
        renameInspectVarName: async (nodeId, oldName, newName) => {
            // 实现逻辑
        },
        appendNodeInspectVars: (nodeId, payload, allNodes) => {
            // 实现逻辑
        },
        deleteInspectVar: async (nodeId, varId) => {
            // 实现逻辑
        },
        deleteNodeInspectorVars: async (nodeId) => {
            // 实现逻辑
        },
        deleteAllInspectorVars: async () => {
            // 实现逻辑
        },
        isInspectVarEdited: (nodeId, name) => {
            // 实现逻辑
            return false
        },
        resetToLastRunVar: async (nodeId, varId) => {
            // 实现逻辑
        },
        invalidateSysVarValues: () => {
            // 实现逻辑
        },
        resetConversationVar: async (varId) => {
            // 实现逻辑
        },
        invalidateConversationVarValues: () => {
            // 实现逻辑
        }
    }),

    actions: {
        updateAvailableNodesMetaData(data) {
            this.availableNodesMetaData = data
        }
    }
})

// 对应的 API 访问函数
export const useHooksStoreApi = () => {
    return useHooksStore()
}
