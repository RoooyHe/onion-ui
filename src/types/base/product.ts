export interface Product {
    productId: string
    productName: string
    imageUrl: string
    keyword: string
    cause: number
    createTime: string
    updateTime: string
}

export interface ProductPageQuery {
    productName: string
    keyword: string
    page: number
    size: number
}
