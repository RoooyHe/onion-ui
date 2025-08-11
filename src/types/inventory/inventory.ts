export interface Inventory {
    sku_groups: Sku[]
    total_count: number
    sales_turnover_rate: Rate
    active_sku: number
    valid_sku: number
}

export interface Sku {
    sku_number: string
    chinese_name: string
    items: SkuItem[]
    total_7_days: number
    total_28_days: number
    total_available_stock: number
    total_storage_stock: number
    warehouse_count: number
    avg_inventory_age: number
    avg_7_days_sales: number
    avg_28_days_sales: number
}

export interface SkuItem {
    warehouse: string
    activity_level: string
    sales_7_days: number
    sales_28_days: number
    available_stock: number
    storage_stock: number
    available_days: number
    inventory_age: number
    avg_7_days_sales: number
    avg_28_days_sales: number
    daily_forecast_sales: number
    update_time: string
}

export interface Rate {
    weekly_rate: number
    monthly_rate: number
}

export interface QueryParam {
    q: string
    warehouse: string
    stock_age_category: string
}

export interface Summary {
    name: string
    value: number
    percentage: number
    bracket: string
}

export interface SummaryDetail {
    sku: string
    product_name: string
    warehouse: string
    bracket_inventory: number
    total_inventory: number
}

export interface Product {
    product_id: number
    vendor_item_id: number
    vendor_item_name: string
    sales_price: string
    sum_last_5_days: number
    days_ago_1: number
    days_ago_2: number
    days_ago_3: number
    days_ago_4: number
    days_ago_5: number
    update_time: string
}