// src/types/user.ts
export interface UserInfo {
    userId: string
    userName: string
    nickName?: string
    avatar?: string
    email?: string
    mobile?: string
    gender?: string
    deptId?: string
    deptName?: string
    roles?: RoleInfo[]
    permissions?: string[]

    [key: string]: any // 允许其他自定义属性
}

export interface RoleInfo {
    roleId: string
    roleName: string
    roleKey: string
    status: string
    admin?: boolean
}

export interface LoginRequest {
    username: string
    password: string
    code?: string
    uuid?: string
}

export interface LoginResponse {
    permissions: string[]
    user: UserInfo
    token: string
    expire?: number
    refreshToken?: string
}

export interface RegisterRequest {
    username: string
    password: string
    email: string
    mobile?: string
    captcha: string
}

export interface UpdatePasswordRequest {
    oldPassword: string
    newPassword: string
    confirmPassword: string
}

export interface UpdateUserInfoRequest {
    nickName?: string
    email?: string
    mobile?: string
    gender?: string
}

// 用户查询参数
export interface UserQueryParams {
    pageNum?: number
    pageSize?: number
    userName?: string
    nickName?: string
    status?: string
    deptId?: string
}

// 用户列表响应
export interface UserListResponse {
    records: UserInfo[]
    total: number
    pageNum: number
    pageSize: number
}

// 部门信息
export interface DeptInfo {
    deptId: string
    deptName: string
    parentId: string
    orderNum: number
    status: string
    children?: DeptInfo[]
}

// 岗位信息
export interface PostInfo {
    postId: string
    postName: string
    postCode: string
    orderNum: number
    status: string
}

// 菜单信息
export interface MenuInfo {
    menuId: string
    menuName: string
    parentId: string
    orderNum: number
    path: string
    component: string
    isFrame: number
    menuType: string
    visible: string
    status: string
    perms: string
    icon: string
    children?: MenuInfo[]
}

// 路由配置
export interface RouteInfo {
    path: string
    component: string
    redirect?: string
    name?: string
    meta?: RouteMeta
    children?: RouteInfo[]
}

export interface RouteMeta {
    title: string
    icon?: string
    noCache?: boolean
    affix?: boolean
    breadcrumb?: boolean
    activeMenu?: string
    roles?: string[]
    permissions?: string[]
    hidden?: boolean
}

// 权限信息
export interface PermissionInfo {
    permissionId: string
    permissionName: string
    permissionKey: string
    status: string
}

// 基础响应结构
export interface BaseResponse<T = any> {
    code: number
    msg: string
    data: T
    timestamp?: number
}

// 分页响应结构
export interface PageResponse<T = any> {
    records: T[]
    total: number
    pageNum: number
    pageSize: number
}

// 下拉选项
export interface SelectOption {
    value: string | number
    label: string
    disabled?: boolean
}

// 用户状态枚举
export enum UserStatus {
    NORMAL = '0',
    DISABLE = '1',
    DELETED = '2'
}

// 性别枚举
export enum Gender {
    MALE = '0',
    FEMALE = '1',
    UNKNOWN = '2'
}

// 菜单类型枚举
export enum MenuType {
    DIRECTORY = 'M',
    MENU = 'C',
    BUTTON = 'F'
}
