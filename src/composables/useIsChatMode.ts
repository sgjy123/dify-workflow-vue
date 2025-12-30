export const useIsChatMode = () => {
    const appDetail = {
        mode: 'advanced-chat'
    }

    return appDetail?.mode === 'advanced-chat'
}
