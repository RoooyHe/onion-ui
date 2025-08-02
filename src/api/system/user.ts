// src/api/system/user.ts
import request from '@/utils/request'
import type {UserInfo} from '@/types/system/user.ts'
import type {LoginRequest, LoginResponse} from "@/types/system/auth.ts";
import type {BaseResponse, PageResponse} from "@/types/global";

/**
 * 用户登录
 * @param data 登录请求参数
 */
export function login(data: LoginRequest): Promise<BaseResponse<LoginResponse>> {
    return request({
        url: '/auth/login',
        method: 'post',
        data
    })
}

/**
 * 获取用户信息
 */
export function getUserInfo(): Promise<BaseResponse<UserInfo>> {
    return request({
        url: '/auth/info',
        method: 'get'
    })
}

export function logout(): Promise<BaseResponse<void>> {
    return request({
        url: '/auth/logout',
        method: 'post'
    })
}

export function check(): Promise<BaseResponse<void>> {
    return request({
        url: '/auth/check',
        method: 'get'
    })
}

/**
 * 分页查询用户列表
 */
export function getUserPage(): Promise<BaseResponse<PageResponse<UserInfo>>> {
    return request({
        url: '/api/v1/sys/user/page',
        method: 'get',
    })
}

/**
 * 分页查询用户列表
 */
export function getUserList(): Promise<BaseResponse<UserInfo[]>> {
    return request({
        url: '/api/v1/sys/user/list',
        method: 'get',
    })
}

/**
 * 新增用户
 * @param data 用户信息
 */
export function addUser(data: Partial<UserInfo>): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/sys/user/add',
        method: 'post',
        data
    })
}

/**
 * 修改用户
 * @param data 用户信息
 */
export function updateUser(data: Partial<UserInfo>): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/sys/user/edit',
        method: 'put',
        data
    })
}

/**
 * 删除用户
 * @param ids 用户ID数组
 */
export function deleteUser(ids: string | string[]): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/system/user/batchDelete',
        method: 'delete',
        data: ids instanceof Array ? ids : [ids]
    })
}

/**
 * 分配用户角色
 * @param userId 用户ID
 * @param roleIds 角色ID数组
 */
export function updateAuthRole(userId: string, roleIds: string[]): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/system/user/assignRoles',
        method: 'post',
        data: {
            userId,
            roleIds
        }
    })
}

export default {
    login,
    getUserInfo,
    addUser,
    updateUser,
    deleteUser,
    updateAuthRole,
}
