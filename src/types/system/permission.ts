// customer.ts
export interface PermissionItem {
    id?: number
    permName: string
    permKey: string
    type: number // 1: 目录, 2: 菜单, 3: 按钮
    parentId?: number
    path?: string
    icon?: string
    sort: number
    component?: string
    status: number // 0: 禁用, 1: 启用
    children?: PermissionItem[]
    createTime?: string
    updateTime?: string

    [key: string]: any
}

export interface PermissionForm {
    id?: number
    permName: string
    permKey: string
    type: number
    parentId?: number
    path?: string
    icon?: string
    sort: number
    component?: string
    status: number
}

export interface MovePermissionParams {
    id: number
    parentId?: number
    dropType: string
}

export interface ApiResponse<T = any> {
    code: number
    msg: string
    data?: T
    total?: number
}
