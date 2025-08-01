// src/types/customer/answer.ts
/**
 * 客服问答相关类型定义
 */

// ==================== 基础类型 ====================
export interface ReplyItem {
    /** 回复序号 */
    index?: number
    /** 客服唯一标识 */
    customerServiceUniqueKey?: string
    /** 评论ID */
    inquiryCommentId?: string
    /** 询价ID */
    inquiryId?: string
    /** 评论时间 */
    inquiryCommentAt?: string
    /** 回复内容 */
    content?: string
    /** 数据来源 */
    dataSource?: string
    /** 录入时间 */
    entryTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 其他扩展属性 */
    [key: string]: any
}

export interface QAItem {
    /** 客服服务ID */
    maijinCustomerServiceId?: number
    /** 客服唯一标识 */
    customerServiceUniqueKey?: string
    /** 询价ID */
    inquiryId?: string
    /** 产品ID */
    productId?: string
    /** 卖家产品ID */
    sellerProductId?: string
    /** 卖家商品ID */
    sellerItemId?: string
    /** 供应商商品ID */
    vendorItemId?: string
    /** 询价内容 */
    content?: string
    /** 询价时间 */
    inquiryAt?: string
    /** 订单ID集合 */
    orderIds?: string
    /** 买家邮箱 */
    buyerEmail?: string
    /** 店铺名称 */
    shopName?: string
    /** 数据来源 */
    dataSource?: string
    /** 录入时间 */
    entryTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 回复列表 */
    proCustomerService2CommentDtoList?: ReplyItem[]
    /** 其他扩展属性 */
    [key: string]: any
}

// ==================== 查询参数 ====================
export interface QueryParams {
    /** 页码 */
    pageNum: number
    /** 每页大小 */
    pageSize: number
    /** 客服唯一标识 */
    customerServiceUniqueKey?: string
    /** 询价ID */
    inquiryId?: string
    /** 产品ID */
    productId?: string
    /** 卖家产品ID */
    sellerProductId?: string
    /** 卖家商品ID */
    sellerItemId?: string
    /** 供应商商品ID */
    vendorItemId?: string
    /** 内容 */
    content?: string
    /** 询价时间 */
    inquiryAt?: string
    /** 订单ID */
    orderIds?: string
    /** 买家邮箱 */
    buyerEmail?: string
    /** 店铺名称 */
    shopName?: string
    /** 数据来源 */
    dataSource?: string
    /** 录入时间 */
    entryTime?: string
    /** 开始时间 */
    startTime?: string
    /** 结束时间 */
    endTime?: string
    /** 排序字段 */
    orderBy?: string
    /** 排序方式 */
    orderType?: 'asc' | 'desc'
}

// ==================== 查询表单 ====================
export interface QueryForm extends Partial<QueryParams> {
    /** 时间范围 */
    dateRange?: [string, string]
}

// ==================== API响应 ====================
export interface ApiResponse<T = any> {
    /** 状态码 */
    code: number
    /** 消息 */
    msg: string
    /** 总数 */
    total?: number
    /** 列表数据 */
    rows?: T[]
    /** 单条数据 */
    data?: T
    /** 时间戳 */
    timestamp?: number
}

// ==================== 分页结果 ====================
export interface PageResult<T = QAItem> {
    /** 当前页数据 */
    records: T[]
    /** 总数 */
    total: number
    /** 每页大小 */
    size: number
    /** 当前页码 */
    current: number
    /** 总页数 */
    pages: number
}

// ==================== 操作参数 ====================
export interface AnswerParams {
    /** 询价ID */
    inquiryId: string
    /** 回复内容 */
    content: string
    /** 客服唯一标识 */
    customerServiceUniqueKey?: string
}

export interface BatchAnswerParams {
    /** 询价ID列表 */
    inquiryIds: string[]
    /** 回复内容 */
    content: string
    /** 客服唯一标识 */
    customerServiceUniqueKey?: string
}

// ==================== 导出类型 ====================
export interface ExportParams extends Partial<QueryParams> {
    /** 导出字段 */
    exportFields?: string[]
    /** 文件名 */
    fileName?: string
}

// ==================== 统计数据 ====================
export interface StatisticsData {
    /** 总询价数 */
    totalInquiries: number
    /** 已回复数 */
    repliedCount: number
    /** 未回复数 */
    unrepliedCount: number
    /** 回复率 */
    replyRate: number
    /** 按店铺统计 */
    byShop?: Record<string, number>
    /** 按时间统计 */
    byTime?: Record<string, number>
}

// ==================== 状态枚举 ====================
export enum DataSourceEnum {
    /** 自营 */
    SELF = 'SELF',
    /** 第三方 */
    THIRD_PARTY = 'THIRD_PARTY',
    /** 导入 */
    IMPORT = 'IMPORT'
}

export enum InquiryStatusEnum {
    /** 未回复 */
    UNREPLIED = 'UNREPLIED',
    /** 已回复 */
    REPLIED = 'REPLIED',
    /** 已处理 */
    PROCESSED = 'PROCESSED'
}

// ==================== 工具类型 ====================
/**
 * 将接口属性设为必填
 */
export type RequiredQAItem = {
    [K in keyof QAItem]-?: QAItem[K]
}

/**
 * 提取基础查询参数
 */
export type BaseQueryParams = Pick<QueryParams, 'pageNum' | 'pageSize'>

/**
 * 可选的QAItem属性
 */
export type PartialQAItem = Partial<QAItem>

// ==================== 默认值 ====================
export const DEFAULT_QUERY_PARAMS: QueryParams = {
    pageNum: 1,
    pageSize: 10
}

export const DEFAULT_PAGE_RESULT: PageResult = {
    records: [],
    total: 0,
    size: 10,
    current: 1,
    pages: 0
}
