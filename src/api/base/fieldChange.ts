import type {BaseResponse, PageResponse} from "@/types/global";
import type {FieldChange, PageQuery} from "@/types/base/fieldChange.ts";

export function getPage(query: PageQuery): Promise<BaseResponse<PageResponse<FieldChange>>> {
    return request({
        url: '/api/v1/base/fieldChange/page',
        method: 'get',
        params: query
    })
}