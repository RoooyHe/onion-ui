import type {StockTimeInfo} from "./stockTimeInfo";

export interface StockInfoHistory {
  id: string;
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
  stockLevel: string;
  warehouseType: string;
  stockoutRate?: number;
  stockCanUseDate?: string;
  latestArrivalDate?: string;
  latestOrderDate?: string;
  purchaseOrderId: string;
  recordDate: string;
  createTime: string;
  updateTime: string;
    timeInfoList?: StockTimeInfo[];
}

export interface StockInfoHistoryQuery {
  pageNum: number;
  pageSize: number;
  sku?: string;
  vendorItemId?: number;
  warehouseType?: string;
  stockLevel?: string;
}

export interface StockInfoHistoryResponse {
  content: StockInfoHistory[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}