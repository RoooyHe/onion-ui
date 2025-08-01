// scr/type/customer.ts
export interface CustomerServiceItem {
    maijinCustomerServiceId?: number
    customerServiceUniqueKey?: string
    inquiryId?: string
    productId?: string
    sellerProductId?: string
    sellerItemId?: string
    vendorItemId?: string
    content?: string
    reply?: string
    aiReply?: string
    replyHistory?: string
    inquiryAt?: string
    orderIds?: string
    buyerEmail?: string
    shopName?: string
    entryTime?: string
    updateTime?: string
    itemName?: string
    platform?: string
    generalProductName?: string
    imageUrls?: string[]

    [key: string]: any
}

export interface QueryParams {
    pageNum: number
    pageSize: number
    customerServiceUniqueKey?: string
    inquiryId?: string
    productId?: string
    sellerProductId?: string
    sellerItemId?: string
    vendorItemId?: string
    content?: string
    reply?: string
    aiReply?: string
    replyHistory?: string
    inquiryAt?: string
    orderIds?: string
    buyerEmail?: string
    shopName?: string
    entryTime?: string
    imageUrl?: string
    itemName?: string
    platform?: string
    generalProductName?: string
}

export interface ApiResponse<T = any> {
    code: number
    msg: string
    total?: number
    rows?: T[]
    data?: T
}
