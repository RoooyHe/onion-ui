import type {BaseResponse} from "@/types/global";
import type {SellerProductNameDTO, Sku} from "@/types/base/sku.ts";

export function getList(): Promise<BaseResponse<Sku[]>> {
    return request({
        url: '/api/v1/base/sku/list',
        method: 'get'
    })
}

export function getPNameList(): Promise<BaseResponse<SellerProductNameDTO[]>> {
    return request({
        url: '/api/v1/base/sku/pNameList',
        method: 'get'
    })
}