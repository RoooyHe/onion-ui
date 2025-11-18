import type {BaseResponse, PageParams, PageResponse} from "@/types/global";
import type {SkuSpec} from "@/types/base/skuSpec.ts";
import request from "@/utils/request.ts";

export function skuSpecPage(pageParam: PageParams): Promise<BaseResponse<PageResponse<SkuSpec>>> {
    return request({
        url: "/api/v1/base/sku-spec/page",
        method: 'get',
        params: pageParam
    })
}

export function skuSpecCreate(data: SkuSpec): Promise<BaseResponse<SkuSpec>> {
    return request({
        url: "/api/v1/base/sku-spec/create",
        method: 'post',
        data: data
    })
}

export function skuSpecUpdate(data: SkuSpec): Promise<BaseResponse<SkuSpec>> {
    return request({
        url: "/api/v1/base/sku-spec/update",
        method: 'put',
        data: data
    })
}

export function skuSpecDelete(id: string): Promise<BaseResponse<boolean>> {
    return request({
        url: `/api/v1/base/sku-spec/delete/${id}`,
        method: 'delete'
    })
}

export function skuSpecExport(): Promise<Blob> {
    return request({
        url: "/api/v1/base/sku-spec/export",
        method: 'get',
        responseType: 'blob'
    })
}

export function skuSpecExportTemplate(): Promise<Blob> {
    return request({
        url: "/api/v1/base/sku-spec/exportTemplate",
        method: 'get',
        responseType: 'blob'
    })
}

export function skuSpecImport(file: File): Promise<BaseResponse<any>> {
    const formData = new FormData();
    formData.append('file', file);
    return request({
        url: "/api/v1/base/sku-spec/import",
        method: 'post',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}