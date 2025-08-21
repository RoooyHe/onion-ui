// types/ad/AdGroupMonitorStrategy.ts

export interface AdGroupMonitorStrategy {
    id?: string;
    adGroup: string;
    strategyName: string;
    strategyType: 'DEFAULT' | 'CUSTOM' | 'TEMPLATE';
    ctrMinThreshold?: number;
    ctrMaxThreshold?: number;
    cvrMinThreshold?: number;
    cvrMaxThreshold?: number;
    cpcMaxThreshold?: number;
    acosMaxThreshold?: number;
    impressionsMinThreshold?: number;
    clicksMinThreshold?: number;
    enabled: boolean;
    alertLevel?: 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
    alertChannels?: string;
    priority?: number;
    description?: string;
    createdAt?: string; // ISO 格式时间
    updatedAt?: string;
}
