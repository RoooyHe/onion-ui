// types/ad/AdvertisingPerformanceStat.ts

export interface AdvertisingPerformanceStat {
    id?: string;
    adGroup?: string;
    statDate: string; // LocalDate 格式，通常用 'YYYY-MM-DD'

    // 曝光量
    impressions?: number;
    impressionsDiff?: number;

    // 点击率 CTR
    CTR?: number;
    ctrDiff?: number;

    // 转化率 CVR
    CVR?: number;
    cvrDiff?: number;

    // 每次点击成本 CPC
    CPC?: number;
    cpcDiff?: number;

    // ACOS 广告成本销售比
    ACOS?: number;
    acosDiff?: number;

    // ROAS 投入产出比
    ROAS?: number;
    roasDiff?: number;

    // 零订单广告组数量
    zeroOrderGroups?: number;

    // 新客获客成本 CPNC
    CPNC?: number;
    cpncDiff?: number;

    // 新客ACOS
    NCACOS?: number;
    ncAcosDiff?: number;

    // 总广告占比 TACoS
    TACoS?: number;
    tacosDiff?: number;

    createdAt?: string; // ISO 时间格式
}

export type Page<T> = {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
};
