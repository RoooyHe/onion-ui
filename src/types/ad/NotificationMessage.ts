export interface NotificationMessage {
  id: string;
  messageType: string;
  messageContent: string;
  vendorItemId?: string;
  storeId: string;
  storeName: string;
  campaignId?: string;
  campaignName?: string;
  taskStatus?: number;
  sendTime?: string;
  status: number;
  retryCount?: number;
  maxRetries?: number;
  failureReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationMessageResponse {
  code: number;
  message: string;
  data: NotificationMessage;
}

export interface NotificationMessageListResponse {
  code: number;
  message: string;
  data: NotificationMessage[];
  count?: number;
  total?: number;
}

export interface NotificationMessagePageResponse {
  code: number;
  message: string;
  data: {
    content: NotificationMessage[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
  };
}

export interface NotificationMessageCountResponse {
  code: number;
  message: string;
  count: number;
}

// 搜索表单接口
export interface NotificationMessageSearchForm {
  storeId?: string;
  storeName?: string;
  campaignId?: string;
  vendorItemId?: string;
  messageType?: string;
  status?: number | null;
  pageNum?: number;
  pageSize?: number;
}

// 状态常量
export const MESSAGE_STATUS = {
  PENDING: 0,
  SENT: 1,
  FAILED: 2
};

export const MESSAGE_STATUS_TEXT = {
  0: '待发送',
  1: '已发送',
  2: '发送失败'
};

export const MESSAGE_STATUS_TYPE = {
  0: 'info',
  1: 'success',
  2: 'danger'
};

// 消息类型常量
export const MESSAGE_TYPES = [
  { label: '推广', value: 'PROMOTION' },
  { label: '告警', value: 'ALERT' },
  { label: '通知', value: 'NOTIFICATION' },
  { label: '其他', value: 'OTHER' }
];
