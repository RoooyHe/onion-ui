import type {BaseResponse, PageResponse} from "@/types/global";
import type {PriceMonitor, PriceMonitorPageQuery} from "@/types/price/priceMonitor.ts";

export function priceAnalyzeData(param: PriceMonitorPageQuery): Promise<BaseResponse<PageResponse<PriceMonitor>>> {
    return request({
        url: '/api/v1/coupang/page',
        method: 'GET',
        params: param,
    })
}