export interface StockFactor {
  id?: string;
  sku?: string;
  vendorItemId?: number;
  zValue?: number;
  ufValue?: number;
  rValue?: number;
  createTime?: string;
  updateTime?: string;
}

export interface StockFactorQueryParams {
  sku?: string;
  vendorItemId?: number;
  pageNum?: number;
  pageSize?: number;
}
