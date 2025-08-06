import type {BaseResponse, PageResponse} from "@/types/global";
import type {Vendor, VendorPageQuery} from "@/types/base/vendor.ts";

export function vendorList(VendorName: string): Promise<BaseResponse<Vendor[]>> {
    return request({
        url: '/api/v1/wing/vendor/list',
        method: 'get',
        params: VendorName
    })
}

export function vendorPage(query: VendorPageQuery): Promise<BaseResponse<PageResponse<Vendor>>> {
    return request({
        url: '/api/v1/wing/vendor/page',
        method: 'get',
        params: query
    })
}