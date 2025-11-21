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
        console.log('🚀 路由守卫触发:', { from: from.path, to: to.path })
        NProgress.start()

        const userStore = useUserStore()
        const menuStore = useMenuStore()

        try {
            // 1. 白名单直接放行
            if (whiteList.includes(to.path)) {
                console.log('✅ 白名单路由，直接放行:', to.path)
                next()
                NProgress.done()
                return
            }

            // 2. 检查登录状态
            const token = getToken()
            const hasToken = !!token
            console.log('🔐 Token状态:', hasToken)

            if (!hasToken) {
                // 未登录用户重定向到登录页
                console.log('❌ 用户未登录，重定向到登录页')
                const redirectPath = to.fullPath !== '/login' ? to.fullPath : '/home'
                const cleanRedirect = redirectPath.replace(/^https?:\/\/[^/]+/, '')
                next(`/login?redirect=${encodeURIComponent(cleanRedirect)}`)
                NProgress.done()
                return
            }

            // 3. 已登录用户访问登录页的情况
            if (to.path === '/login') {
                console.log('🏠 已登录用户访问登录页，重定向到首页')
                next({path: '/home', replace: true})
                NProgress.done()
                return
            }

            // 4. 已登录用户，检查是否需要加载菜单
            // 注意：这里检查 menuStore 的实际状态，而不是简单的 hasMenu
            const needLoadMenu = !menuStore.menuTree || menuStore.menuTree.length === 0

            if (needLoadMenu) {
                try {
                    console.group('🔄 首次加载菜单和动态路由')

                    // 获取菜单树
                    const menuTree = await menuStore.fetchMenuTree()
                    console.log('📋 菜单树获取完成:', JSON.parse(JSON.stringify(menuTree)))

                    // 生成动态路由
                    if (menuTree && menuTree.length > 0) {
                        console.log('📤 准备添加动态路由...')
                        await addDynamicRoutes(menuTree)
                        console.log('✅ 动态路由添加完成')

                        // 打印当前所有路由
                        const allRoutes = router.getRoutes()
                        console.log('🛣️ 当前路由总数:', allRoutes.length)
                    }

                    console.groupEnd()

                    // 检查原目标路由是否存在
                    const targetRouteExists = router.getRoutes().some(r =>
                        r.path === to.path || r.name === to.name
                    )

                    console.log('🎯 目标路由检查:', {
                        targetPath: to.path,
                        exists: targetRouteExists
                    })

                    if (targetRouteExists) {
                        console.log('✅ 目标路由存在，继续导航')
                        next({...to, replace: true})
                    } else {
                        console.log('⚠️ 目标路由不存在，重定向到首页')
                        next({path: '/home', replace: true})
                    }
                    return
                } catch (error) {
                    console.error('❌ 获取菜单失败:', error)
                    // 清除用户状态并重定向到登录页
                    userStore.resetState()
                    removeToken()
                    next(`/login?redirect=${encodeURIComponent(to.path)}`)
                    NProgress.done()
                    return
                }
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
                    console.log('❌ 用户没有权限访问此页面，重定向到403页面')
                    next('/403')
                    NProgress.done()
                    return
                }
            }

            // 6. 已登录且已加载菜单，正常通行
            console.log('✅ 已登录且菜单已加载，正常通行')
            next()

        } catch (error) {
            console.error('❌ 路由守卫错误:', error)
            next(false)
            NProgress.done()
        }
    })

    router.afterEach((to: RouteLocationNormalized) => {
        // 更新页面标题
        document.title = (to.meta?.title as string) || '管理系统'
        NProgress.done()
        console.log('🏁 路由导航完成:', to.path)
    })
}
