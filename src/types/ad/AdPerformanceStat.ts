// types/ad/AdvertisingPerformanceStat.ts

export interface AdvertisingPerformanceStat {
    id?: string;
    campaignName?: string;
    statDate: string; // LocalDate 格式，通常用 'YYYY-MM-DD'
    metricType: string;

    // 曝光量
    impressions?: number;
    impressionsDiff?: number;

    // 点击率 CTR
    ctr?: number;
    ctrDiff?: number;

    // 转化率 CVR
    cvr?: number;
    cvrDiff?: number;

    // 每次点击成本 CPC
    cpc?: number;
    cpcDiff?: number;

    // ACOS 广告成本销售比
    acos?: number;
    acosDiff?: number;

    // ROAS 投入产出比
    roas?: number;
    roasDiff?: number;

    // 零订单广告组数量
    zeroOrderGroups?: number;

    // 新客获客成本 CPNC
    cnpc?: number;
    cpncDiff?: number;

    // 新客ACOS
    naacos?: number;
    ncAcosDiff?: number;

    // 总广告占比 TACoS
    tacos?: number;
    tacosDiff?: number;

    createdAt?: string; // ISO 时间格式
}