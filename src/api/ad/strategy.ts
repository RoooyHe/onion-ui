// api/ad/strategyApi.ts

import type {BaseResponse, PageParams, PageResponse} from "@/types/global";
import type {AdGroupMonitorStrategy} from "@/types/ad/AdGroupMonitorStrategy.ts";

export function createStrategy(data: AdGroupMonitorStrategy): Promise<BaseResponse<AdGroupMonitorStrategy>> {
    return request({
        url: '/api/v1/ad/strategy',
        method: 'POST',
        data: data,
    })
}

// 更新策略
export function updateStrategy(id: string, data: AdGroupMonitorStrategy): Promise<AdGroupMonitorStrategy> {
    return request({
        url: `api/v1/ad/strategy/${id}`,
        method: 'PUT',
        data: data,
    })
}

// 删除策略
export function deleteStrategy(id: string): Promise<void> {
    return request({
        url: `api/v1/ad/strategy/${id}`,
        method: 'DELETE',
    })
}

// 分页获取策略列表
export function getStrategies(query: PageParams): Promise<BaseResponse<PageResponse<AdGroupMonitorStrategy>>> {
    return request({
        url: `api/v1/ad/strategy`,
        method: 'GET',
        params: query,
    })
}

// 获取指定广告组策略
export function getStrategyByAdGroup(adGroup: string): Promise<AdGroupMonitorStrategy> {
    return request({
        url: `api/v1/ad/strategy/adGroup/${adGroup}`,
        method: 'GET',
        params: adGroup
    })
}

// 获取启用的策略列表
export function getEnabledStrategies(): Promise<AdGroupMonitorStrategy[]> {
    return request({
        url: `api/v1/ad/strategy/enable`,
        method: 'GET',

    })
}

// 验证策略配置
export function validateStrategy(data: AdGroupMonitorStrategy): Promise<{ valid: boolean; message: string }> {
    return request({
        url: `api/v1/ad/strategy/validate`,
        method: 'POST',
        data: data
    })
}

export function getAllGroup(param: string): Promise<BaseResponse<Record<number, string[]>>> {
    return request({
        url: `/api/v1/ad/stat/adGroup`,
        method: 'GET',
        params: param
    })
}