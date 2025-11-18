import type {BaseResponse, PageResponse} from "@/types/global";
import type {StockSkuTime, StockSkuTimeQueryParams} from "@/types/stock/stockSkuTime";
import request from "@/utils/request";

// Request interfaces to match backend
interface CreateStockSkuTimeRequest {
    sku: string;
    vendorItemId: number;
    productTime?: number;
    consolidationTime?: number;
    freightTime?: number;
    clearanceTime?: number;
    warehousingTime?: number;
    launchTime?: number;
    leadTime?: number;
    warehouseType?: string;
    chargePerson?: string;
    chargePersonTel?: string;
    transportMode?: string;
}

interface UpdateStockSkuTimeRequest extends CreateStockSkuTimeRequest {
    id: string;
}

export function stockSkuTimePage(
    pageNum: number,
    pageSize: number,
    params: StockSkuTimeQueryParams,
): Promise<BaseResponse<PageResponse<StockSkuTime>>> {
    return request({
        url: "/api/v1/stock/sku-time/page",
        method: "get",
        params: {
            page: pageNum - 1,
            size: pageSize,
            // Pass individual parameters directly
            sku: params.sku,
            vendorItemId: params.vendorItemId,
            warehouseType: params.warehouseType,
            transportMode: params.transportMode,
        },
    });
}

export function stockSkuTimeCreate(
    data: CreateStockSkuTimeRequest,
): Promise<BaseResponse<StockSkuTime>> {
    return request({
        url: "/api/v1/stock/sku-time/create",
        method: "post",
        data,
    });
}

export function stockSkuTimeUpdate(
    data: UpdateStockSkuTimeRequest,
): Promise<BaseResponse<StockSkuTime>> {
    return request({
        url: "/api/v1/stock/sku-time/update",
        method: "put",
        data,
    });
}

export function stockSkuTimeDelete(id: string): Promise<BaseResponse<boolean>> {
    return request({
        url: `/api/v1/stock/sku-time/delete/${id}`,
        method: "delete",
    });
}

export function stockSkuTimeExport(
    params: StockSkuTimeQueryParams,
): Promise<Blob> {
    return request({
        url: "/api/v1/stock/sku-time/export",
        method: "get",
        params: {
            sku: params.sku,
            vendorItemId: params.vendorItemId,
            warehouseType: params.warehouseType,
            transportMode: params.transportMode,
        },
        responseType: "blob",
    });
}

export function stockSkuTimeExportTemplate(): Promise<Blob> {
    return request({
        url: "/api/v1/stock/sku-time/exportTemplate",
        method: "get",
        responseType: "blob",
    });
}

export function stockSkuTimeImport(file: File): Promise<BaseResponse<any>> {
    const formData = new FormData();
    formData.append("file", file);
    return request({
        url: "/api/v1/stock/sku-time/import",
        method: "post",
        data: formData,
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
}