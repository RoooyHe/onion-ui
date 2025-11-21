// src/router/router-utils.ts
import type {RouteRecordRaw} from 'vue-router'
import router from './index'
import type {MenuItem} from "@/types/router";

let modules = import.meta.glob('../views/**/*.vue', { eager: true })

/**
 * 找到最匹配的组件模块路径
 * 支持大小写不敏感和多种路径格式的模块查找
 */
function findComponentModule(componentPath: string): any {
    // 首先尝试精确匹配
    let moduleEntry = modules[componentPath]
    if (moduleEntry) {
        // 处理 eager: true 情况，模块的 default 属性包含组件
        return moduleEntry.default || moduleEntry
    }

    // 标准化路径：转换为统一格式用于比较
    const normalizeKey = (key: string) => key.toLowerCase().replace(/\\/g, '/')

    const searchKey = normalizeKey(componentPath)
    const matchedKey = Object.keys(modules).find(key => normalizeKey(key) === searchKey)

    if (matchedKey) {
        console.log('📍 路径匹配成功:', componentPath, '->', matchedKey)
        moduleEntry = modules[matchedKey]
        return moduleEntry.default || moduleEntry
    }

    // 如果还没找到，尝试从modules的键中模糊匹配
    const filenamePart = componentPath.split('/').pop() || ''
    const fuzzyMatched = Object.keys(modules).find(key =>
        normalizeKey(key).includes(normalizeKey(filenamePart))
    )

    if (fuzzyMatched) {
        console.warn('⚠️ 使用模糊匹配:', componentPath, '->', fuzzyMatched)
        moduleEntry = modules[fuzzyMatched]
        return moduleEntry.default || moduleEntry
    }

    console.error('❌ 找不到组件:', componentPath)
    return null
}

/**
 * 添加动态路由
 * 确保所有动态路由都添加为MainLayout的子路由，这样在路由跳转时侧边栏和顶部导航栏才会保持不动
 */
export function addDynamicRoutes(menus: MenuItem[], parentName: string = 'MainLayout'): void {
    console.group('🔄 添加动态路由')
    if (!Array.isArray(menus) || menus.length === 0) {
        console.warn('⚠️ 菜单数据为空或无效')
        console.groupEnd()
        return
    }

    // 确保父路由存在
    if (!router.hasRoute(parentName)) {
        console.error(`❌ 父路由 "${parentName}" 不存在，无法添加子路由`)
        console.groupEnd()
        return
    }

    // 初始化动态路由名称数组
    if (!window.__dynamicRouteNames__) {
        window.__dynamicRouteNames__ = []
    }

    const processMenu = (menuItems: MenuItem[], parent: string) => {
        menuItems.forEach(menu => {
            // 只处理类型为2(页面)且有路径的菜单项
            if (menu.type === 2 && menu.path) {
                // 处理组件路径
                let componentPath = menu.component || 'error/404'

                // 标准化路径处理
                if (!componentPath.startsWith('@') && !componentPath.startsWith('.')) {
                    componentPath = `../views/${componentPath}.vue`
                } else if (componentPath.startsWith('@/views/')) {
                    // 将@/views/转换为../views/
                    componentPath = componentPath.replace('@/views/', '../views/')
                    if (!componentPath.endsWith('.vue')) {
                        componentPath += '.vue'
                    }
                } else if (componentPath.startsWith('@/')) {
                    // 处理其他@开头的路径
                    componentPath = componentPath.replace('@/', '../')
                    if (!componentPath.endsWith('.vue')) {
                        componentPath += '.vue'
                    }
                }

                console.log('📂 查找组件:', componentPath)

                // 查找实际的模块
                const component = findComponentModule(componentPath)

                // 生成唯一路由名称
                const routeName = menu.permName || `dynamic_page_${menu.id || Date.now()}_${Math.random().toString(36).substr(2, 5)}`
                let uniqueRouteName = routeName
                let counter = 1

                // 确保路由名称唯一
                while (router.hasRoute(uniqueRouteName)) {
                    uniqueRouteName = `${routeName}_${counter++}`
                }

                // 创建路由配置
                const notFoundModule = modules['../views/error/404.vue']
                const fallbackComponent = notFoundModule?.default || notFoundModule

                const route: RouteRecordRaw = {
                    path: menu.path.startsWith('/') ? menu.path.substring(1) : menu.path, // 确保子路由路径不以/开头
                    name: uniqueRouteName,
                    component: component || fallbackComponent,
                    meta: {
                        title: menu.permName || '未命名页面',
                        permKey: menu.permKey,
                        icon: menu.icon || 'Document',
                        requiresAuth: true
                    }
                }

                try {
                    // 添加为父路由的子路由
                    router.addRoute(parent, route)
                    window.__dynamicRouteNames__.push(uniqueRouteName)
                    console.log('✅ 成功添加页面路由:', route.path, '名称:', uniqueRouteName)
                } catch (error) {
                    console.error('❌ 添加路由失败:', error, route)
                }
            }

            // 递归处理子菜单（包括目录下的页面）
            if (menu.children && menu.children.length > 0) {
                processMenu(menu.children, parent)
            }
        })
    }

    // 开始处理菜单树
    processMenu(menus, parentName)

    // 调试：打印所有已注册的模块
    console.log('📚 已注册的模块数:', Object.keys(modules).length)
    console.log('🗂️ 已注册的模块列表:', Object.keys(modules))

    console.groupEnd()
}

/**
 * 清除所有动态路由
 * 这个函数用于在登出时清除所有非静态路由
 */
export function clearDynamicRoutes(): void {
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
 * 用于记录动态添加的路由名称
 */
declare global {
    interface Window {
        __dynamicRouteNames__: string[]
    }
}

/**
 * 根据菜单数据生成路由配置
 * @param menus - 菜单数据
 * @returns 路由配置数组
 */
export function generateRoutes(menus: MenuItem[]): RouteRecordRaw[] {
    console.group('🚀 生成路由配置')
    const routes: RouteRecordRaw[] = []

    const processMenu = (menuItems: MenuItem[]): void => {
        menuItems.forEach(menu => {
            console.log('处理菜单项:', JSON.stringify({
                name: menu.permName,
                type: menu.type,
                path: menu.path,
                component: menu.component
            }, null, 2))

            if (menu.type === 2 && menu.path) {

                // 生成唯一路由名称
                const routeName = menu.permName || `page_${menu.id || Date.now()}_${Math.random().toString(36).substr(2, 5)}`

                const route: RouteRecordRaw = {
                    path: menu.path,
                    name: routeName,
                    component: () => menu.component || 'error/404',
                    meta: {
                        title: menu.permName || '未命名页面',
                        permKey: menu.permKey,
                        icon: menu.icon || 'Document',
                        requiresAuth: true
                    }
                }

                routes.push(route)
                console.log('✅ 添加页面路由:', route.path, '名称:', route.name)
            } else if (menu.type === 1) {
                console.log('📁 处理目录类型:', menu.permName)
            } else {
                console.log('⏭️ 跳过项 - 类型:', menu.type, '名称:', menu.permName)
            }

            // 递归处理子菜单（包括目录和页面的子项）
            if (menu.children && menu.children.length > 0) {
                processMenu(menu.children)
            }
        })
    }

    if (Array.isArray(menus) && menus.length > 0) {
        processMenu(menus)
    }
    console.log('🎯 最终生成的路由:', routes)
    console.groupEnd()
    return routes
}

/**
 * 将PermissionItem转换为MenuItem
 * @param permissions 权限列表
 */
export function convertPermissionsToMenuItems(permissions: any[]): MenuItem[] {
    return permissions.map(perm => {
        const menuItem: MenuItem = {
            id: perm.id,
            permName: perm.name,
            permKey: perm.key,
            path: perm.path,
            component: perm.component || '',
            icon: perm.icon || '',
            type: perm.type,
            children: perm.children ? convertPermissionsToMenuItems(perm.children) : []
        }
        return menuItem
    })
}
