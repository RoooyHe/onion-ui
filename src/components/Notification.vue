<template>
  <div class="notification-wrapper">
    <el-popover
        placement="bottom"
        :width="320"
        trigger="click"
        popper-class="notification-popper"
    >
      <template #reference>
        <button class="notification-btn" :class="{ 'has-unread': unreadCount > 0 }">
          <el-icon>
            <Bell/>
          </el-icon>
          <span v-if="unreadCount > 0" class="notification-badge">{{ unreadCount }}</span>
        </button>
      </template>

      <div class="notification-panel">
        <div class="notification-header">
          <h4>通知</h4>
          <el-link
              v-if="unreadCount > 0"
              type="primary"
              :underline="false"
              @click="markAllAsRead"
          >
            全部已读
          </el-link>
        </div>

        <div class="notification-list">
          <div v-if="notifications.length === 0" class="empty-state">
            <el-empty description="暂无通知"/>
          </div>
          <transition-group v-else name="list" tag="div">
            <div
                v-for="notif in notifications"
                :key="notif.id"
                class="notification-item"
                :class="{ unread: !notif.read }"
            >
              <div class="notif-icon">
                <el-icon :class="`icon-${notif.type}`">
                  <component :is="getIconByType(notif.type)"/>
                </el-icon>
              </div>
              <div class="notif-content">
                <p class="notif-title">{{ notif.title }}</p>
                <p class="notif-desc">{{ notif.description }}</p>
                <p class="notif-time">{{ formatTime(notif.timestamp) }}</p>
              </div>
              <div class="notif-actions">
                <el-icon
                    v-if="!notif.read"
                    class="mark-read-btn"
                    @click="markAsRead(notif.id)"
                    title="标记为已读"
                >
                  <CircleCheck/>
                </el-icon>
                <el-icon class="delete-btn" @click="deleteNotification(notif.id)" title="删除">
                  <Close/>
                </el-icon>
              </div>
            </div>
          </transition-group>
        </div>

        <div class="notification-footer">
          <el-button text type="primary" @click="goToNotifications">查看所有通知</el-button>
        </div>
      </div>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import {computed, ref} from "vue";
import {useRouter} from "vue-router";
import {ElMessage} from "element-plus";
import {Bell, CircleCheck, Close, InfoFilled, SuccessFilled, Warning,} from "@element-plus/icons-vue";

interface Notification {
  id: string;
  title: string;
  description: string;
  type: "info" | "success" | "warning" | "error";
  timestamp: number;
  read: boolean;
}

const router = useRouter();

const notifications = ref<Notification[]>([
  {
    id: "1",
    title: "系统更新",
    description: "系统已完成最新版本更新",
    type: "success",
    timestamp: Date.now() - 5 * 60 * 1000,
    read: false,
  },
  {
    id: "2",
    title: "库存预警",
    description: "商品 SKU-001 库存不足",
    type: "warning",
    timestamp: Date.now() - 30 * 60 * 1000,
    read: false,
  },
  {
    id: "3",
    title: "新订单提醒",
    description: "您有一个新订单，请及时处理",
    type: "info",
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
    read: true,
  },
]);

const unreadCount = computed(() => {
  return notifications.value.filter((n) => !n.read).length;
});

const getIconByType = (type: string) => {
  const iconMap: Record<string, any> = {
    success: SuccessFilled,
    warning: Warning,
    error: Close,
    info: InfoFilled,
  };
  return iconMap[type] || InfoFilled;
};

const formatTime = (timestamp: number) => {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 30) return `${days}天前`;

  return new Date(timestamp).toLocaleDateString();
};

const markAsRead = (id: string) => {
  const notif = notifications.value.find((n) => n.id === id);
  if (notif) {
    notif.read = true;
  }
};

const markAllAsRead = () => {
  notifications.value.forEach((n) => {
    n.read = true;
  });
  ElMessage.success("已标记全部为已读");
};

const deleteNotification = (id: string) => {
  const index = notifications.value.findIndex((n) => n.id === id);
  if (index > -1) {
    notifications.value.splice(index, 1);
  }
};

const goToNotifications = () => {
  router.push("/notifications");
};
</script>

<style scoped lang="scss">
.notification-wrapper {
  .notification-btn {
    width: 40px;
    height: 40px;
    border: none;
    background: transparent;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #606266;
    transition: all 0.2s;
    position: relative;

    &:hover {
      background: #f5f7fa;
      color: #303133;
    }

    &:active {
      transform: scale(0.95);
    }

    &.has-unread {
      color: #f56c6c;

      .notification-badge {
        animation: pulse 2s infinite;
      }
    }

    :deep(.el-icon) {
      font-size: 18px;
    }

    .notification-badge {
      position: absolute;
      top: 2px;
      right: 2px;
      min-width: 18px;
      height: 18px;
      background: #f56c6c;
      color: white;
      border-radius: 9px;
      font-size: 11px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 4px;
    }
  }
}

.notification-panel {
  display: flex;
  flex-direction: column;
  max-height: 500px;

  .notification-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    border-bottom: 1px solid #e8eaed;
    margin-bottom: 12px;

    h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #303133;
    }
  }

  .notification-list {
    flex: 1;
    overflow-y: auto;
    margin-bottom: 12px;

    &::-webkit-scrollbar {
      width: 6px;

      &-track {
        background: transparent;
      }

      &-thumb {
        background: #d3d4d6;
        border-radius: 3px;

        &:hover {
          background: #bdbfc1;
        }
      }
    }

    .empty-state {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 200px;
    }

    .notification-item {
      display: flex;
      gap: 12px;
      padding: 12px;
      margin-bottom: 8px;
      border-radius: 6px;
      background: #f5f7fa;
      transition: all 0.2s;
      cursor: pointer;

      &:hover {
        background: #e6f7ff;
      }

      &.unread {
        background: #e6f7ff;
        border-left: 3px solid #409eff;
      }

      .notif-icon {
        flex-shrink: 0;
        width: 36px;
        height: 36px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;

        .icon-success {
          background: rgba(103, 194, 58, 0.1);
          color: #67c23a;
        }

        .icon-warning {
          background: rgba(230, 162, 60, 0.1);
          color: #e6a23c;
        }

        .icon-error {
          background: rgba(245, 108, 108, 0.1);
          color: #f56c6c;
        }

        .icon-info {
          background: rgba(64, 158, 255, 0.1);
          color: #409eff;
        }
      }

      .notif-content {
        flex: 1;
        min-width: 0;

        .notif-title {
          margin: 0 0 4px 0;
          font-size: 13px;
          font-weight: 500;
          color: #303133;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .notif-desc {
          margin: 0 0 4px 0;
          font-size: 12px;
          color: #606266;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .notif-time {
          margin: 0;
          font-size: 11px;
          color: #909399;
        }
      }

      .notif-actions {
        flex-shrink: 0;
        display: flex;
        gap: 8px;
        align-items: center;

        .el-icon {
          cursor: pointer;
          color: #909399;
          transition: color 0.2s;
          font-size: 16px;

          &:hover {
            color: #303133;
          }

          &.mark-read-btn:hover {
            color: #67c23a;
          }

          &.delete-btn:hover {
            color: #f56c6c;
          }
        }
      }
    }
  }

  .notification-footer {
    border-top: 1px solid #e8eaed;
    padding-top: 12px;
    text-align: center;

    :deep(.el-button) {
      padding: 0;
    }
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(10px);
}
</style>