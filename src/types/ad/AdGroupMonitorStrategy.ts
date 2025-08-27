// types/ad/AdGroupMonitorStrategy.ts

export interface AdGroupMonitorStrategy {
    id?: string;
    strategyName: string;
    adGroup: string;
    strategyType: string;
    enabled: boolean;
    priority: number;
    alertLevel: string;
    alertChannels: string; // 修改为单个字符串值
    description?: string;

    // 常规阈值
    ctrMinThreshold?: number;
    cvrMinThreshold?: number;
    cpcMaxThreshold?: number;
    acosMaxThreshold?: number;
    impressionsMinThreshold?: number;

    // 新客阈值
    cpncMaxThreshold?: number;
    ncAcosMaxThreshold?: number;

    createdAt?: string;
    updatedAt?: string;
}

