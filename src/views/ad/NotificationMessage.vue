<template>
  <div class="notification-message">
    <el-card class="card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <Message />
            </el-icon>
            <span class="card-title">通知消息管理</span>
          </div>
          <div class="header-right">
            <el-button type="success" @click="openDialog()" :icon="Plus">
              创建消息
            </el-button>
          </div>
        </div>
      </template>

      <!-- 统计卡片 -->
      <div class="stats-container">
        <el-statistic title="待发送" :value="stats.pending" />
        <el-statistic title="已发送" :value="stats.sent" :value-style="{ color: '#67C26A' }" />
        <el-statistic title="发送失败" :value="stats.failed" :value-style="{ color: '#F56C6C' }" />
      </div>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" inline label-width="auto" class="search-form">
        <el-form-item label="店铺ID">
          <el-input
            v-model="searchForm.storeId"
            placeholder="请输入店铺ID"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="消息类型">
          <el-select
            v-model="searchForm.messageType"
            placeholder="请选择消息类型"
            clearable
            style="width: 180px"
          >
            <el-option label="推广" value="PROMOTION" />
            <el-option label="告警" value="ALERT" />
            <el-option label="通知" value="NOTIFICATION" />
            <el-option label="系统" value="SYSTEM" />
          </el-select>
        </el-form-item>
        <el-form-item label="消息状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 180px"
          >
            <el-option label="待发送" :value="0" />
            <el-option label="已发送" :value="1" />
            <el-option label="发送失败" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="活动ID">
          <el-input
            v-model="searchForm.campaignId"
            placeholder="请输入活动ID"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="商品ID">
          <el-input
            v-model="searchForm.vendorItemId"
            placeholder="请输入商品ID"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch()" :icon="Search">
            查询
          </el-button>
          <el-button @click="resetSearch()" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 操作栏 -->
      <div class="operation-bar">
        <el-button type="danger" @click="handleBatchDelete()" :disabled="selectedIds.length === 0">
          批量删除 ({{ selectedIds.length }})
        </el-button>
        <el-button type="warning" @click="handleBatchRetry()" :disabled="selectedIds.length === 0">
          批量重试 ({{ selectedIds.length }})
        </el-button>
      </div>

      <!-- 数据表格 -->
      <el-table
        :data="tableData"
        stripe
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="消息ID" width="200">
          <template #default="{ row }">
            <el-tooltip :content="row.id" placement="top">
              <span class="id-cell">{{ row.id.substring(0, 8) }}...</span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column prop="messageType" label="消息类型" width="100">
          <template #default="{ row }">
            <el-tag>{{ getMessageTypeLabel(row.messageType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="storeId" label="店铺ID" width="120" />
        <el-table-column prop="storeName" label="店铺名称" width="150" />
        <el-table-column prop="messageContent" label="消息内容" min-width="200">
          <template #default="{ row }">
            <el-tooltip :content="row.messageContent" placement="top">
              <span class="content-cell">{{ truncateContent(row.messageContent) }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="retryCount" label="重试次数" width="100">
          <template #default="{ row }">
            <span>{{ row.retryCount || 0 }}/{{ row.maxRetries || 3 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="viewMessage(row)">
              查看
            </el-button>
            <el-button
              v-if="row.status === 0"
              size="small"
              type="warning"
              @click="handleRetry(row.id)"
            >
              重试
            </el-button>
            <el-button
              v-if="row.status === 0"
              size="small"
              type="success"
              @click="handleMarkSent(row.id)"
            >
              标记已发送
            </el-button>
            <el-button
              v-if="row.status !== 1"
              size="small"
              type="danger"
              @click="handleDelete(row.id)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.pageNum"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="sizes, prev, pager, next, total, jumper"
        @size-change="fetchList()"
        @current-change="fetchList()"
        class="pagination"
      />

      <!-- 创建/编辑对话框 -->
      <el-dialog v-model="dialogVisible" title="创建通知消息" width="50%">
        <el-form
          :model="dialogForm"
          :rules="dialogRules"
          ref="dialogFormRef"
          label-width="120px"
        >
          <el-form-item label="消息类型" prop="messageType">
            <el-select v-model="dialogForm.messageType" placeholder="请选择消息类型">
              <el-option label="推广" value="PROMOTION" />
              <el-option label="告警" value="ALERT" />
              <el-option label="通知" value="NOTIFICATION" />
              <el-option label="系统" value="SYSTEM" />
            </el-select>
          </el-form-item>
          <el-form-item label="消息内容" prop="messageContent">
            <el-input
              v-model="dialogForm.messageContent"
              type="textarea"
              rows="4"
              placeholder="请输入消息内容"
            />
          </el-form-item>
          <el-form-item label="店铺ID" prop="storeId">
            <el-input v-model="dialogForm.storeId" placeholder="请输入店铺ID" />
          </el-form-item>
          <el-form-item label="店铺名称" prop="storeName">
            <el-input v-model="dialogForm.storeName" placeholder="请输入店铺名称" />
          </el-form-item>
          <el-form-item label="商品ID">
            <el-input v-model="dialogForm.vendorItemId" placeholder="请输入商品ID（可选）" />
          </el-form-item>
          <el-form-item label="活动ID">
            <el-input v-model="dialogForm.campaignId" placeholder="请输入活动ID（可选）" />
          </el-form-item>
          <el-form-item label="活动名称">
            <el-input v-model="dialogForm.campaignName" placeholder="请输入活动名称（可选）" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleCreateMessage()">确定</el-button>
        </template>
      </el-dialog>

      <!-- 查看对话框 -->
      <el-dialog v-model="viewDialogVisible" title="消息详情" width="60%">
        <div v-if="viewMessage" class="view-dialog">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="消息ID">
              <el-text copyable>{{ viewMessage.id }}</el-text>
            </el-descriptions-item>
            <el-descriptions-item label="消息类型">
              <el-tag>{{ getMessageTypeLabel(viewMessage.messageType) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="店铺ID">{{ viewMessage.storeId }}</el-descriptions-item>
            <el-descriptions-item label="店铺名称">{{ viewMessage.storeName }}</el-descriptions-item>
            <el-descriptions-item label="活动ID">{{ viewMessage.campaignId || '-' }}</el-descriptions-item>
            <el-descriptions-item label="活动名称">
              {{ viewMessage.campaignName || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="商品ID">{{ viewMessage.vendorItemId || '-' }}</el-descriptions-item>
            <el-descriptions-item label="消息状态">
              <el-tag :type="getStatusType(viewMessage.status)">
                {{ getStatusLabel(viewMessage.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="重试次数">
              {{ viewMessage.retryCount || 0 }}/{{ viewMessage.maxRetries || 3 }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ formatTime(viewMessage.createdAt) }}
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              {{ viewMessage.updatedAt ? formatTime(viewMessage.updatedAt) : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="发送时间">
              {{ viewMessage.sendTime ? formatTime(viewMessage.sendTime) : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="消息内容" :span="2">
              <div class="message-content">{{ viewMessage.messageContent }}</div>
            </el-descriptions-item>
            <el-descriptions-item label="失败原因" :span="2" v-if="viewMessage.failureReason">
              <el-alert
                :title="viewMessage.failureReason"
                type="error"
                :closable="false"
              />
            </el-descriptions-item>
          </el-descriptions>

          <!-- 操作按钮 -->
          <div class="view-dialog-actions">
            <el-button
              v-if="viewMessage.status === 0"
              type="warning"
              @click="handleRetry(viewMessage.id)"
            >
              重试发送
            </el-button>
            <el-button
              v-if="viewMessage.status === 0"
              type="success"
              @click="handleMarkSent(viewMessage.id)"
            >
              标记已发送
            </el-button>
            <el-button
              v-if="viewMessage.status === 2"
              type="danger"
              @click="showFailureReasonDialog(viewMessage.id)"
            >
              标记失败
            </el-button>
            <el-button
              v-if="viewMessage.status !== 1"
              type="danger"
              @click="handleDelete(viewMessage.id)"
            >
              删除消息
            </el-button>
          </div>
        </div>
      </el-dialog>

      <!-- 标记失败对话框 -->
      <el-dialog v-model="failureReasonDialogVisible" title="标记消息失败" width="50%">
        <el-form :model="failureForm" label-width="120px">
          <el-form-item label="失败原因">
            <el-input
              v-model="failureForm.reason"
              type="textarea"
              rows="4"
              placeholder="请输入失败原因"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="failureReasonDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleMarkFailed()">确定</el-button>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Message, Plus, Search, Refresh } from '@element-plus/icons-vue'
import type { NotificationMessage, NotificationMessageSearchForm } from '@/types/ad/NotificationMessage'
import {
  listNotificationMessages,
  getNotificationMessage,
  createNotificationMessage,
  deleteNotificationMessage,
  batchDeleteNotificationMessages,
  retryMessage,
  markMessageAsSent,
  markMessageAsFailed,
  countMessagesByStatus
} from '@/api/ad/notificationMessage'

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

// 表单规则
const dialogRules = {
  messageType: [{ required: true, message: '请选择消息类型', trigger: 'change' }],
  messageContent: [{ required: true, message: '请输入消息内容', trigger: 'blur' }],
  storeId: [{ required: true, message: '请输入店铺ID', trigger: 'blur' }],
  storeName: [{ required: true, message: '请输入店铺名称', trigger: 'blur' }]
}

const dialogFormRef = ref()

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
const formatTime = (time: string): string => {
  if (!time) return '-'
  const date = new Date(time)
  return date.toLocaleString('zh-CN')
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
    await dialogFormRef.value.validate()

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
    if (error && typeof error === 'object' && !error.response) {
      return
    }
    console.error('创建失败:', error)
    ElMessage.error(error?.response?.data?.msg || '创建失败')
  }
}

/**
 * 查看消息详情
 */
const viewMessageHandler = async (row: NotificationMessage) => {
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

// 初始化
onMounted(() => {
  fetchList()
  loadStats()
})
</script>

<style scoped>
.notification-message {
  padding: 0;
}

.card {
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 20px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 4px;
}

.search-form {
  margin-bottom: 20px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 4px;
}

.search-form :deep(.el-form-item) {
  margin-bottom: 0;
}

.operation-bar {
  margin-bottom: 16px;
  display: flex;
  gap: 8px;
}

.id-cell {
  font-family: monospace;
  font-size: 12px;
}

.content-cell {
  color: #606266;
  white-space: nowrap;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.view-dialog {
  padding: 16px 0;
}

.message-content {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.6;
}

.view-dialog-actions {
  margin-top: 24px;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>