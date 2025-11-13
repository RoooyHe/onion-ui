import type { NotificationMessage, NotificationMessageSearchForm } from '@/types/ad/NotificationMessage'
import type { BaseResponse, PageResponse } from '@/types/global'

const BASE_URL = '/api/notification-messages'

/**
 * 创建通知消息
 */
export function createNotificationMessage(data: NotificationMessage): Promise<BaseResponse<NotificationMessage>> {
  return request({
    url: BASE_URL,
    method: 'POST',
    data
  })
}

/**
 * 根据ID获取通知消息
 */
export function getNotificationMessage(id: string): Promise<BaseResponse<NotificationMessage>> {
  return request({
    url: `${BASE_URL}/${id}`,
    method: 'GET'
  })
}

/**
 * 分页查询所有通知消息
 */
export function listNotificationMessages(params: any): Promise<BaseResponse<PageResponse<NotificationMessage>>> {
  return request({
    url: BASE_URL,
    method: 'GET',
    params
  })
}

/**
 * 根据店铺ID查询通知消息
 */
export function getMessagesByStoreId(storeId: string): Promise<BaseResponse<NotificationMessage[]>> {
  return request({
    url: `${BASE_URL}/store/${storeId}`,
    method: 'GET'
  })
}

/**
 * 根据店铺ID和状态查询通知消息
 */
export function getMessagesByStoreIdAndStatus(storeId: string, status: number): Promise<BaseResponse<NotificationMessage[]>> {
  return request({
    url: `${BASE_URL}/store/${storeId}/status/${status}`,
    method: 'GET'
  })
}

/**
 * 根据活动ID查询通知消息
 */
export function getMessagesByCampaignId(campaignId: string): Promise<BaseResponse<NotificationMessage[]>> {
  return request({
    url: `${BASE_URL}/campaign/${campaignId}`,
    method: 'GET'
  })
}

/**
 * 根据商品ID查询通知消息
 */
export function getMessagesByVendorItemId(vendorItemId: string): Promise<BaseResponse<NotificationMessage[]>> {
  return request({
    url: `${BASE_URL}/item/${vendorItemId}`,
    method: 'GET'
  })
}

/**
 * 根据消息类型查询通知消息
 */
export function getMessagesByMessageType(messageType: string): Promise<BaseResponse<NotificationMessage[]>> {
  return request({
    url: `${BASE_URL}/type/${messageType}`,
    method: 'GET'
  })
}

/**
 * 根据状态查询通知消息
 */
export function getMessagesByStatus(status: number): Promise<BaseResponse<NotificationMessage[]>> {
  return request({
    url: `${BASE_URL}/status/${status}`,
    method: 'GET'
  })
}

/**
 * 更新通知消息
 */
export function updateNotificationMessage(id: string, data: Partial<NotificationMessage>): Promise<BaseResponse<NotificationMessage>> {
  return request({
    url: `${BASE_URL}/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 更新消息状态
 */
export function updateMessageStatus(id: string, status: number, failureReason?: string): Promise<BaseResponse<any>> {
  const params: any = {}
  if (failureReason) {
    params.failureReason = failureReason
  }
  return request({
    url: `${BASE_URL}/${id}/status/${status}`,
    method: 'PATCH',
    params
  })
}

/**
 * 标记消息为已发送
 */
export function markMessageAsSent(id: string): Promise<BaseResponse<any>> {
  return request({
    url: `${BASE_URL}/${id}/mark-sent`,
    method: 'POST'
  })
}

/**
 * 标记消息为失败
 */
export function markMessageAsFailed(id: string, reason?: string): Promise<BaseResponse<any>> {
  const params: any = {}
  if (reason) {
    params.reason = reason
  }
  return request({
    url: `${BASE_URL}/${id}/mark-failed`,
    method: 'POST',
    params
  })
}

/**
 * 重试发送消息
 */
export function retryMessage(id: string): Promise<BaseResponse<any>> {
  return request({
    url: `${BASE_URL}/${id}/retry`,
    method: 'POST'
  })
}

/**
 * 删除通知消息
 */
export function deleteNotificationMessage(id: string): Promise<BaseResponse<any>> {
  return request({
    url: `${BASE_URL}/${id}`,
    method: 'DELETE'
  })
}

/**
 * 批量删除通知消息
 */
export function batchDeleteNotificationMessages(ids: string[]): Promise<BaseResponse<any>> {
  return request({
    url: `${BASE_URL}/batch`,
    method: 'DELETE',
    data: ids
  })
}

/**
 * 统计指定状态的消息数量
 */
export function countMessagesByStatus(status: number): Promise<BaseResponse<{ count: number }>> {
  return request({
    url: `${BASE_URL}/count/status/${status}`,
    method: 'GET'
  })
}

/**
 * 统计指定店铺的消息数量
 */
export function countMessagesByStoreId(storeId: string): Promise<BaseResponse<{ count: number }>> {
  return request({
    url: `${BASE_URL}/count/store/${storeId}`,
    method: 'GET'
  })
}
