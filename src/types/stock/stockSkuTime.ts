export interface StockSkuTime {
  id?: string;
  sku?: string;
  vendorItemId?: number;
  optionName?: string;
  sellerProductId?: number | string;
  productName?: string;
  productTime?: number;
  consolidationTime?: number;
  freightTime?: number;
  clearanceTime?: number;
  warehousingTime?: number;
  launchTime?: number;
  leadTime?: number;
  warehouseType?: string;
  chargePerson?: string;
  chargePersonTel?: number;
  transportMode?: string;
  viewSort?: number;
  createTime?: string;
  updateTime?: string;
}

export interface StockSkuTimeQueryParams {
  sku?: string;
  vendorItemId?: number;
  warehouseType?: string;
  transportMode?: string;
  pageNum?: number;
  pageSize?: number;
}
