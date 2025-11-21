// src/router/router-utils.ts
import type {RouteRecordRaw} from 'vue-router'
import { defineAsyncComponent } from 'vue'
import router from './index'
import type {MenuItem} from "@/types/router";

// 使用动态导入，而不是 eager 加载，这样可以在任何时候加载模块
const viewsModules = import.meta.glob('../views/**/*.vue')

/**
 * 根据多种路径格式尝试动态加载组件
 * 支持大小写不敏感的路径匹配
 */
async function loadComponentModule(componentPath: string): Promise<any> {
    try {
        console.log('加载组件:', componentPath)

        // 获取所有可用的键
        const availableKeys = Object.keys(viewsModules)

        // 标准化路径以便比较
        const normalizePath = (p: string): string => {
            return p
                .toLowerCase()
                .replace(/\\/g, '/')           // 反斜杠转斜杠
                .replace(/\.vue$/i, '')        // 移除.vue扩展
                .replace(/\.\.\//g, '')        // 移除../
                .replace(/^views\//i, '')      // 移除views/前缀
                .trim()
        }

        const searchPath = normalizePath(componentPath)
        console.log('标准化搜索:', searchPath)

        // 遍历所有可用的模块
        for (const key of availableKeys) {
            const normalizedKey = normalizePath(key)

            // 检查是否匹配
            if (normalizedKey === searchPath || normalizedKey.endsWith('/' + searchPath)) {
                console.log('组件加载成功:', componentPath, '->', key)
                const module = await viewsModules[key]()
                return module.default || module
            }
        }

        // 如果没找到，尝试仅通过文件名匹配
        const fileName = componentPath.split('/').pop()?.toLowerCase() || ''
        const fileNameWithoutVue = fileName.replace(/\.vue$/i, '')

        for (const key of availableKeys) {
            const keyFileName = key.split(/[\\/]/).pop()?.toLowerCase().replace(/\.vue$/i, '') || ''
            if (keyFileName === fileNameWithoutVue) {
                console.warn('通过文件名匹配组件:', componentPath, '->', key)
                const module = await viewsModules[key]()
                return module.default || module
            }
        }

        console.error('组件加载失败:', componentPath)
        return null
    } catch (error) {
        console.error('加载组件异常:', componentPath, error)
        return null
    }
}

/**
 * 添加动态路由（异步版本）
 * 确保所有动态路由都添加为MainLayout的子路由，这样在路由跳转时侧边栏和顶部导航栏才会保持不动
 */
export async function addDynamicRoutes(menus: MenuItem[], parentName: string = 'MainLayout'): Promise<void> {
    console.group('添加动态路由')
    if (!Array.isArray(menus) || menus.length === 0) {
        console.warn('菜单数据为空或无效')
        console.groupEnd()
        return
    }

    // 确保父路由存在
    if (!router.hasRoute(parentName)) {
        console.error(`父路由 "${parentName}" 不存在，无法添加子路由`)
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
                // 检查组件路径
                if (!menu.component) {
                    console.warn('菜单项缺少component字段:', menu)
                    // 跳过没有component的菜单项
                    continue
                }

                // 处理组件路径
                let componentPath = menu.component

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

                console.log('加载组件 - 菜单:', { permName: menu.permName, path: menu.path, component: componentPath })

                try {
                    // 异步加载组件
                    const component = await loadComponentModule(componentPath)

                    if (!component) {
                        console.warn('组件加载失败，使用404作为fallback:', {
                            permName: menu.permName,
                            path: menu.path,
                            component: componentPath
                        })
                        // 不要跳过，而是使用404组件作为fallback
                        // continue
                    }

                    // 生成唯一路由名称
                    const routeName = menu.permName || `dynamic_page_${menu.id || Date.now()}_${Math.random().toString(36).substr(2, 5)}`
                    let uniqueRouteName = routeName
                    let counter = 1

                    // 确保路由名称唯一
                    while (router.hasRoute(uniqueRouteName)) {
                        uniqueRouteName = `${routeName}_${counter++}`
                    }

                    // 定义路由
                    // 注意：添加为MainLayout子路由时，路径不应该包含前导斜杠
                    // 如果组件加载失败，使用动态导入404组件作为fallback
                    const finalComponent = component || (() => import('@/views/error/404.vue'))

                    const route: RouteRecordRaw = {
                        path: menu.path.startsWith('/') ? menu.path.substring(1) : menu.path,
                        name: uniqueRouteName,
                        component: finalComponent,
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
                        console.log('成功添加页面路由:', {
                            path: route.path,
                            name: uniqueRouteName,
                            title: menu.permName
                        })
                    } catch (error) {
                        console.error('添加路由失败:', error)
                    }
                } catch (error) {
                    console.error('处理菜单项失败:', {
                        menuName: menu.permName,
                        path: menu.path,
                        error: error instanceof Error ? error.message : String(error)
                    })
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
    console.log('已注册的模块数:', Object.keys(viewsModules).length)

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
    console.group('生成路由配置')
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
                console.log('添加页面路由:', route.path, '名称:', route.name)
            } else if (menu.type === 1) {
                console.log('处理目录类型:', menu.permName)
            } else {
                console.log('跳过项 - 类型:', menu.type, '名称:', menu.permName)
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
    console.log('最终生成的路由:', routes)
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