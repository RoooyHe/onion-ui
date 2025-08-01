// src/types/api.ts
/**
 * API响应通用类型定义
 */
export interface ApiResponse<T = any> {
    code: number
    message: string
    data: T
    timestamp?: string
    path?: string
}

/**
 * 分页响应类型
 */
export interface PageResponse<T> {
    records: T[]
    total: number
    size: number
    current: number
    pages: number
}

/**
 * 分页请求参数
 */
export interface PageParams {
    current?: number
    size?: number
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
