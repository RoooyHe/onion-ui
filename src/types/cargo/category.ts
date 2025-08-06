import type {PageParams} from "@/types/global";

export interface Category {
    id: number;
    categoryPath: string;
    categoryId: string
    createAt: string
    updateAt: string
    status: boolean
    keyword:string
}

export interface CategoryPageQuery extends PageParams {
    categoryId: string
    categoryPath: string
    status: boolean
    startTime: string
    endTime: string
}