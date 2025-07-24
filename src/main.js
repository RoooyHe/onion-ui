import {createApp} from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import axios from "axios";
import pinia from './store'
import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'
import weekday from 'dayjs/plugin/weekday'
import localData from 'dayjs/plugin/localeData'

const app = createApp(App)
app.use(router)
app.use(ElementPlus, {locale: zhCn})
app.use(pinia)
dayjs.extend(isoWeek)
dayjs.extend(weekday)
dayjs.extend(localData)
dayjs.locale('zh-cn', {
    weekStart: 1,
})

app.provide("$axios", axios)
app.mount('#app')

app.config.globalProperties.$axios = axios;
