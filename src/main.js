import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import axios from "axios";
import pinia from './store'

const app = createApp(App)
app.use(router)
app.use(ElementPlus)
app.use(pinia)

app.provide("$axios",axios)
app.mount('#app')

app.config.globalProperties.$axios = axios;
