// src/router/guard.ts
import type {Router} from 'vue-router'
import {useUserStore} from '@/store/user'

export const setupAuthGuard = (router: Router): void => {
    router.beforeEach((to, _from, next) => {
        const token = localStorage.getItem('token')
        const userStore = useUserStore()

        // 更新 store 状态
        if (token && !userStore.isLoggedIn) {
            userStore.setLoginStatus(true)
        }

        // 需要认证的路由
        if (to.meta.requiresAuth !== false) {
            if (!token) {
                next('/login')
                return
            }
        }

        // 已登录用户访问登录页
        if (token && to.path === '/login') {
            next('/')
            return
        }

        next()
    })
}
