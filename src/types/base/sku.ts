export interface Sku {
  uuid: string;
  sellerProductId: number;
  productId: number;
  vendorItemId: number;
  sellerProductName: string;
  externalVendorSku: string;
  itemName: string;
  salePrice: number;
  vendorId: string;
}

export interface SellerProductNameDTO {
  uuid: string;
  sellerProductName: string;
}

export interface SkuPageQueryParams {
  sellerProductId: number | string | null;
  productId: number | string | null;
  vendorItemId: number | string | null;
  sellerProductName: string;
  externalVendorSku: string;
  itemName: string;
}
