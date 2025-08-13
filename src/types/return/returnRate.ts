import type {PageParams} from "@/types/global";

export interface ReturnRate {
    uuid: string
    batchId: string
    vendorItemId: string
    productName: string
    sku: string
    returnCount: number
    totalOrderCount: number
    returnRate: string
    customerFaultRate: string
    analysisDate: string
    dataSource: string
    insertTime: string
}

export interface ReturnRatePageQuery extends PageParams{
    batchId: string
    vendorItemId: string
    productName: string
}