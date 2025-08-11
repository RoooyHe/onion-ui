// type.ts
import type {PageParams} from "@/types/global";

export interface Competitive {
    id?: number;

    brandId?: number;
    vendorId?: number;

    salesLast28d?: number;
    pvLast28Day?: number;

    conversionRate?: number | null; // 使用 DoubleNaNConverter 处理 NaN
    rating?: number | null;         // 同上
    ratingCount?: number;
    ratingAdd?: number;

    createTime?: string; // LocalDateTime 格式，对应 ISO 字符串 'YYYY-MM-DDTHH:mm:ss'

    imagePath?: string;
    productName?: string;
    salePrice?: string | number; // BigDecimal 可以作为 string 或 number
    brandName?: string;
    vendorName?: string;
    productId?: string;
    deliveryMethod?: string;
    categoryHierarchy?: string;
    keyword?: string;

    // 忽略字段不包含在类型中（如 ExcelIgnore 注解的字段）
    // itemId, itemName, categoryId 等未映射到 Excel 输出，因此省略

    // 如果你需要完整字段也可以加上这些忽略字段：
    // itemId?: string;
    // itemName?: string;
    // categoryId?: string;
    // ...
}

export interface CompetitivePageQuery extends PageParams {
    productId?: string;
    productName?: string;
    productNameQueryType?: string;
    brandName?: string;
    keyword?: string;
    startTime?: string;
    endTime?: string;
    salesLast28d?: number;
    pvLast28Day?: number;
    minSalePrice?: number;
    maxSalePrice?: number;
    onlyLatest?: boolean;
    minRate: number
}

export interface SearchBody {
    keyword: string;
}

export interface MultiSearchBody {
    keywords: string[];
}