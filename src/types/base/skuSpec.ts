export interface SkuSpec {
  id?: string;
  vendorItemId?: number;
  itemName: string;
  sellerProductId?: number;
  productName?: string;
  category?: string;
  saleMethod?: string;
  salesMount?: number;
  sku: string;
  productLength?: number;
  productHeight?: number;
  productWeight?: number;
  vendorName?: string;
  outLand?: string;
  boxPcs?: number;
  boxLength?: number;
  boxHeight?: number;
  boxWeight?: number;
  port?: string;
  moq?: number;
  lt?: number;
  salesEstimate?: number;
  productCbm?: string;
  boxCbm?: string;
  createTime?: string;
  updateTime?: string;
}

export interface SkuSpecQueryParams {
  vendorItemId?: number;
  itemName?: string;
  sellerProductId?: number;
  productName?: string;
  sku?: string;
  vendorName?: string;
  category?: string;
  pageNum?: number;
  pageSize?: number;
}

export interface SkuSpecSearchParams {
  itemName: string;
  sku: string;
  productName: string;
  vendorName: string;
  category: string;
}
