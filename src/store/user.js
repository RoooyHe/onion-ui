import {defineStore} from 'pinia'
import {ref, computed} from 'vue'
import request from '@/api/request'
import {ElMessage} from 'element-plus'

export const useUserStore = defineStore('user', () => {
    // 状态
    const token = ref(localStorage.getItem('token') || '')
    const userInfo = ref({})
    const permissions = ref([])

    // 计算属性
    const isLoggedIn = computed(() => !!token.value)
    const hasPermission = computed(() => (perm) => permissions.value.includes(perm) || permissions.value.includes('*'))

    // 方法
    const login = async (loginForm) => {
        try {
            const response = await request.post('/auth/login', loginForm)
            if (response.data.code === 200) {
                const {tokenValue, user, permissions} = response.data.data
                setToken(tokenValue)
                setUserInfo(user || {username: '管理员'})
                setPermissions(permissions || []) // 关键！
                ElMessage.success('登录成功')
                return true
            } else {
                ElMessage.error(response.data.message || '登录失败')
                return false
            }
        } catch (error) {
            ElMessage.error('登录失败：' + error.message)
            return false
        }
    }

    const logout = () => {
        token.value = ''
        userInfo.value = {}
        permissions.value = []
        localStorage.removeItem('token')
        ElMessage.success('已退出登录')
    }

    const setToken = (newToken) => {
        token.value = newToken
        localStorage.setItem('token', newToken)
    }

    const setUserInfo = (info) => {
        userInfo.value = info
    }

    const setPermissions = (perms) => {
        permissions.value = perms
    }

    const checkToken = async () => {
        if (!token.value) return false
        try {
            // 可以调用后端接口验证token有效性
            const response = await request.get('/auth/check')
            return response.data.code === 200
        } catch (error) {
            logout()
            return false
        }
    }

    return {
        // 状态
        token, userInfo, permissions,

        // 计算属性
        isLoggedIn, hasPermission,

        // 方法
        login, logout, setToken, setUserInfo, setPermissions, checkToken
    }
}, {
    persist: true // 启用 pinia 持久化
}) 