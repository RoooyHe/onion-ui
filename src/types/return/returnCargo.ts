import type {PageParams} from "@/types/global";

export interface ReturnCargo {
    uuid: string
    orderId: string
    paidAt: string
    deliveredDate: string
    createdAt: string
    faultByType: string
    returnReason1: string
    reasonCodeText: string
    cancelReason: string
    vendorItemId: string
    vendorItemName: string
    sellerProductName: string
    externalVendorSkuCode: string
    dataSource: string
    insertTime: string
    updateTime: string
}

export interface ReturnStatic {
    allCount: number
    onlyCount: number
    effectiveCount: number
    hasPaidTimeCount: number
    hasSKUCount: number
    startTime: string
    endTime: string
    reasonTop: Record<string, number>
    bearsFreightClassis: Record<string, number>
    sellerBears: Record<string, number>
}

export interface ReturnCargoPageQuery extends PageParams{
    orderId:string
    vendorItemName: string
    externalVendorSkuCode: string
}