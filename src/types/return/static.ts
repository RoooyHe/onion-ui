// types/returnTypes.ts

export interface OrderStaticDTO {
    orderCount: number;
    orderSales: number;
    returnCount: number;
    returnSales: number;
    returnRate: number;
    orderCountByShop: Record<string, number>; // 例如：{ "ShopA": 123, "ShopB": 456 }
}

export interface ReturnProductStatisticsDTO {
    productName: string;
    returnCount: number;
    totalOrderCount: number;
    returnRate: number;
    returnRatePercentage: string;
}

export interface ReturnReasonStatisticsDTO {
    reasonText: string;
    reasonCount: number;
    totalOrderCount: number;
    reasonRate: number;
    reasonRatePercentage: string;
}

export interface ReturnClassisStaticDTO {
    productName: string;
    reasonCodeText: string;
    returnCount: number;
}

export interface ReturnQuery {
    startTime: string
    endTime: string
    shopName: string
    vendorItemId: string
    skuCode: string
    productName: string
    shipmentType: string
}

export interface ReturnBody {
    orderStaticDTO: OrderStaticDTO
    returnTop10ProductDTOList: ReturnProductStatisticsDTO[]
    reasonPresentDTOList: ReturnReasonStatisticsDTO[]
    returnClassisStaticDTOS: ReturnClassisStaticDTO[]
}