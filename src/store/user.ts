// src/store/modules/user.ts - 确保 isLoggedIn 计算属性正确

import {defineStore} from 'pinia'
import {login} from '@/api/system/user'
import {
    getToken,
    getUserInfo,
    getUserPermissions,
    removeToken,
    setToken,
    setUserInfo,
    setUserPermissions
} from '@/utils/auth'
import type {UserInfo} from '@/types/system/user'

interface UserState {
    token: string
    userInfo: UserInfo | null
    permissions: string[]
    isLogin: boolean
}

export const useUserStore = defineStore('user', {
    state: (): UserState => ({
        token: getToken() || '',
        userInfo: getUserInfo() || null,
        permissions: getUserPermissions() || [],
        isLogin: !!getToken()
    }),

    getters: {
        isLoggedIn: (state): boolean => {
            const hasToken = !!state.token
            const hasUserInfo = !!state.userInfo
            const loginStatus = hasToken && hasUserInfo
            console.log('🔐 登录状态计算:', {hasToken, hasUserInfo, loginStatus})
            return loginStatus
        },
        getUserInfo: (state): UserInfo | null => state.userInfo,
        getPermissions: (state): string[] => state.permissions
    },

    actions: {
        /**
         * 用户登录
         */
        async login(loginForm: { username: string, password: string }): Promise<string> {
            try {
                const response = await login(loginForm)
                const {data} = response
                console.log('🔑 登录响应:', response)

                if (response.code === 200) {
                    const token = data.token
                    setToken(token)
                    setUserInfo(data.user)
                    setUserPermissions(data.permissions)
                    this.isLogin = true
                    console.log('✅ 登录成功，token已设置')
                    return '登录成功'
                } else {
                    throw new Error(data.msg || '登录失败')
                }
            } catch (error) {
                console.error('❌ 登录失败:', error)
                throw error
            }
        },

        /**
         * 增强版登出
         */
        async enhancedLogout(): Promise<void> {
            console.log('🚀 执行增强版登出')

            // 清除本地状态
            this.resetState()

            // 清除token
            removeToken()

            console.log('✅ 增强版登出完成')
        },

        /**
         * 重置用户状态
         */
        resetState(): void {
            this.token = ''
            this.userInfo = null
            this.permissions = []
            this.isLogin = false
            console.log('🔄 用户状态已重置')
        }
    }
})
