// src/router/guard.ts - 完整修复

import type {NavigationGuardNext, RouteLocationNormalized, Router} from 'vue-router'
import {useMenuStore} from '@/store/menu'
import {useUserStore} from '@/store/user'
import NProgress from 'nprogress'
import {addDynamicRoutes} from './router-utils'
import {getToken, removeToken} from '@/utils/auth'

// 白名单路由
const whiteList: string[] = ['/login', '/404']

export const setupAuthGuard = (router: Router): void => {
    router.beforeEach(async (
        to: RouteLocationNormalized,
        from: RouteLocationNormalized,
        next: NavigationGuardNext
    ) => {
        console.log('路由守卫触发:', { from: from.path, to: to.path, toName: to.name })
        NProgress.start()

        const userStore = useUserStore()
        const menuStore = useMenuStore()

        try {
            // 1. 白名单直接放行
            if (whiteList.includes(to.path)) {
                console.log('白名单路由，直接放行:', to.path)
                next()
                NProgress.done()
                return
            }

            // 2. 检查登录状态
            const token = getToken()
            const hasToken = !!token
            console.log('Token状态:', hasToken)

            if (!hasToken) {
                // 未登录用户重定向到登录页
                console.log('用户未登录，重定向到登录页')
                const redirectPath = to.fullPath !== '/login' ? to.fullPath : '/home'
                const cleanRedirect = redirectPath.replace(/^https?:\/\/[^/]+/, '')
                next(`/login?redirect=${encodeURIComponent(cleanRedirect)}`)
                NProgress.done()
                return
            }

            // 3. 已登录用户访问登录页的情况
            if (to.path === '/login') {
                console.log('已登录用户访问登录页，重定向到首页')
                next({path: '/', replace: true})
                NProgress.done()
                return
            }

            // 3.5 处理根路径重定向
            if (to.path === '/' || to.path === '') {
                console.log('用户访问根路径，需要等待菜单加载后再导航')
                // 不做任何操作，继续下面的菜单加载逻辑
            }

            // 4. 已登录用户，检查是否需要加载菜单和动态路由
            // F5刷新时，菜单数据可能被恢复（持久化），但动态路由会丢失，需要重新添加
            const hasMenuData = menuStore.menuTree && menuStore.menuTree.length > 0
            const hasDynamicRoutes = window.__dynamicRouteNames__ && window.__dynamicRouteNames__.length > 0
            const needLoadMenu = !hasMenuData || !hasDynamicRoutes

            console.log('菜单和路由状态:', {
                hasMenuData,
                hasDynamicRoutes,
                needLoadMenu,
                isMenuLoaded: menuStore.isMenuLoaded
            })

            if (needLoadMenu) {
                try {
                    console.group('加载菜单和动态路由')

                    // 如果菜单数据不存在，需要重新获取
                    let menuTree = menuStore.menuTree
                    if (!hasMenuData) {
                        console.log('从服务器获取菜单...')
                        menuTree = await menuStore.fetchMenuTree()
                        console.log('菜单树获取完成:', JSON.parse(JSON.stringify(menuTree)))
                    } else {
                        console.log('使用缓存的菜单数据')
                    }

                    // 生成动态路由
                    if (menuTree && menuTree.length > 0) {
                        if (!hasDynamicRoutes) {
                            console.log('准备添加动态路由...')
                            await addDynamicRoutes(menuTree)
                            console.log('动态路由添加完成')
                        } else {
                            console.log('动态路由已存在，跳过添加')
                        }
                    }

                    console.groupEnd()

                    // 检查原目标路由是否存在
                    // 注意：需要考虑到路由路径可能没有前导斜杠（子路由），也可能有（顶级路由）
                    const normalizedToPath = to.path.startsWith('/') ? to.path.substring(1) : to.path
                    const allRoutes = router.getRoutes()

                    console.log('所有注册的路由:', allRoutes.map(r => ({
                        path: r.path,
                        name: r.name
                    })))

                    const targetRouteExists = allRoutes.some(r => {
                        const rPath = r.path.startsWith('/') ? r.path.substring(1) : r.path
                        return rPath === normalizedToPath || r.name === to.name
                    })

                    console.log('目标路由检查:', {
                        targetPath: to.path,
                        normalizedPath: normalizedToPath,
                        exists: targetRouteExists
                    })

                    if (targetRouteExists) {
                        console.log('目标路由存在，继续导航')
                        next({...to, replace: true})
                    } else {
                        console.log('目标路由不存在，重定向到首页')
                        next({path: '/home', replace: true})
                    }
                    return
                } catch (error) {
                    console.error('获取菜单失败:', error)
                    // 清除用户状态并重定向到登录页
                    userStore.resetState()
                    removeToken()
                    next(`/login?redirect=${encodeURIComponent(to.path)}`)
                    NProgress.done()
                    return
                }
            } else {
                // 菜单和动态路由都已加载，直接通行
                console.log('菜单和动态路由已加载，直接通行')
                next()
                return
            }

            // 5. 检查路由权限
            if (to.meta && to.meta.permissions) {
                const requiredPermissions = to.meta.permissions as string[]
                const userPermissions = userStore.getPermissions
                
                // 检查用户是否拥有所需的权限
                const hasPermission = requiredPermissions.some(permission => 
                    userPermissions.includes(permission)
                )
                
                if (!hasPermission) {
                    console.log('用户没有权限访问此页面，重定向到403页面')
                    next('/403')
                    NProgress.done()
                    return
                }
            }

            // 6. 已登录且已加载菜单，正常通行
            console.log('已登录且菜单已加载，正常通行')
            next()

        } catch (error) {
            console.error('路由守卫错误:', error)
            next(false)
            NProgress.done()
        }
    })

    router.afterEach((to: RouteLocationNormalized) => {
        // 更新页面标题
        document.title = (to.meta?.title as string) || '管理系统'
        NProgress.done()
        console.log('路由导航完成:', to.path)
    })
}