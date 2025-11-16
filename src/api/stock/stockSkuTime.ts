import type { BaseResponse, PageParams, PageResponse } from "@/types/global";
import type { StockSkuTime } from "@/types/stock/stockSkuTime";
import request from "@/utils/request";

export function stockSkuTimePage(
  pageNum: number,
  pageSize: number,
  sku?: string,
  vendorItemId?: number,
  warehouseType?: string,
  transportMode?: string,
): Promise<BaseResponse<PageResponse<StockSkuTime>>> {
  return request({
    url: "/api/v1/stock/sku-time/page",
    method: "get",
    params: {
      page: pageNum - 1,
      size: pageSize,
      sku,
      vendorItemId,
      warehouseType,
      transportMode,
    },
  });
}

export function stockSkuTimeCreate(
  data: StockSkuTime,
): Promise<BaseResponse<StockSkuTime>> {
  return request({
    url: "/api/v1/stock/sku-time/create",
    method: "post",
    data,
  });
}

export function stockSkuTimeUpdate(
  data: StockSkuTime,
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
