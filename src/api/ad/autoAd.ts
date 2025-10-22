import type {AutoAdvertising} from "@/types/ad/AutoAdvertising.ts";
import type {BaseResponse, PageResponse} from "@/types/global";

export function createAutoAdvertising(body: AutoAdvertising): Promise<BaseResponse<AutoAdvertising>> {
    return request({
        url: '/api/v1/ad/auto/create',
        method: 'POST',
        data: body
    })
}

export function updateAutoAdvertising(body: AutoAdvertising): Promise<BaseResponse<AutoAdvertising>> {
    return request({
        url: '/api/v1/ad/auto/update',
        method: 'PUT',
        data: body
    })
}

export function autoAdvertisingPage(body: AutoAdvertising): Promise<BaseResponse<PageResponse<AutoAdvertising>>> {
    return request({
        url: '/api/v1/ad/auto/page',
        method: 'GET',
        params: body
    })
}

export function deleteAutoAdvertising(id: string): Promise<BaseResponse<boolean>> {
    return request({
        url: `/api/v1/ad/auto/delete/${id}`,
        method: 'DELETE'
    })
}