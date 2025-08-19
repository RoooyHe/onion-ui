import type {
    OrderStaticDTO,
    ReturnClassisStaticDTO,
    ReturnProductStatisticsDTO,
    ReturnQuery,
    ReturnReasonStatisticsDTO
} from "@/types/return/static.ts";
import type {BaseResponse} from "@/types/global";


export function fetchOrderStatics(params: ReturnQuery): Promise<BaseResponse<OrderStaticDTO>> {
    return request({
        url: '/api/v1/return/data/static',
        method: 'get',
        params: params
    });
}

export function fetchTopReturnProducts(params: ReturnQuery): Promise<BaseResponse<ReturnProductStatisticsDTO[]>> {
    return request({
        url: '/api/v1/return/data/top-products',
        method: 'get',
        params: params
    });
}

export function fetchTopReturnReasons(params: ReturnQuery): Promise<BaseResponse<ReturnReasonStatisticsDTO[]>> {
    return request({
        url: '/api/v1/return/data/top-reasons',
        method: 'get',
        params: params
    });
}


export function fetchTopProductsByReason(params: ReturnQuery): Promise<BaseResponse<ReturnClassisStaticDTO[]>> {
    return request({
        url: '/api/v1/return/data/top-products-by-reason',
        method: 'get',
        params: params
    });
}
