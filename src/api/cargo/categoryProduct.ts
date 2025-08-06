import request from '@/utils/request'
import type {BaseResponse, PageResponse} from "@/types/global";
import type {CategoriesProduct} from "@/types/cargo/categoryProduct.ts";
import type {StatisticsData} from "@/types/customer/answer.ts";

export interface QueryParams {
    categoryId?: string
    productName?: string
    brandName?: string
    minSales?: number
    minPv?: number
    minConversionRate?: number
    startTime?: string
    endTime?: string
    pageNum: number
    pageSize: number
    sortBy: string
    order: string
}

// 分页查询
export function getPageList(params: QueryParams): Promise<BaseResponse<PageResponse<CategoriesProduct>>> {
    return request({
        url: '/api/v1/categories/products/page',
        method: 'get',
        params
    })
}

// 根据ID查询
export function getProductById(id: number): Promise<BaseResponse<CategoriesProduct>> {
    return request({
        url: `/api/v1/categories/products/${id}`,
        method: 'get'
    })
}

// 根据产品ID查询
export function getProductByProductId(productId: string): Promise<BaseResponse<CategoriesProduct>> {
    return request({
        url: `/api/v1/categories/products/product/${productId}`,
        method: 'get'
    })
}

// 新增产品
export function createProduct(data: CategoriesProduct): Promise<BaseResponse<CategoriesProduct>> {
    return request({
        url: '/api/v1/categories/products',
        method: 'post',
        data
    })
}

// 批量新增
export function createBatchProducts(data: CategoriesProduct[]): Promise<BaseResponse<CategoriesProduct[]>> {
    return request({
        url: '/api/v1/categories/products/batch',
        method: 'post',
        data
    })
}

// 更新产品
export function updateProduct(id: number, data: CategoriesProduct): Promise<BaseResponse<CategoriesProduct>> {
    return request({
        url: `/api/v1/categories/products/${id}`,
        method: 'put',
        data
    })
}

// 删除产品
export function deleteProduct(id: number): Promise<BaseResponse<void>> {
    return request({
        url: `/api/v1/categories/products/${id}`,
        method: 'delete'
    })
}

// 批量删除
export function deleteBatchProducts(ids: number[]): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/categories/products/batch',
        method: 'delete',
        data: ids
    })
}

// 导出数据
export function exportProducts(ids?: number[]): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/categories/products/export',
        method: 'get',
        params: {ids},
        responseType: 'blob'
    })
}

// 获取热销产品
export function getTopSellingProducts(categoryId: string, limit = 10): Promise<BaseResponse<CategoriesProduct[]>> {
    return request({
        url: '/api/v1/categories/products/top-selling',
        method: 'get',
        params: {categoryId, limit}
    })
}

// 获取评分最高产品
export function getTopRatedProducts(categoryId: string, limit = 10): Promise<BaseResponse<CategoriesProduct[]>> {
    return request({
        url: '/api/v1/categories/products/top-rated',
        method: 'get',
        params: {categoryId, limit}
    })
}

// 获取统计信息
export function getStatistics(categoryId?: string): Promise<BaseResponse<StatisticsData[]>> {
    return request({
        url: '/api/v1/categories/products/statistics',
        method: 'get',
        params: {categoryId}
    })
}
