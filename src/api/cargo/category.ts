import type {BaseResponse, PageResponse} from "@/types/global";
import type {Category, CategoryPageQuery} from "@/types/cargo/category.ts";

export function categoryPage(query: CategoryPageQuery): Promise<BaseResponse<PageResponse<Category>>> {
    return request({
        url: "/api/v1/category/categories/page",
        method: 'get',
        params: query
    })
}

export function categoryInfo(id: number): Promise<BaseResponse<Category>> {
    return request({
        url: `/api/v1/category/categories/${id}`,
        method: 'get'
    })
}

export function getByCategoryId(id: number): Promise<BaseResponse<Category>> {
    return request({
        url: `/api/v1/category/categories/category/${id}`,
        method: 'get'
    })
}

export function getByPath(categoryPath: string): Promise<BaseResponse<Category[]>> {
    return request({
        url: `/api/v1/category/categories/path`,
        method: 'get',
        params: {categoryPath}
    })
}

export function getByCreatedTime(query: CategoryPageQuery): Promise<BaseResponse<PageResponse<Category>>> {
    return request({
        url: `/api/v1/category/categories/created-time`,
        method: 'get',
        params: query
    })
}

export function saveCategory(data: Category): Promise<BaseResponse<Category>> {
    return request({
        url: `/api/v1/category/categories`,
        method: 'post',
        data
    })
}

export function saveBatchCategory(data: Category[]): Promise<BaseResponse<Category[]>> {
    return request({
        url: `/api/v1/category/categories/batch`,
        method: 'post',
        data
    })
}

export function updateCategory(data: Category): Promise<BaseResponse<Category>> {
    return request({
        url: `/api/v1/category/categories`,
        method: 'put',
        data
    })
}

export function deleteCategory(id: number): Promise<BaseResponse<Category>> {
    return request({
        url: `/api/v1/category/categories/${id}`,
        method: 'delete'
    })
}

export function deleteBatchCategory(data: number[]): Promise<BaseResponse<Category[]>> {
    return request({
        url: `/api/v1/category/categories/batch`,
        method: 'delete',
        data
    })
}

export function countCategory(): Promise<BaseResponse<any>> {
    return request({
        url: `/api/v1/category/categories/count`,
        method: 'get'
    })
}

export function updateStatus(id: number, status: boolean): Promise<BaseResponse<Category>> {
    return request({
        url: `/api/v1/category/categories/${id}/status`,
        method: 'put',
        params: {status}
    })
}

export function getAllData(): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/category/categories/getData',
        method: 'get'
    })
}

export function getCheckData(keyword: string): Promise<BaseResponse<void>> {
    return request({
        url: `/api/v1/category/categories/getOneData`,
        method: 'get',
        params: {
            keyword
        }
    })
}