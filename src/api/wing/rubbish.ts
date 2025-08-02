// src/api/wing/rubbish.ts
import type {BaseResponse, PageResponse} from "@/types/global";
import type {Rubbish, rubbishPageQuery} from "@/types/wing/rubbish.ts";

export function tagRubbishBatch(productIds: Rubbish[]): Promise<BaseResponse<void>> {
    return request({
        url: '/api/v1/wing/rubbish/tag',
        method: 'post',
        data: productIds,
    });
}

export function tagSpareBatch(productIds: Rubbish[]): Promise<BaseResponse<void>> {
    return tagRubbishBatch(productIds); // 复用接口，type=2
}

export function deleteRubbish(id: number): Promise<BaseResponse<void>> {
    return request({
        url: `/api/v1/wing/rubbish/delete/${id}`,
        method: 'delete'
    })
}

export function rubbishList(query: rubbishPageQuery): Promise<BaseResponse<PageResponse<Rubbish>>> {
    return request({
        url: '/api/v1/wing/rubbish/list',
        method: 'get',
        query
    })
}

export function rubbishListWithImage(query: rubbishPageQuery): Promise<BaseResponse<PageResponse<Rubbish>>> {
    return request({
        url: '/api/v1/wing/rubbish/listWithImage',
        method: 'get',
        params: query
    })
}