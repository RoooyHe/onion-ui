// src/types/system/permission.ts
export interface PermissionItem {
    id: number
    permName: string
    permKey: string
    type: number          // 1: 目录, 2: 菜单, 3: 按钮
    parentId?: number
    path?: string
    icon?: string
    sort: number
    component?: string
    children?: PermissionItem[]

    [key: string]: any
}

export interface PermissionForm {
    id: number
    permName: string
    permKey: string
    type: number          // 1: 目录, 2: 菜单, 3: 按钮
    parentId?: number
    path?: string
    icon?: string
    sort: number
    component?: string
}

export interface MovePermissionParams {
    id: number
    parentId?: number
    dropType: string
}

export interface assignMissionParam {
    roleId: number
    permIds: string
}