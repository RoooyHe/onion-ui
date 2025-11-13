<template>
  <el-drawer v-model="isVisible" title="通知消息详情" size="50%">
    <div v-if="message" class="drawer-content">
      <!-- 基本信息 -->
      <el-card class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">基本信息</span>
            <el-tag :type="getStatusType(message.status)">
              {{ getStatusLabel(message.status) }}
            </el-tag>
          </div>
        </template>

        <el-descriptions :column="1" border>
          <el-descriptions-item label="消息ID">
            <el-text copyable>{{ message.id }}</el-text>
          </el-descriptions-item>
          <el-descriptions-item label="消息类型">
            <el-tag>{{ getMessageTypeLabel(message.messageType) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="店铺ID">{{ message.storeId }}</el-descriptions-item>
          <el-descriptions-item label="店铺名称">{{ message.storeName }}</el-descriptions-item>
          <el-descriptions-item label="活动ID">{{ message.campaignId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="活动名称">{{ message.campaignName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="商品ID">{{ message.vendorItemId || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 消息内容 -->
      <el-card class="info-card">
        <template #header>
          <span class="card-title">消息内容</span>
        </template>

        <div class="message-content">{{ message.messageContent }}</div>
      </el-card>

      <!-- 重试信息 -->
      <el-card class="info-card">
        <template #header>
          <span class="card-title">重试信息</span>
        </template>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="重试次数">
            {{ message.retryCount || 0 }}/{{ message.maxRetries || 3 }}
          </el-descriptions-item>
          <el-descriptions-item label="发送时间">
            {{ formatTime(message.sendTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatTime(message.createdAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ formatTime(message.updatedAt) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 失败信息 -->
      <el-card v-if="message.failureReason" class="info-card">
        <template #header>
          <span class="card-title">失败原因</span>
        </template>

        <el-alert :title="message.failureReason" type="error" :closable="false" />
      </el-card>

      <!-- 操作按钮 -->
      <div class="drawer-actions">
        <el-button
          v-if="message.status === 0"
          type="warning"
          @click="emit('retry', message.id)"
        >
          重试发送
        </el-button>
        <el-button
          v-if="message.status === 0"
          type="success"
          @click="emit('markSent', message.id)"
        >
          标记已发送
        </el-button>
        <el-button type="danger" @click="emit('delete', message.id)">
          删除消息
        </el-button>
        <el-button @click="isVisible = false">关闭</el-button>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { NotificationMessage } from '@/types/ad/NotificationMessage'

interface Props {
  message?: NotificationMessage | null
  visible: boolean
}

interface Emits {
  'update:visible': [boolean]
  'retry': [string]
  'markSent': [string]
  'delete': [string]
}

const props = withDefaults(defineProps<Props>(), {
  message: null,
  visible: false
})

const emit = defineEmits<Emits>()

const isVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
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
 * 格式化时间
 */
const formatTime = (time?: string): string => {
  if (!time) return '-'
  try {
    const date = new Date(time)
    return date.toLocaleString('zh-CN')
  } catch (e) {
    return '-'
  }
}
</script>

<style scoped lang="scss">
.drawer-content {
  .info-card {
    margin-bottom: 16px;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .card-title {
      font-weight: 600;
      font-size: 14px;
    }
  }

  .message-content {
    padding: 12px;
    background: #f5f7fa;
    border-radius: 4px;
    white-space: pre-wrap;
    word-break: break-word;
    line-height: 1.6;
    font-size: 14px;
    color: #606266;
  }

  .drawer-actions {
    margin-top: 24px;
    display: flex;
    gap: 8px;
    justify-content: flex-end;
  }
}
</style>
