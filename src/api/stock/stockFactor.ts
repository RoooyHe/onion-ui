import type {BaseResponse, PageResponse} from "@/types/global";
import type {StockFactor} from "@/types/stock/stockFactor";
import request from "@/utils/request";

// Request interfaces to match backend
interface CreateStockFactorRequest {
    sku: string;
    vendorItemId: number;
    zzValue?: number;
    ufValue?: number;
    rrValue?: number;
}

interface UpdateStockFactorRequest extends CreateStockFactorRequest {
    id: string;
}

export function stockFactorPage(
    pageNum: number,
    pageSize: number,
    sku?: string,
    vendorItemId?: number,
): Promise<BaseResponse<PageResponse<StockFactor>>> {
    return request({
        url: "/api/v1/stock/factor/page",
        method: "get",
        params: {
            page: pageNum - 1,
            size: pageSize,
            sku,
            vendorItemId,
        },
    });
}

export function stockFactorCreate(
    data: CreateStockFactorRequest,
): Promise<BaseResponse<StockFactor>> {
    return request({
        url: "/api/v1/stock/factor/create",
        method: "post",
        data,
    });
}

export function stockFactorUpdate(
    data: UpdateStockFactorRequest,
): Promise<BaseResponse<StockFactor>> {
    return request({
        url: "/api/v1/stock/factor/update",
        method: "put",
        data,
    });
}

export function stockFactorDelete(id: string): Promise<BaseResponse<boolean>> {
    return request({
        url: `/api/v1/stock/factor/delete/${id}`,
        method: "delete",
    });
}

export function stockFactorExport(
    sku?: string,
    vendorItemId?: number,
): Promise<Blob> {
    return request({
        url: "/api/v1/stock/factor/export",
        method: "get",
        params: {
            sku,
            vendorItemId,
        },
        responseType: "blob",
    });
}

export function stockFactorExportTemplate(): Promise<Blob> {
    return request({
        url: "/api/v1/stock/factor/exportTemplate",
        method: "get",
        responseType: "blob",
    });
}

export function stockFactorImport(file: File): Promise<BaseResponse<any>> {
    const formData = new FormData();
    formData.append("file", file);
    return request({
        url: "/api/v1/stock/factor/import",
        method: "post",
        data: formData,
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
}