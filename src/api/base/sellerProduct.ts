import type {BaseResponse, PageParams, PageResponse} from "@/types/global";
import type {SellerProduct} from "@/types/base/sellerProduct.ts";

export function getPage(query: PageParams): Promise<BaseResponse<PageResponse<SellerProduct>>> {
    return request({
        url: "/api/v1/base/sellerProduct/page",
        method: "GET",
        params: query
    })
}

export function update(data: SellerProduct): Promise<BaseResponse<SellerProduct>> {
    return request({
        url: "/api/v1/base/sellerProduct/update",
        method: "PUT",
        data
    })
}