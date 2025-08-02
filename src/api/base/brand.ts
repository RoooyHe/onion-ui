import type {BaseResponse, PageParams, PageResponse} from "@/types/global";
import type {Brand} from "@/types/base/brand.ts";

export function brandList(brandName: string): Promise<BaseResponse<Brand[]>> {
    return request({
        url: "/api/v1/base/brand/list",
        method: 'get',
        param: brandName
    })
}

export function brandPage(brandName: string, pageParam: PageParams): Promise<BaseResponse<PageResponse<Brand>>> {
    return request({
        url: "/api/v1/base/brand/page",
        method: 'get',
        param: brandName, pageParam
    })
}