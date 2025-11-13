/**
 * 通知消息管理 Composable Hook
 * @description 提供通知消息的业务逻辑和状态管理
 */

import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { NotificationMessage, NotificationMessageSearchForm } from '@/types/ad/NotificationMessage'
import {
  listNotificationMessages,
  getNotificationMessage,
  createNotificationMessage,
  updateNotificationMessage,
  deleteNotificationMessage,
  batchDeleteNotificationMessages,
  retryMessage,
  markMessageAsSent,
  markMessageAsFailed,
  countMessagesByStatus,
  countMessagesByStoreId
} from '@/api/ad/notificationMessage'

/**
 * 使用通知消息管理
 */
export function useNotificationMessage() {
  // 搜索表单
  const searchForm = reactive<NotificationMessageSearchForm>({
    storeId: '',
    messageType: '',
    status: null,
    campaignId: '',
    vendorItemId: ''
  })

  // 分页信息
  const pagination = reactive({
    pageNum: 1,
    pageSize: 10,
    total: 0
  })

  // 表格数据
  const tableData = ref<NotificationMessage[]>([])
  const loading = ref(false)
  const selectedIds = ref<string[]>([])

  // 统计数据
  const stats = reactive({
    pending: 0,
    sent: 0,
    failed: 0
  })

  // 对话框状态
  const dialogVisible = ref(false)
  const viewDialogVisible = ref(false)
  const failureReasonDialogVisible = ref(false)

  // 创建表单
  const dialogForm = reactive({
    messageType: 'ALERT',
    messageContent: '',
    storeId: '',
    storeName: '',
    vendorItemId: '',
    campaignId: '',
    campaignName: '',
    status: 0
  })

  // 查看消息
  const viewMessage = ref<NotificationMessage | null>(null)

  // 失败原因表单
  const failureForm = reactive({
    messageId: '',
    reason: ''
  })

  /**
   * 获取消息类型标签
   */
  const getMessageTypeLabel = (type: string): string => {
    const typeMap: Record<string, string> = {
      PROMOTION: '推广',
      ALERT: '告警',
      NOTIFICATION: '通知',
      SYSTEM: '系统'
    }
    return typeMap[type] || type
  }

  /**
   * 获取状态标签
   */
  const getStatusLabel = (status: number): string => {
    const statusMap: Record<number, string> = {
      0: '待发送',
      1: '已发送',
      2: '失败'
    }
    return statusMap[status] || '未知'
  }

  /**
   * 获取状态类型
   */
  const getStatusType = (status: number): string => {
    const typeMap: Record<number, string> = {
      0: 'info',
      1: 'success',
      2: 'danger'
    }
    return typeMap[status] || 'info'
  }

  /**
   * 截断内容
   */
  const truncateContent = (content: string, length: number = 50): string => {
    return content.length > length ? content.substring(0, length) + '...' : content
  }

  /**
   * 格式化时间
   */
  const formatTime = (time: string | undefined): string => {
    if (!time) return '-'
    try {
      const date = new Date(time)
      return date.toLocaleString('zh-CN')
    } catch (e) {
      return '-'
    }
  }

  /**
   * 获取列表数据
   */
  const fetchList = async () => {
    loading.value = true
    try {
      const params = {
        page: pagination.pageNum - 1,
        size: pagination.pageSize,
        ...searchForm
      }

      const response = await listNotificationMessages(params)
      if (response.code === 200) {
        tableData.value = response.data?.content || []
        pagination.total = response.data?.totalElements || 0
      } else {
        ElMessage.error(response.msg || '获取数据失败')
      }
    } catch (error: any) {
      console.error('获取数据失败:', error)
      ElMessage.error('获取数据失败')
    } finally {
      loading.value = false
    }
  }

  /**
   * 加载统计数据
   */
  const loadStats = async () => {
    try {
      const [pendingRes, sentRes, failedRes] = await Promise.all([
        countMessagesByStatus(0),
        countMessagesByStatus(1),
        countMessagesByStatus(2)
      ])

      stats.pending = pendingRes.data || 0
      stats.sent = sentRes.data || 0
      stats.failed = failedRes.data || 0
    } catch (error: any) {
      console.error('加载统计数据失败:', error)
    }
  }

  /**
   * 处理搜索
   */
  const handleSearch = () => {
    pagination.pageNum = 1
    fetchList()
  }

  /**
   * 重置搜索
   */
  const resetSearch = () => {
    searchForm.storeId = ''
    searchForm.messageType = ''
    searchForm.status = null
    searchForm.campaignId = ''
    searchForm.vendorItemId = ''
    pagination.pageNum = 1
    fetchList()
  }

  /**
   * 打开创建对话框
   */
  const openDialog = () => {
    dialogForm.messageType = 'ALERT'
    dialogForm.messageContent = ''
    dialogForm.storeId = ''
    dialogForm.storeName = ''
    dialogForm.vendorItemId = ''
    dialogForm.campaignId = ''
    dialogForm.campaignName = ''
    dialogForm.status = 0
    dialogVisible.value = true
  }

  /**
   * 创建消息
   */
  const handleCreateMessage = async () => {
    try {
      const data: any = {
        id: generateUUID(),
        ...dialogForm,
        createdAt: new Date().toISOString()
      }

      await createNotificationMessage(data)
      ElMessage.success('创建成功')
      dialogVisible.value = false
      await fetchList()
      await loadStats()
    } catch (error: any) {
      console.error('创建失败:', error)
      ElMessage.error(error?.response?.data?.msg || '创建失败')
    }
  }

  /**
   * 查看消息详情
   */
  const handleViewMessage = async (row: NotificationMessage) => {
    try {
      const response = await getNotificationMessage(row.id)
      viewMessage.value = response.data
      viewDialogVisible.value = true
    } catch (error: any) {
      console.error('获取消息详情失败:', error)
      ElMessage.error('获取消息详情失败')
    }
  }

  /**
   * 处理重试
   */
  const handleRetry = async (id: string) => {
    try {
      await retryMessage(id)
      ElMessage.success('重试成功')
      await fetchList()
      await loadStats()
    } catch (error: any) {
      console.error('重试失败:', error)
      ElMessage.error(error?.response?.data?.msg || '重试失败')
    }
  }

  /**
   * 处理标记已发送
   */
  const handleMarkSent = async (id: string) => {
    try {
      await markMessageAsSent(id)
      ElMessage.success('标记成功')
      await fetchList()
      await loadStats()
    } catch (error: any) {
      console.error('标记失败:', error)
      ElMessage.error(error?.response?.data?.msg || '标记失败')
    }
  }

  /**
   * 显示标记失败对话框
   */
  const showFailureReasonDialog = (id: string) => {
    failureForm.messageId = id
    failureForm.reason = ''
    failureReasonDialogVisible.value = true
  }

  /**
   * 处理标记失败
   */
  const handleMarkFailed = async () => {
    try {
      await markMessageAsFailed(failureForm.messageId, failureForm.reason)
      ElMessage.success('标记成功')
      failureReasonDialogVisible.value = false
      await fetchList()
      await loadStats()
    } catch (error: any) {
      console.error('标记失败:', error)
      ElMessage.error(error?.response?.data?.msg || '标记失败')
    }
  }

  /**
   * 处理删除
   */
  const handleDelete = async (id: string) => {
    try {
      await ElMessageBox.confirm('确认删除这条消息吗？', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })

      await deleteNotificationMessage(id)
      ElMessage.success('删除成功')
      await fetchList()
      await loadStats()
    } catch (error: any) {
      if (error !== 'cancel') {
        console.error('删除失败:', error)
        ElMessage.error(error?.response?.data?.msg || '删除失败')
      }
    }
  }

  /**
   * 处理选择变化
   */
  const handleSelectionChange = (selection: NotificationMessage[]) => {
    selectedIds.value = selection.map(item => item.id)
  }

  /**
   * 处理批量删除
   */
  const handleBatchDelete = async () => {
    try {
      await ElMessageBox.confirm('确认删除选中的消息吗？', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })

      await batchDeleteNotificationMessages(selectedIds.value)
      ElMessage.success('删除成功')
      selectedIds.value = []
      await fetchList()
      await loadStats()
    } catch (error: any) {
      if (error !== 'cancel') {
        console.error('批量删除失败:', error)
        ElMessage.error(error?.response?.data?.msg || '批量删除失败')
      }
    }
  }

  /**
   * 处理批量重试
   */
  const handleBatchRetry = async () => {
    try {
      for (const id of selectedIds.value) {
        await retryMessage(id)
      }
      ElMessage.success('批量重试成功')
      selectedIds.value = []
      await fetchList()
      await loadStats()
    } catch (error: any) {
      console.error('批量重试失败:', error)
      ElMessage.error(error?.response?.data?.msg || '批量重试失败')
    }
  }

  /**
   * 生成 UUID
   */
  const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0,
        v = c === 'x' ? r : (r & 0x3) | 0x8
      return v.toString(16)
    })
  }

  /**
   * 统计指定店铺的消息
   */
  const loadStoreStats = async (storeId: string) => {
    try {
      const response = await countMessagesByStoreId(storeId)
      return response.data || 0
    } catch (error: any) {
      console.error('加载店铺统计失败:', error)
      return 0
    }
  }

  /**
   * 重置所有数据
   */
  const reset = () => {
    resetSearch()
    selectedIds.value = []
    viewMessage.value = null
    failureForm.messageId = ''
    failureForm.reason = ''
  }

  return {
    // 状态
    searchForm,
    pagination,
    tableData,
    loading,
    selectedIds,
    stats,
    dialogVisible,
    viewDialogVisible,
    failureReasonDialogVisible,
    dialogForm,
    viewMessage,
    failureForm,

    // 工具方法
    getMessageTypeLabel,
    getStatusLabel,
    getStatusType,
    truncateContent,
    formatTime,

    // 业务方法
    fetchList,
    loadStats,
    handleSearch,
    resetSearch,
    openDialog,
    handleCreateMessage,
    handleViewMessage,
    handleRetry,
    handleMarkSent,
    showFailureReasonDialog,
    handleMarkFailed,
    handleDelete,
    handleSelectionChange,
    handleBatchDelete,
    handleBatchRetry,
    loadStoreStats,
    reset,
    generateUUID
  }
}
