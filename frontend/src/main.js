import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'

import App from './App.vue'
import router from './router'

// 配置被动事件监听器
const originalAddEventListener = EventTarget.prototype.addEventListener
EventTarget.prototype.addEventListener = function(type, listener, options) {
  if (type === 'wheel' || type === 'mousewheel' || type === 'DOMMouseScroll') {
    if (typeof options === 'boolean') {
      options = { capture: options, passive: true }
    } else if (typeof options === 'object') {
      options = { ...options, passive: true }
    } else {
      options = { passive: true }
    }
  }
  return originalAddEventListener.call(this, type, listener, options)
}

const app = createApp(App)

// 注册Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
app.use(ElementPlus, {
  locale: zhCn,
})

app.mount('#app')
