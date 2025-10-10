// src/api/wing/dict.ts

import type {Keyword, KeywordListQuery, KeywordPageQuery} from '@/types/wing/keyword';
import type {BaseResponse, PageResponse} from '@/types/global';
import request from '@/utils/request';


/**
 * 添加关键字
 */
export function keywordAdd(data: Keyword): Promise<BaseResponse<Keyword>> {
    return request({
        url: '/api/v1/wing/dict/save',
        method: 'post',
        data,
    });
}

/**
 * 批量更新关键词
 */
export function keywordBatchUpdate(data: Keyword[]): Promise<BaseResponse> {
    return request({
        url: '/api/v1/wing/dict/batchUpdate',
        method: 'PUT',
        data,
    })
}

/**
 * 删除关键字
 */
export function keywordDelete(id: number): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/wing/dict/delete',
        method: 'delete',
        params: {
            id,
        },
    });
}

/**
 * 根据条件获取列表
 */
export function keywordList(query: KeywordListQuery, config = {}): Promise<BaseResponse<Keyword[]>> {
    return request({
        url: '/api/v1/wing/dict/list',
        method: 'get',
        params: query,
        ...config
    });
}

/**
 * 分页查询关键字
 */
export function keywordPage(query: KeywordPageQuery): Promise<BaseResponse<PageResponse<Keyword>>> {
    return request({
        url: '/api/v1/wing/dict/page',
        method: 'get',
        params: query,
    });
}

/**
 * 导入 Excel 文件（注意 content-type）
 */
export function keywordImport(file: File): Promise<BaseResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return request({
        url: '/api/v1/wing/dict/import',
        method: 'post',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
}

/**
 * 导出模板（返回 Blob）
 */
export function keywordExportTemplate(): Promise<Blob> {
    return request({
        url: '/api/v1/wing/dict/exportTemplate',
        method: 'get',
        responseType: 'blob',
    });
}

/**
 * 刷新定时任务
 */
export function refreshTasks(): Promise<BaseResponse<string>> {
    return request({
        url: '/api/v1/wing/dict/refreshTasks',
        method: 'post',
    });
}

/**
 * 获取正在运行的任务列表
 */
export function getRunningTasks(): Promise<BaseResponse<string[]>> {
    return request({
        url: '/api/v1/wing/dict/runningTasks',
        method: 'get',
    });
}

/**
 * 查询某个任务是否在运行
 */
export function getTaskStatus(taskId: number): Promise<BaseResponse<boolean>> {
    return request({
        url: '/api/v1/wing/dict/taskStatus',
        method: 'get',
        params: {
            taskId,
        },
    });
}