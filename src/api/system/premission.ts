// @/api/system/permission.ts
import request from '@/utils/request'
import type {assignMissionParam, MovePermissionParams, PermissionForm, PermissionItem} from '@/types/system/permission'
import type {BaseResponse, PageResponse} from "@/types/global";

/**
 * 查询权限列表
 * @returns 权限列表
 */
export function listPermissions(): Promise<BaseResponse<PermissionItem[]>> {
    return request({
        url: '/api/v1/sys/perm/list',
        method: 'get'
    })
}

/**
 * 查询权限列表
 * @returns 权限列表
 */
export function treePermissions(): Promise<BaseResponse<PermissionItem[]>> {
    return request({
        url: '/api/v1/sys/perm/tree',
        method: 'get'
    })
}

/**
 * 保存权限
 * @param data 权限表单数据
 * @returns 保存结果
 */
export function savePermission(data: PermissionForm): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/sys/perm/save',
        method: 'post',
        data
    })
}

/**
 * 删除权限
 * @param id 权限ID
 * @returns 删除结果
 */
export function deletePermission(id: number): Promise<BaseResponse<void>> {
    return request({
        url: `/api/v1/sys/perm/delete/${id}`,
        method: 'delete'
    })
}

/**
 * 移动权限
 * @param data 移动参数
 * @returns 移动结果
 */
export function movePermission(data: MovePermissionParams): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/sys/perm/move',
        method: 'post',
        data
    })
}

export function pagePermission(): Promise<BaseResponse<PageResponse<PermissionItem>>> {
    return request({
        url: '/api/v1/sys/perm/page',
        method: 'get'
    })
}

export function assignPermissions(param: assignMissionParam): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/sys/perm/assignPermissions',
        method: 'post',
        params: {roleId: param.roleId},
        data: param.permIds
    })
}

export function rolePerms(roleId: number): Promise<BaseResponse<PermissionItem[]>> {
    return request({
        url: '/api/v1/sys/perm/rolePerms',
        method: 'get',
        params: {roleId}
    })
}

export function menuList(): Promise<BaseResponse<PermissionItem[]>> {
    return request({
        url: '/api/v1/sys/perm/menuList',
        method: 'get'
    })
}

export function buttonList(): Promise<BaseResponse<PermissionItem[]>> {
    return request({
        url: '/api/v1/sys/perm/buttonList',
        method: 'get'
    })
}
