export interface Sales {
    consecutive_falling: Change[]
    consecutive_rising: Change[]
    falling_ranking: Rank[]
    rising_ranking: Rank[]
    stats: stats
}

export interface Change {
    days_ago_1: number
    days_ago_2: number
    days_ago_3: number
    product_name: string
    sku: number
}

export interface Rank {
    days_ago_3: number
    product_name: string
    sales_difference: number
    sku: number
    yesterday_sales: number
}

export interface stats {
    fallingProducts: number
    risingProducts: number
    stableProducts: number
    totalProducts: number
}