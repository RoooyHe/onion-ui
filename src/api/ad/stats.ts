// api/ad/statApi.ts


import type {BaseResponse, PageParams, PageResponse} from "@/types/global";
import type {AdvertisingPerformanceStat} from "@/types/ad/AdPerformanceStat.ts";


export function getPage(query: PageParams): Promise<BaseResponse<PageResponse<AdvertisingPerformanceStat>>> {
    return request({
        url: '/api/v1/ad/stat/page',
        method: 'GET',
        params: query
    })
}
