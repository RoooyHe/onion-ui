import type {PageParams} from "@/types/global";

export interface PriceMonitor {
    /** 注册商品id */
    sellProductId: number;

    /** 选项id */
    vendorItemId: number;

    /** 商铺id */
    vendorId: string;

    /** 注册商品名 */
    sellerProductName: string;

    /** 选项名 */
    itemName: string;

    msrp: number;

    asp: number;

    /** 最低到手价 */
    lowestPrice: number;

    /** 立减后价格 */
    instantDiscountedPrice: number;

    /** 当前到手价 */
    currentPrice: number;

    /** 历史最低价 */
    historyLowestPrice: number;

    /** 价格状态 */
    priceStatus: number;

    /** 折扣率标记 */
    discountRateTag: string;

    /** 立减满减条件 */
    reductionConditions: string;

    /** 立减折扣率 */
    immediateReductionPresent: number;

    /** 立减最大折扣金额 */
    immediateReductionPrice: string;

    /** 下载满减条件 */
    downloadConditions: string;

    /** 下载折扣率 */
    downloadReductionRates: string;

    /** 下载最大折扣金额 */
    downloadReductionPrice: number;

    /** 下载最低使用金额 */
    downloadMinUsePrice: string;

    sku: string;

    /** 订单总数 */
    orderNum: number;

    /** 库存数量 */
    inventoryQuantity: number;

    inSales: boolean;

    productUrl: string;

    useDownloadCoupons: boolean;

    useImmediateCoupons: boolean;

    priceDate: Date;
    standardPrice: number;

}

export interface PriceMonitorPageQuery extends PageParams {
    vendorItemId?: number;
    priceDate?: string;
    latest?: boolean;
    page?: number;
    size?: number;
}