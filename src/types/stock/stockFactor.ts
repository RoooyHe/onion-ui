export interface StockFactor {
  id?: string;
  sku?: string;
  vendorItemId?: number;
  zvalue?: number;
  ufValue?: number;
  rvalue?: number;
  createTime?: string;
  updateTime?: string;
}

export interface StockFactorQueryParams {
  sku?: string;
  vendorItemId?: number;
  pageNum?: number;
  pageSize?: number;
}
