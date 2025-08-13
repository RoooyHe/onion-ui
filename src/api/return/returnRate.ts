import type {BaseResponse, PageResponse} from "@/types/global";
import type {ReturnRate, ReturnRatePageQuery} from "@/types/return/returnRate.ts";

export function ratePage(query: ReturnRatePageQuery): Promise<BaseResponse<PageResponse<ReturnRate>>> {
    return request({
        url: '/api/v1/return/rate/page',
        method: 'get',
        params: query
    })
}