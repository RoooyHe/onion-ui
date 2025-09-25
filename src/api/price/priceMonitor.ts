import type {BaseResponse} from "@/types/global";
import type {PriceMonitor} from "@/types/price/priceMonitor.ts";

export function priceAnalyzeData(): Promise<BaseResponse<PriceMonitor[]>> {
    return request({
        url: '/api/v1/coupang/product-coupons',
        method: 'GET',
    })
}