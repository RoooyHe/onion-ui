import type {PageParams} from "@/types/global";

export interface Vendor {
    id: number
    vendorName: string
}

export interface VendorPageQuery extends PageParams {
    vendorName: string
}