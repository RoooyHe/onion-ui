import request from "@/utils/request";
import type { BaseResponse, PageResponse } from "@/types/global";
import type {
  SellerProductNameDTO,
  Sku,
  SkuPageQueryParams,
} from "@/types/base/sku.ts";

export function getList(): Promise<BaseResponse<Sku[]>> {
  return request({
    url: "/api/v1/base/sku/list",
    method: "get",
  });
}

export function getPNameList(): Promise<BaseResponse<SellerProductNameDTO[]>> {
  return request({
    url: "/api/v1/base/sku/pNameList",
    method: "get",
  });
}

// 修改：skuPage 接收查询参数（pageNum,pageSize及其他筛选条件），通过 params 传递
export function skuPage(
  params: SkuPageQueryParams,
): Promise<BaseResponse<PageResponse<Sku>>> {
  return request({
    url: "/api/v1/base/sku/page",
    method: "get",
    params,
  });
}

// 新增：更新当前价格方法
export function updateCurrentPrice(
  uuid: string,
  price: number,
): Promise<BaseResponse<boolean>> {
  return request({
    url: "/api/v1/base/sku/updateCurrentPrice",
    method: "put",
    params: { uuid, price },
  });
}

// 新增：根据 SKU 查询商品列表
export function getListBySku(sku: string): Promise<BaseResponse<Sku[]>> {
  return request({
    url: "/api/v1/base/sku/bySku",
    method: "get",
    params: { sku },
  });
}
