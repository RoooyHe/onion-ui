export interface PlatformPromotion {
    id: string;
    promotionName: string;
    vendorId: string;
    vendorItemId: number;
    shopName: string;
    sellerProductName: string;
    itemName: string;
    msrp: number;
    asp: number;
    promotionPrice: number;
    stockQuantity: number;
    promotionStartTime: string;
    promotionEndTime: string;
    createTime: string;
    updateTime: string;
    deleteTime: string;
}

export interface PlatformPromotionPageQuery{
    vendorId:string;
    vendorItemId:string;
    promotionStartTime:string;
    promotionEndTime:string;
}