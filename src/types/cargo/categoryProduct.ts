export interface CategoriesProduct {
    id?: number
    categoryId: string
    rankPosition: number
    productName: string
    imageUrl?: string
    finalPrice?: string
    discountRate?: string
    starRating?: string
    reviewCount?: string
    productUrl?: string
    crawlTime?: string
    productId: string
    brandId?: number
    vendorId?: number
    salesLast28d?: number
    pvLast28Day?: number
    conversionRate?: number
    ratingAdd?: number
    brandName?: string
    vendorName?: string
    deliveryMethod?: string
    itemId?: string
    itemName?: string
    itemCountOfProduct?: string
    matchType?: string
    vendorItemId?: string
    sponsored?: string
    matchingResultId?: string
    attributeTypes?: string
}

export interface ProductStatistics {
    totalProducts: number
    totalSales: number
    totalPv: number
    averageConversionRate: number
    avgRating: number
    brandDistribution: Record<string, number>
    vendorDistribution: Record<string, number>
    deliveryMethodDistribution: Record<string, number>
}
