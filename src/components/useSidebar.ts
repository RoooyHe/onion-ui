// src/composables/useSidebar.ts
import { ref, onMounted } from 'vue'
import { localStore } from '@/utils'

// 创建一个单例模式的侧边栏状态管理
// 使用模块级别的变量，确保所有组件共享同一个状态
const isCollapse = ref<boolean>(localStore.get('sidebarStatus') === '1')

/**
 * 切换侧边栏折叠状态
 */
const toggleSidebar = (): void => {
    isCollapse.value = !isCollapse.value
    localStore.set('sidebarStatus', isCollapse.value ? '1' : '0')
    console.log('侧边栏状态已切换:', isCollapse.value)
}

/**
 * 设置折叠状态（可由外部调用）
 */
const setCollapse = (value: boolean): void => {
    isCollapse.value = value
    localStore.set('sidebarStatus', value ? '1' : '0')
}

// 初始化时确保状态同步
if (typeof window !== 'undefined') {
    localStore.set('sidebarStatus', isCollapse.value ? '1' : '0')
}

// 导出单例
export function useSidebar() {
    return {
        isCollapse,
        toggleSidebar,
        setCollapse
    }
}
