// @/types/global.d.ts

/**
 * API响应通用类型定义
 */
export interface ApiResponse<T = any> {
    code: number
    msg: string
    data: T
    success: boolean
    fail: boolean

    [key: string]: any
}

/**
 * API错误类型
 */
export interface ApiError {
    code: number
    message: string
    details?: any
}

// 添加基础响应接口
export interface BaseResponse<T = any> {
    code: number
    msg: string
    data: T
    success: boolean
    fail: boolean

    [key: string]: any
}

/**
 * 分页请求参数
 */
export interface PageParams {
    pageNum?: number
    pageSize?: number
    sortBy: string
    order: string

    [key: string]: any
}

// 分页响应结构
export interface PageResponse<T = any> {
    content: T[]
    empty: boolean
    first: boolean
    last: boolean
    number: number
    numberOfElements: number
    pageable: Pageable
    totalElements: number
    totalPages: number
}

export interface Pageable {
    offset: number
    pageNumber: number
    pageSize: number
    paged: boolean
    sort: Sort
    unpaged: boolean
}

export interface Sort {
    empty: boolean
    sorted: boolean
    unsorted: boolean
}

export interface Pagination {
    pageNum: number
    pageSize: number
    total: number
}

// 下拉选项
export interface SelectOption {
    value: string | number
    label: string
    disabled?: boolean
}

/**
 * 存储项配置
 */
interface StorageOptions {
    /** 过期时间（毫秒） */
    expires?: number;
    /** 是否加密 */
    encrypt?: boolean;
    /** 命名空间 */
    namespace?: string;
}

/**
 * 存储项数据结构
 */
interface StorageItem<T = any> {
    /** 数据值 */
    value: T;
    /** 过期时间戳 */
    expires?: number;
    /** 创建时间戳 */
    timestamp: number;
}