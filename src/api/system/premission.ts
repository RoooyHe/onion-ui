// @/api/system/permission.ts.ts
//@ts-ignore
import request from '@utils/request.ts'
import type {ApiResponse, MovePermissionParams, PermissionForm, PermissionItem} from '@/types/system/permission.ts'

// 查询权限列表
export function listPermissions() {
    return request({
        url: '/api/v1/sys/perm/list',
        method: 'get'
    }) as Promise<ApiResponse<PermissionItem[]>>
}

// 保存权限
export function savePermission(data: PermissionForm) {
    return request({
        url: '/api/v1/sys/perm/save',
        method: 'post',
        data
    }) as Promise<ApiResponse>
}

// 移动权限
export function movePermission(data: MovePermissionParams) {
    return request({
        url: '/api/v1/sys/perm/move',
        method: 'post',
        data
    }) as Promise<ApiResponse>
}

// 删除权限
export function deletePermission(id: number) {
    return request({
        url: `/api/v1/sys/perm/delete/${id}`,
        method: 'delete'
    }) as Promise<ApiResponse>
}
