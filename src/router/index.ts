// src/router/index.ts
import type {NavigationGuardNext, RouteLocationNormalized, RouteRecordRaw} from 'vue-router'
import {createRouter, createWebHashHistory} from 'vue-router'
import {useMenuStore} from '@/store/menu'
import {useUserStore} from '@/store/user'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import {getToken} from '@/utils/auth'

// 类型定义
interface MenuItem {
    id?: number
    name?: string
    path?: string
    component?: string
    permName?: string
    permKey?: string
    icon?: string
    type?: number
    children?: MenuItem[]
    meta?: RouteMeta
}

interface RouteMeta {
    title?: string
    icon?: string
    requiresAuth?: boolean
    affix?: boolean
    permKey?: string

    [key: string]: any
}

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/LoginForm.vue'),
        meta: {
            title: '登录',
            requiresAuth: false
        }
    },
    {
        path: '/404',
        name: 'NotFound',
        component: () => import('@/views/error/404.vue'),
        meta: {
            title: '页面未找到',
            requiresAuth: false
        }
    },
    {
        path: '/',
        name: 'MainLayout',
        component: () => import('@/components/Layout.vue'),
        meta: {requiresAuth: true},
        children: [
            {
                path: '',
                name: 'WelcomePage',
                component: () => import('@/views/WelcomePage.vue'),
                meta: {
                    title: '首页',
                    icon: 'Home',
                    affix: true
                }
            }
        ]
    }
]

// 异步路由（404 必须放在最后）
export const asyncRoutes: RouteRecordRaw[] = [
    {
        path: '/:pathMatch(.*)*',
        redirect: '/404'
    }
]

// 创建路由器实例
const router = createRouter({
    history: createWebHashHistory(import.meta.env.BASE_URL),
    routes: constantRoutes,
    scrollBehavior: () => ({top: 0})
})

// 路由加载状态配置
NProgress.configure({showSpinner: false})

// 白名单路由
const whiteList: string[] = ['/login', '/404']

/**
 * 全局前置守卫
 */
router.beforeEach(async (
    to: RouteLocationNormalized,
    _from: RouteLocationNormalized,
    next: NavigationGuardNext
) => {
    // 开始进度条
    NProgress.start()

    const userStore = useUserStore()
    const menuStore = useMenuStore()

    // 检查用户是否已登录
    const token = getToken()

    try {
        if (token) {
            if (!userStore.isLoggedIn) {
                userStore.setLoginStatus(true)
            }

            if (to.path === '/login') {
                // 已登录用户访问登录页，重定向到首页
                next({path: '/'})
                NProgress.done()
                return
            }

            // 检查是否已经获取过菜单
            if (!menuStore.hasMenu) {
                try {
                    // 获取菜单数据
                    await menuStore.fetchMenuTree()

                    // 添加动态路由
                    if (menuStore.menuTree && menuStore.menuTree.length > 0) {
                        addDynamicRoutes(menuStore.menuTree)

                        // 确保路由添加完成后再跳转
                        next({...to, replace: true})
                        return
                    }
                } catch (error) {
                    console.error('获取菜单失败:', error)
                    // 获取菜单失败，清除用户状态并跳转到登录页
                    await userStore.logout()
                    next(`/login?redirect=${to.path}`)
                    NProgress.done()
                    return
                }
            }

            next()
        } else {
            // 未登录
            if (whiteList.includes(to.path)) {
                // 在免登录白名单，直接进入
                next()
            } else {
                // 其他页面需要登录
                next(`/login?redirect=${to.path}`)
                NProgress.done()
            }
        }
    } catch (error) {
        console.error('路由守卫错误:', error)
        next(false)
        NProgress.done()
    }
})

/**
 * 全局后置钩子
 */
router.afterEach((to: RouteLocationNormalized) => {
    // 设置页面标题
    document.title = (to.meta?.title as string) || '管理系统'
    // 关闭进度条
    NProgress.done()
})

/**
 * 添加动态路由
 * @param menus - 菜单数据
 * @param parentName - 父级路由名称
 */
export function addDynamicRoutes(menus: MenuItem[], parentName: string = 'MainLayout'): void {
    if (!Array.isArray(menus) || menus.length === 0) return

    menus.forEach(menu => {
        try {
            // 只处理类型为页面的菜单项（假设 type === 2 表示页面）
            if (menu.type === 2 && menu.path) {
                // 确保路径不以 / 开头（子路由）
                const normalizedPath = menu.path.replace(/^\/+/, '')

                // 动态导入组件（需要白名单验证）
                const componentPath = menu.component || 'error/404'

                // 安全检查：确保组件路径符合预期格式
                if (!isValidComponentPath(componentPath)) {
                    console.warn('无效的组件路径:', componentPath)
                    return
                }

                const route: RouteRecordRaw = {
                    path: normalizedPath,
                    name: menu.name || `${menu.component}_${Date.now()}`, // 确保唯一性
                    component: () => importComponent(componentPath),
                    meta: {
                        title: menu.permName || menu.name,
                        permKey: menu.permKey,
                        icon: menu.icon || 'Document'
                    }
                }

                // 添加路由
                router.addRoute(parentName, route)
                console.log('添加动态路由:', route)
            }

            // 递归处理子菜单
            if (menu.children && menu.children.length > 0) {
                addDynamicRoutes(menu.children, menu.name || parentName)
            }
        } catch (error) {
            console.error('添加路由失败:', error, menu)
        }
    })
}

/**
 * 安全导入组件
 * @param componentPath - 组件路径
 * @returns Promise
 */
async function importComponent(componentPath: string): Promise<any> {
    try {
        // 组件路径安全处理
        const safePath = componentPath.replace(/[^a-zA-Z0-9/_-]/g, '')
        return await import(`@/views/${safePath}.vue`)
    } catch (error) {
        console.error('组件导入失败:', componentPath, error)
        // 返回 404 组件作为 fallback
        return import('@/views/error/404.vue')
    }
}

/**
 * 验证组件路径是否安全
 * @param path - 路径
 * @returns boolean
 */
function isValidComponentPath(path: string): boolean {
    // 基本的安全检查
    if (!path) return false

    // 禁止目录遍历
    if (path.includes('../') || path.includes('..\\')) return false

    // 禁止特殊字符
    if (path.includes('\\') || path.startsWith('/')) return false

    // 限制路径长度
    if (path.length > 100) return false

    // 只允许字母、数字、斜杠、下划线和连字符
    const validPattern = /^[a-zA-Z0-9/_-]+$/
    return validPattern.test(path)
}

/**
 * 重置路由 - 使用 Vue Router 4 的正确方式
 */
export function resetRouter(): void {
    const userStore = useUserStore()

    // 移除所有动态添加的路由
    // 遍历 asyncRoutes 并移除它们
    asyncRoutes.forEach(route => {
        if (route.name && router.hasRoute(route.name)) {
            router.removeRoute(route.name)
        }
    })

    // 如果您有自己的动态路由记录，也需要移除
    // 这里假设所有动态路由都有唯一的 name

    // 清除菜单 store
    const menuStore = useMenuStore()
    menuStore.$reset()

    // 清除用户 store 中的相关状态
    userStore.setLoginStatus(false)
    userStore.setUserInfo(null as any)
    userStore.setPermissions([])
}

/**
 * 清除所有动态路由
 * 这个函数用于在登出时清除所有非静态路由
 */
export function clearDynamicRoutes(): void {
    // 获取所有已注册的路由名称
    // 注意：Vue Router 4 不提供直接获取所有路由的方法
    // 我们需要维护一个动态路由名称的记录

    // 如果您有动态路由的记录，可以在这里清除
    // 例如：通过一个全局数组记录添加的路由名称
    if (window.__dynamicRouteNames__) {
        (window.__dynamicRouteNames__ as string[]).forEach(routeName => {
            if (router.hasRoute(routeName)) {
                router.removeRoute(routeName)
            }
        })
        window.__dynamicRouteNames__ = []
    }
}

/**
 * 增强版重置路由函数
 */
export async function enhancedResetRouter(): Promise<void> {
    const userStore = useUserStore()
    const menuStore = useMenuStore()

    try {
        // 清除动态路由
        clearDynamicRoutes()

        // 重置 store 状态
        menuStore.$reset()
        userStore.$reset()

        // 清除 token
        localStorage.removeItem('token')

        console.log('路由和状态已重置')
    } catch (error) {
        console.error('重置路由失败:', error)
    }
}

// 用于记录动态添加的路由名称
declare global {
    interface Window {
        __dynamicRouteNames__: string[]
    }
}

// 如果需要更精确的路由控制，可以扩展 addDynamicRoutes 函数
export function addDynamicRouteWithTracking(
    menus: MenuItem[],
    parentName: string = 'MainLayout'
): void {
    if (!window.__dynamicRouteNames__) {
        window.__dynamicRouteNames__ = []
    }

    const addRoutes = (menuItems: MenuItem[], parent: string) => {
        menuItems.forEach(menu => {
            if (menu.type === 2 && menu.path) {
                const normalizedPath = menu.path.replace(/^\/+/, '')
                const componentPath = menu.component || 'error/404'

                if (isValidComponentPath(componentPath)) {
                    const routeName = menu.name || `${menu.component}_${Date.now()}`

                    const route: RouteRecordRaw = {
                        path: normalizedPath,
                        name: routeName,
                        component: () => importComponent(componentPath),
                        meta: {
                            title: menu.permName || menu.name,
                            permKey: menu.permKey,
                            icon: menu.icon || 'Document'
                        }
                    }

                    router.addRoute(parent, route)
                    window.__dynamicRouteNames__.push(routeName)
                    console.log('添加动态路由:', route)
                }
            }

            if (menu.children && menu.children.length > 0) {
                addRoutes(menu.children, menu.name || parent)
            }
        })
    }

    addRoutes(menus, parentName)
}

/**
 * 根据菜单数据生成路由配置
 * @param menus - 菜单数据
 * @returns 路由配置数组
 */
export function generateRoutes(menus: MenuItem[]): RouteRecordRaw[] {
    const routes: RouteRecordRaw[] = []

    // 实现您的路由生成逻辑
    // 这里是一个简单的示例：
    if (Array.isArray(menus)) {
        menus.forEach(menu => {
            if (menu.type === 2 && menu.path) {
                routes.push({
                    path: menu.path,
                    name: menu.name,
                    component: () => importComponent(menu.component || 'error/404'),
                    meta: {
                        title: menu.permName || menu.name,
                        permKey: menu.permKey,
                        icon: menu.icon
                    }
                })
            }
        })
    }

    return routes
}

export default router
