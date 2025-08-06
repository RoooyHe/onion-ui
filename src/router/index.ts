// src/router/index.ts
import type {RouteRecordRaw} from 'vue-router'
import {createRouter, createWebHashHistory} from 'vue-router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import {generateRoutes} from './router-utils'
// 导入路由守卫
import {setupAuthGuard} from './guard'

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('@components/LoginForm.vue'),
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
        path: '/403',
        name: 'Forbidden',
        component: () => import('@/views/error/403.vue'),
        meta: {
            title: '禁止访问',
            requiresAuth: false
        }
    },
    // 根路径和首页路由
    {
        path: '/',
        name: 'MainLayout',
        component: () => import('@/components/Layout.vue'),
        redirect: '/home',
        meta: {requiresAuth: true},
        children: [
            {
                path: 'home',
                name: 'WelcomePage',
                component: () => import('@/views/WelcomePage.vue'),
                meta: {
                    title: '首页',
                    icon: 'Home',
                    affix: true
                }
            },
            // 404页面需要放在最后
            {
                path: '/:pathMatch(.*)*',
                name: 'NotFound',
                component: () => import('@/views/error/404.vue'),
                meta: {
                    title: '页面未找到',
                    hidden: true,
                    requiresAuth: false
                }
            }
        ]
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

// 应用路由守卫
setupAuthGuard(router)

// 导出 generateRoutes 函数
export {generateRoutes}

export default router
