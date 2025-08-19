import type {
    OrderStaticDTO,
    ReturnClassisStaticDTO,
    ReturnProductStatisticsDTO,
    ReturnQuery,
    ReturnReasonStatisticsDTO
} from "@/types/return/static.ts";
import type {BaseResponse} from "@/types/global";


export function fetchOrderStaticsRG(params: ReturnQuery): Promise<BaseResponse<OrderStaticDTO>> {
    return request({
        url: '/api/v1/return/dataRG/static',
        method: 'get',
        params: params
    });
}

export function fetchTopReturnProductsRG(params: ReturnQuery): Promise<BaseResponse<ReturnProductStatisticsDTO[]>> {
    return request({
        url: '/api/v1/return/dataRG/top-products',
        method: 'get',
        params: params
    });
}

export function fetchTopReturnReasonsRG(params: ReturnQuery): Promise<BaseResponse<ReturnReasonStatisticsDTO[]>> {
    return request({
        url: '/api/v1/return/dataRG/top-reasons',
        method: 'get',
        params: params
    });
}


export function fetchTopProductsByReasonRG(params: ReturnQuery): Promise<BaseResponse<ReturnClassisStaticDTO[]>> {
    return request({
        url: '/api/v1/return/dataRG/top-products-by-reason',
        method: 'get',
        params: params
    });
}
