import type {BaseResponse} from "@/types/global";
import type {Sales} from "@/types/sales/sales.ts";

export function SalesAnalysis(): Promise<BaseResponse<Sales>> {
    return callablePyRequest({
        url: '/django-api/sales/api/sales-analysis',
        method: 'get'
    })
}