// src/router/router-utils.ts
import type {RouteRecordRaw} from 'vue-router'
import router from './index'
import type {MenuItem} from "@/types/router";

// 使用动态导入，而不是 eager 加载，这样可以在任何时候加载模块
const viewsModules = import.meta.glob('../views/**/*.vue')

/**
 * 根据多种路径格式尝试动态加载组件
 * 支持大小写不敏感的路径匹配
 */
async function loadComponentModule(componentPath: string): Promise<any> {
    // 尝试的路径列表（多种格式）
    const pathVariations = [
        componentPath,
        componentPath.toLowerCase(),
        componentPath.replaceAll('-', ''),
        // 尝试去掉 .vue 后缀再加回
        componentPath.endsWith('.vue') ? componentPath : componentPath + '.vue',
        (componentPath.endsWith('.vue') ? componentPath.slice(0, -4) : componentPath).toLowerCase() + '.vue',
    ]

    // 获取所有可用的键
    const availableKeys = Object.keys(viewsModules)
    const normalizeKey = (key: string) => key.toLowerCase().replace(/\\/g, '/').replace(/-/g, '')

    const normalizedSearch = normalizeKey(componentPath)

    // 第一阶段：精确匹配或标准化匹配
    for (const path of pathVariations) {
        if (viewsModules[path]) {
            console.log('✅ 精确匹配成功:', componentPath, '->', path)
            const module = await viewsModules[path]()
            return module.default || module
        }
    }

    // 第二阶段：模糊匹配（通过标准化路径匹配）
    const fuzzyMatched = availableKeys.find(key =>
        normalizeKey(key) === normalizedSearch
    )

    if (fuzzyMatched) {
        console.log('✅ 模糊匹配成功:', componentPath, '->', fuzzyMatched)
        const module = await viewsModules[fuzzyMatched]()
        return module.default || module
    }

    // 第三阶段：通过文件名部分匹配
    const filenamePart = componentPath.split('/').pop() || ''
    const normalizedFileName = normalizeKey(filenamePart)

    const filenameMatched = availableKeys.find(key =>
        normalizeKey(key).includes(normalizedFileName)
    )

    if (filenameMatched) {
        console.warn('⚠️ 文件名匹配:', componentPath, '->', filenameMatched)
        const module = await viewsModules[filenameMatched]()
        return module.default || module
    }

    console.error('❌ 找不到组件:', componentPath)
    console.error('   可用的模块:', availableKeys)
    return null
}

/**
 * 添加动态路由（异步版本）
 * 确保所有动态路由都添加为MainLayout的子路由，这样在路由跳转时侧边栏和顶部导航栏才会保持不动
 */
export async function addDynamicRoutes(menus: MenuItem[], parentName: string = 'MainLayout'): Promise<void> {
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

    const processMenu = async (menuItems: MenuItem[], parent: string): Promise<void> => {
        for (const menu of menuItems) {
            // 只处理类型为2(页面)且有路径的菜单项
            if (menu.type === 2 && menu.path) {
                // 处理组件路径
                let componentPath = menu.component || 'error/404'

                // 标准化路径处理
                if (!componentPath.startsWith('@') && !componentPath.startsWith('.')) {
                    componentPath = `../views/${componentPath}`
                } else if (componentPath.startsWith('@/views/')) {
                    // 将@/views/转换为../views/
                    componentPath = componentPath.replace('@/views/', '../views/')
                } else if (componentPath.startsWith('@/')) {
                    // 处理其他@开头的路径
                    componentPath = componentPath.replace('@/', '../')
                }

                // 确保不重复添加 .vue 扩展名
                if (!componentPath.endsWith('.vue')) {
                    componentPath += '.vue'
                }

                console.log('📂 加载组件:', componentPath)

                try {
                    // 异步加载组件
                    const component = await loadComponentModule(componentPath)

                    // 生成唯一路由名称
                    const routeName = menu.permName || `dynamic_page_${menu.id || Date.now()}_${Math.random().toString(36).substr(2, 5)}`
                    let uniqueRouteName = routeName
                    let counter = 1

                    // 确保路由名称唯一
                    while (router.hasRoute(uniqueRouteName)) {
                        uniqueRouteName = `${routeName}_${counter++}`
                    }

                    // 定义fallback组件（动态导入）
                    const route: RouteRecordRaw = {
                        path: menu.path.startsWith('/') ? menu.path.substring(1) : menu.path,
                        name: uniqueRouteName,
                        component: component || (() => import('@/views/error/404.vue')),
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
                } catch (error) {
                    console.error('❌ 加载组件失败:', componentPath, error)
                }
            }

            // 递归处理子菜单（包括目录下的页面）
            if (menu.children && menu.children.length > 0) {
                await processMenu(menu.children, parent)
            }
        }
    }

    // 开始处理菜单树
    await processMenu(menus, parentName)

    // 调试：打印所有已注册的模块
    console.log('📚 已注册的模块数:', Object.keys(viewsModules).length)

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
