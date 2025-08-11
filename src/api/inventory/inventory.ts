import type {BaseResponse} from "@/types/global";
import type {Inventory, Product, QueryParam, Summary, SummaryDetail} from "@/types/inventory/inventory.ts";

export function GetSku(query: QueryParam): Promise<BaseResponse<Inventory>> {
    return callablePyRequest({
        url: '/django-api/inventory/api/mabang',
        method: 'get',
        params: query
    })
}

export function Summary(): Promise<BaseResponse<Summary[]>> {
    return callablePyRequest({
        url: '/django-api/inventory/api/mabang-age/summary/',
        method: 'get'
    })
}

export function AgeDetail(params: string): Promise<BaseResponse<SummaryDetail[]>> {
    return callablePyRequest({
        url: '/django-api/inventory/api/mabang-age/details/',
        method: 'get',
        params: params
    })
}

export function ProductList(): Promise<BaseResponse<Product>> {
    return callablePyRequest({
        url: '/django-api/sales/api/products-list/',
        method: 'get'
    })
}