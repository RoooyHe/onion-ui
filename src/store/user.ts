// @/store/modules/user.ts
import {defineStore} from 'pinia'
import {getUserInfo as getUserInfoApi, login as loginApi} from '@/api/system/user.ts'
import {getToken, removeToken, setToken} from '@/utils/auth'
import {resetRouter} from '@/router/index.ts'
import type {UserInfo} from '@/types/system/user.ts'

// 定义登录表单接口
interface LoginForm {
    username: string
    password: string
    code?: string
    uuid?: string
}

interface UserState {
    userInfo: UserInfo | null
    token: string | null
    permissions: string[]
}

export const useUserStore = defineStore('user', {
    state: (): UserState => ({
        userInfo: null,
        token: getToken(),
        permissions: []
    }),

    getters: {
        // 添加 isLoggedIn getter
        isLoggedIn: (state): boolean => {
            return !!state.token && state.token !== ''
        },

        getUserInfo: (state): UserInfo | null => state.userInfo,

        getPermissions: (state): string[] => state.permissions,

        hasPermission: (state) => (permission: string): boolean => {
            return state.permissions.includes(permission)
        },

        // 添加其他有用的 getters
        userId: (state): string | null => {
            return state.userInfo?.userId || null
        },

        userName: (state): string | null => {
            return state.userInfo?.userName || null
        },

        avatar: (state): string | null => {
            return state.userInfo?.avatar || null
        }
    },

    actions: {
        /**
         * 用户登录（新增方法）
         */
        async login(loginForm: LoginForm): Promise<void> {
            try {
                const response = await loginApi(loginForm)
                if (response.code === 200) {
                    // 保存 token
                    const token = response.data.token
                    this.token = token
                    setToken(token)

                    // 可选：保存用户信息（如果登录接口返回了）
                    if (response.data.user) {
                        this.userInfo = response.data.user
                    }

                    // 可选：保存权限信息（如果登录接口返回了）
                    if (response.data.permissions) {
                        this.permissions = response.data.permissions
                    }
                } else {
                    throw new Error(response.msg || '登录失败')
                }
            } catch (error) {
                console.error('登录失败:', error)
                throw error
            }
        },

        /**
         * 获取用户信息
         */
        async getUserInfo(): Promise<UserInfo> {
            try {
                const response = await getUserInfoApi()
                if (response.code === 200) {
                    this.userInfo = response.data
                    this.permissions = response.data.permissions || []
                    return response.data
                } else {
                    throw new Error(response.msg || '获取用户信息失败')
                }
            } catch (error) {
                console.error('获取用户信息失败:', error)
                throw error
            }
        },

        /**
         * 登出
         */
        async logout(): Promise<void> {
            try {
                // 调用登出API（如果有的话）
                // await logoutApi()
            } catch (error) {
                console.error('登出API调用失败:', error)
            } finally {
                // 清除本地状态
                this.$reset()
                removeToken()
                resetRouter()

                // 跳转到登录页
                // window.location.href = '/login' // 这行可能导致问题
            }
        },

        /**
         * 设置用户信息
         */
        setUserInfo(userInfo: UserInfo): void {
            this.userInfo = userInfo
            this.permissions = userInfo.permissions || []
        },

        /**
         * 设置权限
         */
        setPermissions(permissions: string[]): void {
            this.permissions = permissions
        },

        /**
         * 设置登录状态（新增方法）
         */
        setLoginStatus(status: boolean): void {
            if (status) {
                this.token = getToken()
            } else {
                this.token = null
                this.userInfo = null
                this.permissions = []
            }
        },

        /**
         * 设置 Token（新增方法）
         */
        setToken(token: string): void {
            this.token = token
        },

        /**
         * 刷新 Token（新增方法）
         */
        async refreshToken(): Promise<void> {
            try {
                // 这里可以调用刷新 token 的 API
                // const response = await refreshTokenApi()
                // if (response.code === 200) {
                //     this.setToken(response.data.token)
                //     setToken(response.data.token)
                // }
            } catch (error) {
                console.error('刷新 token 失败:', error)
                await this.logout()
            }
        }
    }
})
