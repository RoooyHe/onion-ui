// @/api/system/role.ts

import type {Role} from "@/types/system/role.ts";
import type {BaseResponse, PageParams, PageResponse} from "@/types/global";


export function addRole(data: Partial<Role>): Promise<BaseResponse<void>> {
    return request({
        url: 'api/v1/sys/role/save',
        method: 'post',
        data
    })
}

export function deleteRole(id: number): Promise<BaseResponse<void>> {
    return request({
        url: `/api/v1/sys/role/delete/${id}`,
        method: 'delete'
    })
}

export function roleList(): Promise<BaseResponse<Role[]>> {
    return request({
        url: '/api/v1/sys/role/list',
        method: 'get'
    })
}

export function rolePage(query: PageParams): Promise<BaseResponse<PageResponse<Role>>> {
    return request({
        url: '/api/v1/sys/role/page',
        method: 'get',
        query
    })
}

export function getOne(id: number): Promise<BaseResponse<void>> {
    return request({
        url: `/api/v1/sys/role/get/${id}`,
        method: 'get'
    })
}

export function userRole(userId: number): Promise<BaseResponse<string[]>> {
    return request({
        url: '/api/v1/sys/role/userRoles',
        method: 'get',
        userId
    })
}