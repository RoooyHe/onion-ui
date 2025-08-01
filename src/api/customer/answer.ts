// @/api/customerSys/answer.ts
import request from '@utils/request'
import type {
    QAItem,
    QueryParams,
    ApiResponse,
} from '@/types/customer/answer.ts'
// 查询商品咨询列表
export function listQA(params: QueryParams) {
    return request({
        url: '/customerSys/QA/list',
        method: 'get',
        params
    }) as Promise<ApiResponse<QAItem[]>>
}

// 查询商品咨询详细
export function getQA(id: number) {
    return request({
        url: `/customerSys/QA/${id}`,
        method: 'get'
    }) as Promise<ApiResponse<QAItem>>
}

// 新增商品咨询
export function addQA(data: QAItem) {
    return request({
        url: '/customerSys/QA',
        method: 'post',
        data
    }) as Promise<ApiResponse>
}

// 修改商品咨询
export function updateQA(data: QAItem) {
    return request({
        url: '/customerSys/QA',
        method: 'put',
        data
    }) as Promise<ApiResponse>
}

// 删除商品咨询
export function delQA(ids: number | number[]) {
    return request({
        url: `/customerSys/QA/${Array.isArray(ids) ? ids.join(',') : ids}`,
        method: 'delete'
    }) as Promise<ApiResponse>
}