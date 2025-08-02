import type {PageParams} from "@/types/global";

export interface Keyword {
    id: number
    keyword: string
    type: number
    linkKeyword: string
    createdAt: Date
    updatedAt: Date
    definCron: string
    customCron: string
    enabled: boolean
}

export interface KeywordListQuery {
    type: number
    keyword: string
}

export interface KeywordPageQuery extends PageParams{
    type: number
    keyword: string
    definCron: string
}
