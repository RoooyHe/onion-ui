// @/api/customerSys/answer.ts
import request from '@utils/request'
import type {QAItem, QueryParams,} from '@/types/customer/answer.ts'
import type {BaseResponse} from "@/types/global";

// 查询商品咨询列表
export function listQA(params: QueryParams) {
    return request({
        url: '/api/v1/customer/products/list',
        method: 'get',
        params
    }) as Promise<BaseResponse<QAItem[]>>
}

// 查询商品咨询详细
export function getQA(customerId: number) {
    return request({
        url: `/api/v1/customer/products/detail`,
        method: 'get',
        params: customerId
    }) as Promise<BaseResponse<QAItem>>
}

// 新增商品咨询
export function addQA(data: QAItem) {
    return request({
        url: '/api/v1/customer/products/save',
        method: 'post',
        data
    }) as Promise<BaseResponse>
}

// 修改商品咨询
export function updateQA(data: QAItem) {
    return request({
        url: '/api/v1/customer/products/update',
        method: 'put',
        data
    }) as Promise<BaseResponse>
}

// 删除商品咨询
export function delQA(ids: number | number[]) {
    return request({
        url: `/api/v1/customer/products/edit/delete/${Array.isArray(ids) ? ids.join(',') : ids}`,
        method: 'delete'
    }) as Promise<BaseResponse>
}