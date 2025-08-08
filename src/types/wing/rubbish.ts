import type {PageParams} from "@/types/global";

export interface Rubbish {
    id: number
    productId: string
    keyword: string
    type: number
    createTime: string
    salesLast28d: number
    pvLast28Day: number
    conversionRate: number
    url: string
}

export interface rubbishPageQuery extends PageParams {
    keyword: string
    productId: string
    type: number
}