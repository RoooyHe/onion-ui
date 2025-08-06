// src/store/index.ts (增强版)
import {createPinia} from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

// 创建 Pinia 实例
const pinia = createPinia()

// 使用持久化插件
pinia.use(piniaPluginPersistedstate)

// 全局错误处理
pinia.use(({ store }) => {
    // 为 store actions 添加错误处理
    Object.keys(store).forEach(key => {
        if (typeof store[key] === 'function') {
            const originalFn = store[key]
            store[key] = async function (...args: any[]) {
                try {
                    return await originalFn.apply(this, args)
                } catch (error) {
                    console.error(`[Pinia][Error] ${store.$id}.${key}:`, error)
                    throw error
                }
            }
        }
    })
})

// 开发环境调试
if (import.meta.env.DEV) {
    pinia.use(({ store }) => {
        // 性能监控
        Object.keys(store).forEach(key => {
            if (typeof store[key] === 'function' && !key.startsWith('$')) {
                const originalFn = store[key]
                store[key] = async function (...args: any[]) {
                    const start = performance.now()
                    try {
                        const result = await originalFn.apply(this, args)
                        const end = performance.now()
                        console.log(`[Pinia][Performance] ${store.$id}.${key}: ${(end - start).toFixed(2)}ms`)
                        return result
                    } catch (error) {
                        const end = performance.now()
                        console.error(`[Pinia][Performance] ${store.$id}.${key}: ${(end - start).toFixed(2)}ms (failed)`)
                        throw error
                    }
                }
            }
        })
    })
}

export default pinia

// 工具函数
export const resetAllStores = () => {
    // 重置所有 stores
    const stores = pinia._s
    if (!stores) return
    stores.forEach((store: any) => {
        if (typeof store.$reset === 'function') {
            store.$reset()
        }
    })
    console.log('[Pinia] All stores reset')
}

// 类型导出
export * from 'pinia'
export type { Pinia } from 'pinia'
