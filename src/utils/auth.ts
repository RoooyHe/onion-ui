// src/utils/auth.ts
import type {NavigationGuardNext, RouteLocationNormalized} from 'vue-router'

import {ElMessage} from 'element-plus'
import type {UserInfo, UserRole} from "@/types/system/user.ts";
import {localStore} from "@/utils/storage";
import {check} from "@api/system/user.ts";
import type {PermissionItem} from "@/types/system/permission.ts";


// ==================== 常量定义 ====================
const TOKEN_KEY = 'access_token'
const USER_INFO_KEY = 'user_info'
const PERMISSIONS_KEY = 'permissions'

// ==================== Token管理 ====================
/**
 * 获取访问令牌
 */
export function getToken(): string | null {
    return localStore.get(TOKEN_KEY)
}

/**
 * 设置访问令牌
 */
export function setToken(token: string): void {
    localStore.set(TOKEN_KEY, token)
}

/**
 * 移除访问令牌
 */
export function removeToken(): void {
    localStore.remove(TOKEN_KEY)
}

// ==================== 用户信息管理 ====================
/**
 * 获取用户信息
 */
export function getUserInfo(): UserInfo | null {
    const userInfoStr = localStore.get(USER_INFO_KEY)
    if (userInfoStr) {
        try {
            return JSON.parse(typeof userInfoStr === "string" ? userInfoStr : '')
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
    localStore.set(USER_INFO_KEY, JSON.stringify(userInfo))
}

/**
 * 移除用户信息
 */
export function removeUserInfo(): void {
    localStore.remove(USER_INFO_KEY)
}

/**
 * 获取用户权限列表
 */
export function getUserPermissions(): PermissionItem[] {
    const permissionsStr = localStore.get(PERMISSIONS_KEY)
    if (permissionsStr) {
        try {
            return JSON.parse(typeof permissionsStr === "string" ? permissionsStr : '')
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
export function setUserPermissions(permissions: PermissionItem[]): void {
    localStore.set(PERMISSIONS_KEY, JSON.stringify(permissions))
}

/**
 * 移除用户权限列表
 */
export function removeUserPermissions(): void {
    localStore.remove(PERMISSIONS_KEY)
}

/**
 * 检查Token是否有效
 * 由于无法从token中解析出过期时间，这里只检查token是否存在
 */
export function isTokenExpired(token: string): boolean {
    // 简单检查token是否为空
    return !token || token.trim() === ''
}

/**
 * 验证Token有效性
 * 可以通过发送请求到后端来验证token是否有效
 */
export async function validateToken(): Promise<boolean> {
    try {
        const response = await check()
        return response.ok
    } catch (e) {
        console.error('验证Token失败:', e)
        return false
    }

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
export function hasPermission(requiredPermissions: PermissionItem | PermissionItem[]): boolean {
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
export function hasAllPermissions(requiredPermissions: PermissionItem[]): boolean {
    const userPermissions = getUserPermissions()
    return requiredPermissions.every(permission =>
        userPermissions.includes(permission)
    )
}

// ==================== 认证状态检查 ====================

/**
 * 清除所有认证数据
 */
export function clearAuthData(): void {
    removeToken()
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
            query: {redirect: to.fullPath}
        })
    } else if (to.path === '/login' && isAuthenticatedStatus) {
        // 已登录用户访问登录页，重定向到首页
        next({path: '/'})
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
            query: {redirect: to.fullPath}
        })
        return
    }

    if (to.path === '/login' && isAuthenticatedStatus) {
        next({path: '/'})
        return
    }

    // 如果路由需要特定角色或权限
    const requiredRoles = to.meta.roles as UserRole[] | undefined
    const requiredPermissions = to.meta.permissions as PermissionItem[] | undefined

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
export function getCurrentUserPermissions(): PermissionItem[] {
    return getUserPermissions()
}

/**
 * 检查是否为管理员
 */
export function isAdmin(): boolean {
    return getUserInfo()?.isAdmin || false
}