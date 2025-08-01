// src/api/customer/customer.ts
import request from '@utils/request'
import type {
    CustomerServiceItem,
    QueryParams,
    ApiResponse
} from '@/types/customer/customer'

// ==================== 客服服务API ====================

/**
 * 查询客服服务列表
 * @param params 查询参数
 * @returns 客服服务列表响应
 */
export function listCustomerService(
    params: QueryParams
): Promise<ApiResponse<CustomerServiceItem[]>> {
    return request({
        url: '/customerSys/CustomerService/list',
        method: 'get',
        params
    })
}

/**
 * 查询客服服务详细信息
 * @param id 客服服务ID
 * @returns 客服服务详情响应
 */
export function getCustomerService(
    id: number
): Promise<ApiResponse<CustomerServiceItem>> {
    return request({
        url: `/customerSys/CustomerService/${id}`,
        method: 'get'
    })
}

/**
 * 新增客服服务
 * @param data 客服服务表单数据
 * @returns 操作结果响应
 */
export function addCustomerService(
    data: CustomerServiceItem
): Promise<ApiResponse<void>> {
    return request({
        url: '/customerSys/CustomerService',
        method: 'post',
        data
    })
}

/**
 * 修改客服服务
 * @param data 客服服务表单数据
 * @returns 操作结果响应
 */
export function updateCustomerService(
    data: CustomerServiceItem
): Promise<ApiResponse<void>> {
    return request({
        url: '/customerSys/CustomerService',
        method: 'put',
        data
    })
}

/**
 * 删除客服服务
 * @param ids 客服服务ID或ID数组
 * @returns 操作结果响应
 */
export function delCustomerService(
    ids: number | number[]
): Promise<ApiResponse<void>> {
    return request({
        url: `/customerSys/CustomerService/${Array.isArray(ids) ? ids.join(',') : ids}`,
        method: 'delete'
    })
}

/**
 * 手动刷新客服数据
 * @returns 操作结果响应
 */
export function manualRefresh(): Promise<ApiResponse<void>> {
    return request({
        url: '/customerSys/CustomerService/refresh',
        method: 'post'
    })
}

/**
 * 导出客服服务数据
 * @param params 查询参数
 * @returns 导出文件下载链接
 */
export function exportCustomerService(
    params: QueryParams
): Promise<ApiResponse<string>> {
    return request({
        url: '/customerSys/CustomerService/export',
        method: 'get',
        params,
        responseType: 'blob'
    })
}

/**
 * 批量操作客服服务
 * @param ids ID数组
 * @param action 操作类型
 * @returns 操作结果响应
 */
export function batchCustomerService(
    ids: number[],
    action: 'enable' | 'disable' | 'delete'
): Promise<ApiResponse<void>> {
    return request({
        url: '/customerSys/CustomerService/batch',
        method: 'post',
        data: {
            ids,
            action
        }
    })
}
