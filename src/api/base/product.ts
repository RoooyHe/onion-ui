import type {BaseResponse, PageResponse} from "@/types/global";
import type {Product, ProductPageQuery} from "@/types/base/product.ts";

export function productPage(query: ProductPageQuery): Promise<BaseResponse<PageResponse<Product>>> {
    return request({
        url: "/api/v1/wing/product/page",
        method: 'get',
        params: query
    })
}