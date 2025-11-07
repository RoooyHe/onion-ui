import type { BaseResponse, PageResponse } from "@/types/global";
import type {
  PriceMonitor,
  PriceMonitorPageQuery,
} from "@/types/price/priceMonitor.ts";
import request from "@/utils/request";

export function priceAnalyzeData(
  param: any,
): Promise<BaseResponse<PageResponse<PriceMonitor>>> {
  return request({
    url: "/api/v1/coupang/page",
    method: "GET",
    params: param,
  });
}

export function calculateCoupangPrice(
  date: string,
): Promise<BaseResponse<any>> {
  return request({
    url: "/api/v1/coupang/calculation",
    method: "POST",
    params: {
      date: date,
    },
  });
}

export function getPriceHistory(
  vendorItemId: string,
  days?: number,
): Promise<BaseResponse<PriceMonitor[]>> {
  return request({
    url: "/api/v1/coupang/price-history",
    method: "GET",
    params: {
      vendorItemId: vendorItemId,
      days: days || 30,
    },
  });
}
