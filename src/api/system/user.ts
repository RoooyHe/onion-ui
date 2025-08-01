// src/api/system/user.ts
import request from '@/utils/request'
import type {
    BaseResponse,
    LoginRequest,
    LoginResponse,
    PageResponse,
    RegisterRequest,
    UpdatePasswordRequest,
    UpdateUserInfoRequest,
    UserInfo,
    UserQueryParams
} from '@/types/system/user.ts'

// 用户管理相关 API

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
 * 用户注册
 * @param data 注册请求参数
 */
export function register(data: RegisterRequest): Promise<BaseResponse<void>> {
    return request({
        url: '/register',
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

/**
 * 用户登出
 */
export function logout(): Promise<BaseResponse<void>> {
    return request({
        url: '/logout',
        method: 'post'
    })
}

/**
 * 分页查询用户列表
 * @param params 查询参数
 */
export function getUserList(params: UserQueryParams): Promise<BaseResponse<PageResponse<UserInfo>>> {
    return request({
        url: '/system/user/list',
        method: 'get',
        params
    })
}

/**
 * 根据用户ID获取用户详情
 * @param userId 用户ID
 */
export function getUserById(userId: string): Promise<BaseResponse<UserInfo>> {
    return request({
        url: `/system/user/${userId}`,
        method: 'get'
    })
}

/**
 * 新增用户
 * @param data 用户信息
 */
export function addUser(data: Partial<UserInfo>): Promise<BaseResponse<void>> {
    return request({
        url: '/system/user',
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
        url: '/system/user',
        method: 'put',
        data
    })
}

/**
 * 删除用户
 * @param userIds 用户ID数组
 */
export function deleteUser(userIds: string | string[]): Promise<BaseResponse<void>> {
    return request({
        url: '/system/user',
        method: 'delete',
        data: userIds instanceof Array ? userIds : [userIds]
    })
}

/**
 * 重置用户密码
 * @param userId 用户ID
 * @param password 新密码
 */
export function resetPassword(userId: string, password: string): Promise<BaseResponse<void>> {
    return request({
        url: '/system/user/resetPwd',
        method: 'put',
        data: {
            userId,
            password
        }
    })
}

/**
 * 修改用户状态
 * @param userId 用户ID
 * @param status 状态
 */
export function changeUserStatus(userId: string, status: string): Promise<BaseResponse<void>> {
    return request({
        url: '/system/user/changeStatus',
        method: 'put',
        data: {
            userId,
            status
        }
    })
}

/**
 * 修改用户个人信息
 * @param data 用户信息
 */
export function updateUserInfo(data: UpdateUserInfoRequest): Promise<BaseResponse<void>> {
    return request({
        url: '/system/user/profile',
        method: 'put',
        data
    })
}

/**
 * 修改用户密码
 * @param data 密码修改参数
 */
export function updateUserPassword(data: UpdatePasswordRequest): Promise<BaseResponse<void>> {
    return request({
        url: '/system/user/profile/updatePwd',
        method: 'put',
        data
    })
}

/**
 * 上传用户头像
 * @param data 头像文件
 */
export function uploadAvatar(data: FormData): Promise<BaseResponse<string>> {
    return request({
        url: '/system/user/profile/avatar',
        method: 'post',
        data,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}

/**
 * 下载用户模板
 */
export function downloadUserTemplate(): Promise<Blob> {
    return request({
        url: '/system/user/importTemplate',
        method: 'get',
        responseType: 'blob'
    })
}

/**
 * 导出用户数据
 * @param params 查询参数
 */
export function exportUserList(params: UserQueryParams): Promise<Blob> {
    return request({
        url: '/system/user/export',
        method: 'get',
        params,
        responseType: 'blob'
    })
}

/**
 * 导入用户数据
 * @param data 导入文件
 */
export function importUserList(data: FormData): Promise<BaseResponse<void>> {
    return request({
        url: '/system/user/importData',
        method: 'post',
        data,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}

/**
 * 获取用户部门树
 */
export function getDeptTree(): Promise<BaseResponse<any[]>> {
    return request({
        url: '/system/user/deptTree',
        method: 'get'
    })
}

/**
 * 获取用户角色选项
 */
export function getRoleOptions(): Promise<BaseResponse<any[]>> {
    return request({
        url: '/system/user/roleOptions',
        method: 'get'
    })
}

/**
 * 分配用户角色
 * @param userId 用户ID
 * @param roleIds 角色ID数组
 */
export function updateAuthRole(userId: string, roleIds: string[]): Promise<BaseResponse<void>> {
    return request({
        url: '/system/user/authRole',
        method: 'put',
        data: {
            userId,
            roleIds
        }
    })
}

/**
 * 获取用户授权角色
 * @param userId 用户ID
 */
export function getAuthRole(userId: string): Promise<BaseResponse<any>> {
    return request({
        url: `/system/user/authRole/${userId}`,
        method: 'get'
    })
}

// 常用的响应码映射
export const UserApiErrorCode = {
    USER_NOT_FOUND: 1001,
    USER_ALREADY_EXISTS: 1002,
    PASSWORD_ERROR: 1003,
    ACCOUNT_DISABLED: 1004,
    ACCOUNT_LOCKED: 1005,
    VALIDATION_FAILED: 1006
} as const

// 常用的状态映射
export const UserStatusMap = {
    NORMAL: '0',
    DISABLE: '1',
    DELETED: '2'
} as const

export default {
    login,
    register,
    getUserInfo,
    logout,
    getUserList,
    getUserById,
    addUser,
    updateUser,
    deleteUser,
    resetPassword,
    changeUserStatus,
    updateUserInfo,
    updateUserPassword,
    uploadAvatar,
    downloadUserTemplate,
    exportUserList,
    importUserList,
    getDeptTree,
    getRoleOptions,
    updateAuthRole,
    getAuthRole
}
