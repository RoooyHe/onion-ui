import type {PageParams} from "@/types/global";

export interface Keyword {
    id: number | undefined;
    keyword: string
    type: number
    linkKeyword: string
    createdAt: Date | undefined;
    updatedAt: Date | undefined;
    definCron: string
    customCron: string
    enabled: boolean
}

export interface KeywordListQuery {
    type: number
    keyword: string
}

export interface KeywordPageQuery extends PageParams {
    type: number
    keyword: string
    definCron: string
    enabled: boolean |undefined;
}