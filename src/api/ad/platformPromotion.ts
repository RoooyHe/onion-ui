import type {PlatformPromotion, PlatformPromotionPageQuery} from "@/types/ad/PlatformPromotion.ts";
import type {BaseResponse, PageResponse} from "@/types/global";

export function createPlatformPromotion(body: PlatformPromotion): Promise<BaseResponse> {
    return request({
        url: "/api/v1/ad/promotion/create",
        method: "POST",
        data: body
    })
}

export function updatePlatformPromotion(body: PlatformPromotion): Promise<BaseResponse<PlatformPromotion>> {
    return request({
        url: "/api/v1/ad/promotion/update",
        method: "PUT",
        data: body
    })
}

export function platformPromotionPage(params: PlatformPromotionPageQuery): Promise<BaseResponse<PageResponse<PlatformPromotion>>> {
    return request({
        url: '/api/v1/ad/promotion/page',
        method: 'GET',
        params: params
    })
}

export function deletePlatformPromotion(id: string): Promise<BaseResponse<boolean>> {
    return request({
        url: `/api/v1/ad/promotion/delete/${id}`,
        method: 'DELETE'
    })
}