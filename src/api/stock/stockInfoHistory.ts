import request from "@/utils/request";

export const stockInfoHistoryPage = (
  pageNum: number,
  pageSize: number,
  sku?: string,
  vendorItemId?: number,
  warehouseType?: string,
  stockLevel?: string,
) =>
  request.get("/api/v1/stock/info-history/page", {
    params: {
      pageNum,
      pageSize,
      sku,
      vendorItemId,
      warehouseType,
      stockLevel,
    },
  });

export const stockInfoHistoryDetail = (id: string) =>
  request.get(`/api/v1/stock/info-history/${id}`);

export const stockInfoHistoryExport = (
  sku?: string,
  vendorItemId?: number,
  warehouseType?: string,
  stockLevel?: string,
) =>
  request.get("/api/v1/stock/info-history/export", {
    params: {
      sku,
      vendorItemId,
      warehouseType,
      stockLevel,
    },
    responseType: "blob",
  });

export const stockInfoHistoryDelete = (id: string) =>
  request.delete(`/api/v1/stock/info-history/${id}`);

export const stockInfoHistoryBatchDelete = (ids: string[]) =>
  request.post("/api/v1/stock/info-history/batch-delete", { ids });
