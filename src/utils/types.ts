// @/utils/customer.ts
export interface ApiResponse<T = any> {
    code: number
    msg: string
    message?: string
    data?: T
    total?: number
    rows?: T[]
    [key: string]: any
}

export interface PaginationParams {
    pageNum?: number
    pageSize?: number
    [key: string]: any
}

export interface PaginationResponse<T> {
    total: number
    rows: T[]
    [key: string]: any
}

export interface DownloadParams {
    [key: string]: any
}
