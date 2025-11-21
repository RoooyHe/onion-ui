export const stockInfoPage = (
  pageNum: number,
  pageSize: number,
  sku?: string,
  vendorItemId?: number,
  warehouseType?: string,
  stockLevel?: string,
) =>
  request.get("/api/v1/stock/info/page", {
    params: {
      pageNum,
      pageSize,
      sku,
      vendorItemId,
      warehouseType,
      stockLevel,
    },
  });

export const stockInfoUpdate = (data: {
  id: string;
  baseForecast?: number;
  safetyStock?: number;
  reorderPoint?: number;
  stockLevel?: string;
}) => request.put("/api/v1/stock/info/update", data);

export const stockInfoExport = (
  sku?: string,
  vendorItemId?: number,
  warehouseType?: string,
  stockLevel?: string,
) =>
  request.get("/api/v1/stock/info/export", {
    params: {
      sku,
      vendorItemId,
      warehouseType,
      stockLevel,
    },
    responseType: "blob",
  });

export const stockInfoGenerateOrder = (data: {
  stockInfoId: string;
  sku: string;
  vendorItemId: number;
  itemName: string;
  productImg?: string;
  baseForecast?: number;
  lt?: number;
  safetyStock?: number;
  reorderPoint?: number;
  currentQuantity?: number;
  waitInCargo?: number;
  orderQuantity?: number;
  finalQuantity?: number;
  salesForecast?: number;
  cube?: number;
  stockLevel?: string;
  warehouseType?: string;
  stockoutRate?: number;
  stockCanUseDate?: string;
  latestArrivalDate?: string;
  latestOrderDate?: string;
  purchaseOrderId: string;
  recordDate: string;
}) => request.post("/api/v1/stock/info-history/generate-order", data);
