export interface FrontData {
    id: string;
    keyword: string;
    page: number;
    position: number;
    rank: number;
    naturalRank: number;
    vendorItemId: string;
    productId: string;
    productName: string;
    basePrice: number;
    salePrice: number;
    imageUrl: string;
    ratingStar: number;
    ratingCount: number;
    isAd: boolean;
    searchTime: string;
    createAt: string;
    url: string;
    pvLast28Day: number;
    salesLast28Day: number;
    conversionRate: number;
    brandName: string;
    vendorName: string;
    deliveryMethod: string;
}

export interface FrontQuery {
    productId: string;
    startTime: Date;
    endTime: Date;
}