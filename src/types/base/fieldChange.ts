import type {PageParams} from "@/types/global";

export interface FieldChange {
    id: string
    changeType: string
    fieldName: string
    sellerProductId: string
    sellerProductItemId: string
    vendorId: string
    vendorItemId: string
    productName: string
    itemName: string
    storeName: string
    oldValue: string
    newValue: string
    changeTime: string
    createdAt: string
}

export interface PageQuery extends PageParams {
    changeType: string
    sellerProductId: string
    sellerProductItemId: string
    vendorId: string
    vendorItemId: string
    productId: string
    productName: string
    itemName: string
    startTime: string
    endTime: string
}