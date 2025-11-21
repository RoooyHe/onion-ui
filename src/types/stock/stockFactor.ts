export interface StockFactor {
  id?: string;
  sku?: string;
  vendorItemId?: number;
  optionName?: string;
  sellerProductId?: number | string;
  productName?: string;
  zzValue?: number;
  ufValue?: number;
  rrValue?: number;
  viewSort?: number;
  zValue?: number;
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
