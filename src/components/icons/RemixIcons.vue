<script lang="ts">
import { defineComponent, h } from 'vue'

// RiLoader2Line - 加载图标
export const RiLoader2Line = defineComponent({
  name: 'RiLoader2Line',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        class: 'remix-icon',
      },
      [
        h('path', {
          d: 'M18.364 5.636L16.95 7.05A7 7 0 1 0 19 12h2a9 9 0 1 1-2.636-6.364z',
        }),
      ]
    )
  },
})

// RiCheckboxCircleFill - 成功图标
export const RiCheckboxCircleFill = defineComponent({
  name: 'RiCheckboxCircleFill',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        class: 'remix-icon',
      },
      [
        h('path', {
          d: 'M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-.997-6l7.07-7.071-1.414-1.414-5.656 5.657-2.829-2.829-1.414 1.414L11.003 16z',
        }),
      ]
    )
  },
})

// RiErrorWarningFill - 错误图标
export const RiErrorWarningFill = defineComponent({
  name: 'RiErrorWarningFill',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        class: 'remix-icon',
      },
      [
        h('path', {
          d: 'M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-7v2h2v-2h-2zm0-8v6h2V7h-2z',
        }),
      ]
    )
  },
})

// RiAlertFill - 警告图标
export const RiAlertFill = defineComponent({
  name: 'RiAlertFill',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        class: 'remix-icon',
      },
      [
        h('path', {
          d: 'M12.866 3l9.526 16.5a1 1 0 0 1-.866 1.5H2.474a1 1 0 0 1-.866-1.5L11.134 3a1 1 0 0 1 1.732 0zM11 16v2h2v-2h-2zm0-7v5h2V9h-2z',
        }),
      ]
    )
  },
})

// RiPlayLargeLine - 播放图标
export const RiPlayLargeLine = defineComponent({
  name: 'RiPlayLargeLine',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        class: 'remix-icon',
      },
      [
        h('path', {
          d: 'M19.376 12.416L8.777 19.482A.5.5 0 0 1 8 19.066V4.934a.5.5 0 0 1 .777-.416l10.599 7.066a.5.5 0 0 1 0 .832z',
        }),
      ]
    )
  },
})

// Stop - 停止图标
export const Stop = defineComponent({
  name: 'Stop',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        class: 'remix-icon',
      },
      [
        h('path', {
          d: 'M6 6h12v12H6z',
        }),
      ]
    )
  },
})
</script>

<style>
.remix-icon {
  display: inline-block;
  width: 1em;
  height: 1em;
}
</style>