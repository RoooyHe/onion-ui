// src/utils/auth.ts
import type { RouteLocationNormalized, NavigationGuardNext } from 'vue-router'
import type { UserRole, Permission } from '@/types/auth'
import router from '@/router'
import { ElMessage } from 'element-plus'

// ==================== 类型定义 ====================
interface UserInfo {
    id: string | number
    username: string
    roles: UserRole[]
    permissions: Permission[]
    avatar?: string
    email?: string
    phone?: string
}

interface TokenPayload {
    userId: string | number
    username: string
    exp: number
    iat: number
    roles: UserRole[]
}

// ==================== 常量定义 ====================
const TOKEN_KEY = 'access_token'
const USER_INFO_KEY = 'user_info'
const PERMISSIONS_KEY = 'permissions'
const REFRESH_TOKEN_KEY = 'refresh_token'

// ==================== Token管理 ====================
/**
 * 获取访问令牌
 */
export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
}

/**
 * 设置访问令牌
 */
export function setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token)
}

/**
 * 移除访问令牌
 */
export function removeToken(): void {
    localStorage.removeItem(TOKEN_KEY)
}

/**
 * 获取刷新令牌
 */
export function getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY)
}

/**
 * 设置刷新令牌
 */
export function setRefreshToken(token: string): void {
    localStorage.setItem(REFRESH_TOKEN_KEY, token)
}

/**
 * 移除刷新令牌
 */
export function removeRefreshToken(): void {
    localStorage.removeItem(REFRESH_TOKEN_KEY)
}

// ==================== 用户信息管理 ====================
/**
 * 获取用户信息
 */
export function getUserInfo(): UserInfo | null {
    const userInfoStr = localStorage.getItem(USER_INFO_KEY)
    if (userInfoStr) {
        try {
            return JSON.parse(userInfoStr)
        } catch (e) {
            console.error('解析用户信息失败:', e)
            return null
        }
    }
    return null
}

/**
 * 设置用户信息
 */
export function setUserInfo(userInfo: UserInfo): void {
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo))
}

/**
 * 移除用户信息
 */
export function removeUserInfo(): void {
    localStorage.removeItem(USER_INFO_KEY)
}

/**
 * 获取用户权限列表
 */
export function getUserPermissions(): Permission[] {
    const permissionsStr = localStorage.getItem(PERMISSIONS_KEY)
    if (permissionsStr) {
        try {
            return JSON.parse(permissionsStr)
        } catch (e) {
            console.error('解析权限信息失败:', e)
            return []
        }
    }
    return []
}

/**
 * 设置用户权限列表
 */
export function setUserPermissions(permissions: Permission[]): void {
    localStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions))
}

/**
 * 移除用户权限列表
 */
export function removeUserPermissions(): void {
    localStorage.removeItem(PERMISSIONS_KEY)
}

// ==================== Token解析 ====================
/**
 * 解析JWT Token payload
 */
export function parseToken(token: string): TokenPayload | null {
    try {
        const base64Url = token.split('.')[1]
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        )
        return JSON.parse(jsonPayload)
    } catch (e) {
        console.error('解析Token失败:', e)
        return null
    }
}

/**
 * 检查Token是否过期
 */
export function isTokenExpired(token: string): boolean {
    const payload = parseToken(token)
    if (!payload) return true

    const currentTime = Math.floor(Date.now() / 1000)
    return payload.exp < currentTime
}

// ==================== 权限检查 ====================
/**
 * 检查用户是否具有指定角色
 */
export function hasRole(requiredRoles: UserRole | UserRole[]): boolean {
    const userRoles = getUserInfo()?.roles || []

    if (Array.isArray(requiredRoles)) {
        return requiredRoles.some(role => userRoles.includes(role))
    }

    return userRoles.includes(requiredRoles)
}

/**
 * 检查用户是否具有指定权限
 */
export function hasPermission(requiredPermissions: Permission | Permission[]): boolean {
    const userPermissions = getUserPermissions()

    if (Array.isArray(requiredPermissions)) {
        return requiredPermissions.some(permission =>
            userPermissions.includes(permission)
        )
    }

    return userPermissions.includes(requiredPermissions)
}

/**
 * 检查用户是否具有所有指定权限
 */
export function hasAllPermissions(requiredPermissions: Permission[]): boolean {
    const userPermissions = getUserPermissions()
    return requiredPermissions.every(permission =>
        userPermissions.includes(permission)
    )
}

// ==================== 认证状态检查 ====================
/**
 * 检查用户是否已认证
 */
export function isAuthenticated(): boolean {
    const token = getToken()
    if (!token) return false

    // 检查token是否过期
    if (isTokenExpired(token)) {
        clearAuthData()
        return false
    }

    return true
}

/**
 * 清除所有认证数据
 */
export function clearAuthData(): void {
    removeToken()
    removeRefreshToken()
    removeUserInfo()
    removeUserPermissions()
}

// ==================== 路由守卫 ====================
/**
 * 路由认证守卫
 */
export async function authGuard(
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
): Promise<void> {
    const isAuthenticatedStatus = isAuthenticated()
    const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

    if (requiresAuth && !isAuthenticatedStatus) {
        // 需要认证但未登录
        ElMessage.warning('请先登录')
        next({
            path: '/login',
            query: { redirect: to.fullPath }
        })
    } else if (to.path === '/login' && isAuthenticatedStatus) {
        // 已登录用户访问登录页，重定向到首页
        next({ path: '/' })
    } else {
        // 检查角色权限
        const requiredRoles = to.meta.roles as UserRole[] | undefined
        if (requiredRoles && !hasRole(requiredRoles)) {
            ElMessage.error('权限不足')
            next(from.path !== to.path ? from : '/')
            return
        }

        next()
    }
}

/**
 * 异步路由守卫（支持动态权限）
 */
export async function asyncAuthGuard(
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
): Promise<void> {
    const isAuthenticatedStatus = isAuthenticated()
    const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

    if (requiresAuth && !isAuthenticatedStatus) {
        ElMessage.warning('请先登录')
        next({
            path: '/login',
            query: { redirect: to.fullPath }
        })
        return
    }

    if (to.path === '/login' && isAuthenticatedStatus) {
        next({ path: '/' })
        return
    }

    // 如果路由需要特定角色或权限
    const requiredRoles = to.meta.roles as UserRole[] | undefined
    const requiredPermissions = to.meta.permissions as Permission[] | undefined

    if (requiredRoles && !hasRole(requiredRoles)) {
        ElMessage.error('权限不足')
        next(from.path !== to.path ? from : '/')
        return
    }

    if (requiredPermissions && !hasPermission(requiredPermissions)) {
        ElMessage.error('权限不足')
        next(from.path !== to.path ? from : '/')
        return
    }

    next()
}

// ==================== 登录/登出操作 ====================
/**
 * 用户登录
 */
export async function login(token: string, refreshToken?: string): Promise<void> {
    setToken(token)
    if (refreshToken) {
        setRefreshToken(refreshToken)
    }

    // 解析token获取用户基本信息
    const payload = parseToken(token)
    if (payload) {
        const userInfo: UserInfo = {
            id: payload.userId,
            username: payload.username,
            roles: payload.roles,
            permissions: [] // 权限需要通过API获取
        }
        setUserInfo(userInfo)
    }
}

/**
 * 用户登出
 */
export async function logout(redirect: string = '/login'): Promise<void> {
    try {
        // 调用后端登出接口（如果有的话）
        // await api.post('/auth/logout')
    } catch (error) {
        console.error('登出接口调用失败:', error)
    } finally {
        // 清除本地认证数据
        clearAuthData()

        // 跳转到登录页
        if (router.currentRoute.value.path !== redirect) {
            router.push(redirect)
        }

        ElMessage.success('已安全退出')
    }
}

// ==================== 权限相关工具函数 ====================
/**
 * 获取当前用户角色
 */
export function getCurrentUserRoles(): UserRole[] {
    return getUserInfo()?.roles || []
}

/**
 * 获取当前用户权限
 */
export function getCurrentUserPermissions(): Permission[] {
    return getUserPermissions()
}

/**
 * 检查是否为管理员
 */
export function isAdmin(): boolean {
    return hasRole('admin')
}

/**
 * 刷新用户权限
 */
export async function refreshUserPermissions(): Promise<void> {
    try {
        // 这里应该调用API获取最新的用户权限
        // const response = await api.get('/user/permissions')
        // setUserPermissions(response.data.permissions)
    } catch (error) {
        console.error('刷新用户权限失败:', error)
    }
}

// ==================== 导出 ====================
export default {
    // Token相关
    getToken,
    setToken,
    removeToken,
    getRefreshToken,
    setRefreshToken,
    removeRefreshToken,

    // 用户信息相关
    getUserInfo,
    setUserInfo,
    removeUserInfo,

    // 权限相关
    getUserPermissions,
    setUserPermissions,
    removeUserPermissions,
    hasRole,
    hasPermission,
    hasAllPermissions,

    // 认证状态
    isAuthenticated,
    clearAuthData,

    // 路由守卫
    authGuard,
    asyncAuthGuard,

    // 登录/登出
    login,
    logout,

    // 工具函数
    isAdmin,
    refreshUserPermissions
}
