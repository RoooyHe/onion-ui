// src/main.ts
import {createApp} from 'vue'
import {createPinia} from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'

// Element Plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 样式文件
import 'uno.css'
import './styles/index.scss'
import {printAllRoutes} from "@utils/debug.ts";
import zhCn from "element-plus/es/locale/lang/zh-cn";

// 创建 Pinia 实例
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
// 在控制台测试
printAllRoutes() // 打印所有路由
// 创建应用
const app = createApp(App)

// 注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

// 注册插件
app.use(ElementPlus, {
    locale: zhCn,
})
app.use(pinia)
app.use(router)

// 挂载应用
app.mount('#app')
