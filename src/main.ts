import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import './main.css'
import { createI18n } from 'vue-i18n'
const app = createApp(App)
const pinia = createPinia()

const i18n = createI18n({
  legacy: false, // 【关键】必须设置为 false 才能使用 Composition API
  locale: 'zh-CN', // 设置默认语言
  messages: {
    en: {
      // 在这里提供你的英文翻译
      // 'workflow.nodes.ifElse.conditionNotSetup': 'Condition not set'
    },
    zh: {
      // 在这里提供你的中文翻译
      // 'workflow.nodes.ifElse.conditionNotSetup': '条件未设置'
    }
  }
})


app.use(i18n)
app.use(pinia)
app.mount('#app')
