import type { BaseResponse, PageParams, PageResponse } from "@/types/global";
import type { StockFactor } from "@/types/stock/stockFactor";
import request from "@/utils/request";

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
  data: StockFactor,
): Promise<BaseResponse<StockFactor>> {
  return request({
    url: "/api/v1/stock/factor/create",
    method: "post",
    data,
  });
}

export function stockFactorUpdate(
  data: StockFactor,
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
