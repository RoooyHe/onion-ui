export interface FixedStockConfig {
  id?: string;
  vendorItemId: string;
  storeName: string;
  fixedQuantity: number;
  stockType: string; // CLEARANCE 或 FIXED
  enabled?: boolean;
  remark?: string;
  createTime?: string;
  updateTime?: string;
  createBy?: string;
}

export interface FixedStockListQuery {
  storeName?: string;
  stockType?: string;
  enabled?: boolean;
}
