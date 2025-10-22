// src/api/wing/pk.ts

import type {BaseResponse, PageResponse} from '@/types/global';
import type {Competitive, CompetitivePageQuery, MultiSearchBody, SearchBody} from '@/types/wing/competitive';
import request from '@/utils/request';
import type {FrontData, FrontQuery} from "@/types/wing/frontData.ts";

/**
 * 分页查询竞品数据
 */
export function getCompetitivePage(query: CompetitivePageQuery): Promise<BaseResponse<PageResponse<Competitive>>> {
    return request({
        url: '/api/v1/wing/pk/page',
        method: 'get',
        params: query,
    });
}

/**
 * 单关键词获取竞品数据
 */
export function getCompetitiveData(body: SearchBody): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/wing/pk/data',
        method: 'post',
        data: body,
    });
}

/**
 * 多关键词获取竞品数据
 */
export function getCompetitiveMultiData(body: MultiSearchBody, noLink: boolean): Promise<BaseResponse<Record<string, any>>> {
    return request({
        url: '/api/v1/wing/pk/multiData',
        method: 'post',
        params: {noLink},
        data: body,
    });
}

export function getFrontDataByProductId(query: FrontQuery): Promise<BaseResponse<FrontData[]>> {
    return request({
        url: '/api/v1/wing/pk/frontDataList',
        method: 'get',
        params: query,
    })
}

/**
 * 导出无图片 Excel 文件
 */
export function exportCompetitive(ids: number[]): Promise<Blob> {
    return request({
        url: '/api/v1/wing/pk/export',
        method: 'get',
        params: {ids},
        responseType: 'blob',
    });
}

/**
 * 导出含图片的 Excel 文件
 */
export function exportCompetitiveWithImg(ids: number[]): Promise<Blob> {
    return request({
        url: '/api/v1/wing/pk/exportWithImg',
        method: 'get',
        params: {ids}, // 将数组作为对象的属性传递
        paramsSerializer: {
            indexes: null // 阻止添加索引
        },
        responseType: 'blob',
    });
}

/**
 * 获取报告数据
 */
export function getCompetitiveReport(
    productIds: string,
    startTime?: string,
    endTime?: string
): Promise<BaseResponse> {
    return request({
        url: '/api/v1/wing/pk/report',
        method: 'get',
        params: {productIds, startTime, endTime},
    });
}