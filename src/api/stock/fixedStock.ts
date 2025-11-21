import type {BaseResponse} from "@/types/global";
import type {FixedStockConfig} from "@/types/stock/fixedStock";
import request from "@/utils/request";

export function fixedStockList(params: {
    storeName?: string;
    stockType?: string;
    enabled?: boolean;
}): Promise<BaseResponse<FixedStockConfig[]>> {
    return request({
        url: "/api/v1/stock/fixed",
        method: "get",
        params,
    });
}

export function fixedStockAdd(
    data: FixedStockConfig
): Promise<BaseResponse<string>> {
    return request({
        url: "/api/v1/stock/fixed",
        method: "post",
        data,
    });
}

export function fixedStockBatchAdd(
    data: FixedStockConfig[]
): Promise<BaseResponse<number>> {
    return request({
        url: "/api/v1/stock/fixed/batch",
        method: "post",
        data,
    });
}

export function fixedStockUpdate(
    id: string,
    data: FixedStockConfig
): Promise<BaseResponse<void>> {
    return request({
        url: `/api/v1/stock/fixed/${id}`,
        method: "put",
        data,
    });
}

export function fixedStockDelete(id: string): Promise<BaseResponse<void>> {
    return request({
        url: `/api/v1/stock/fixed/${id}`,
        method: "delete",
    });
}

export function fixedStockToggle(
    id: string,
    enabled: boolean
): Promise<BaseResponse<void>> {
    return request({
        url: `/api/v1/stock/fixed/${id}/toggle`,
        method: "put",
        params: {
            enabled,
        },
    });
}

export function fixedStockGetByVendorItemId(
    vendorItemId: string
): Promise<BaseResponse<FixedStockConfig>> {
    return request({
        url: `/api/v1/stock/fixed/item/${vendorItemId}`,
        method: "get",
    });
}

export function fixedStockSync(): Promise<BaseResponse<string>> {
    return request({
        url: "/api/v1/stock/fixed/sync",
        method: "post",
    });
}