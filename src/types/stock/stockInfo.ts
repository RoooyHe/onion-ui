export interface StockInfo {
    id?: string;
    sku?: string;
    vendorItemId?: number;
    itemName?: string;
    productImg?: string;
    baseForecast?: number;
    sales7Avg?: number;
    sales14Avg?: number;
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
    stockCanUseDate?: Date,
    latestArrivalDate?: Date,
    latestOrderDate?: Date,
}