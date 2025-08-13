import type {BaseResponse, PageResponse} from "@/types/global";
import type {ReturnCargo, ReturnCargoPageQuery, ReturnStatic} from "@/types/return/returnCargo.ts";

export function returnList(): Promise<BaseResponse<ReturnCargo[]>> {
    return request({
        url: '/api/v1/return/data/list',
        method: 'get'
    })
}

export function returnPage(query: ReturnCargoPageQuery): Promise<BaseResponse<PageResponse<ReturnCargo>>> {
    return request({
        url: '/api/v1/return/data/page',
        method: 'get',
        params: query
    })
}

export function returnStatic(): Promise<BaseResponse<ReturnStatic>> {
    return request({
        url: '/api/v1/return/data/static',
        method: 'get'
    })
}