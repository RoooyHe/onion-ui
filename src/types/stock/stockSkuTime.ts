export interface StockSkuTime {
  id?: string;
  sku?: string;
  vendorItemId?: number;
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
