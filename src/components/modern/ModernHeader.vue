<template>
  <header class="modern-header">
    <div class="header-left">
      <button
          class="sidebar-toggle"
          @click="toggleSidebar"
          :title="isCollapsed ? '展开侧边栏' : '收起侧边栏'"
      >
        <el-icon>
          <component :is="isCollapsed ? 'Expand' : 'Fold'"/>
        </el-icon>
      </button>
      <BreadCrumb/>
    </div>

    <div class="header-right">
      <div class="header-actions">
        <div class="action-item search-box">
          <el-input
              v-model="searchQuery"
              placeholder="搜索菜单..."
              prefix-icon="Search"
              clearable
              @input="handleSearch"
          />
        </div>

        <div class="action-item">
          <el-tooltip content="刷新页面" placement="bottom">
            <button class="action-btn" @click="refreshPage">
              <el-icon>
                <Refresh/>
              </el-icon>
            </button>
          </el-tooltip>
        </div>

        <div class="action-item">
          <el-popover placement="bottom" :width="300" trigger="click">
            <template #reference>
              <button class="action-btn notification-btn">
                <el-icon>
                  <Bell/>
                </el-icon>
                <span v-if="unreadCount > 0" class="badge">{{
                    unreadCount
                  }}</span>
              </button>
            </template>
            <div class="notifications-panel">
              <div class="notifications-header">
                <h4>通知</h4>
                <el-link
                    v-if="unreadCount > 0"
                    type="primary"
                    @click="markAllAsRead"
                >标记全部已读
                </el-link
                >
              </div>
              <div class="notifications-list">
                <div v-if="notifications.length === 0" class="empty-state">
                  <p>暂无通知</p>
                </div>
                <div
                    v-for="notif in notifications"
                    :key="notif.id"
                    class="notification-item"
                >
                  <div class="notif-content">
                    <p class="notif-title">{{ notif.title }}</p>
                    <p class="notif-time">{{ notif.time }}</p>
                  </div>
                </div>
              </div>
            </div>
          </el-popover>
        </div>

        <div class="action-item">
          <el-dropdown trigger="click">
            <button class="action-btn">
              <el-icon>
                <Setting/>
              </el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleThemeChange('light')">
                  <el-icon>
                    <Sunny/>
                  </el-icon>
                  <span>浅色主题</span>
                </el-dropdown-item>
                <el-dropdown-item @click="handleThemeChange('dark')">
                  <el-icon>
                    <Moon/>
                  </el-icon>
                  <span>深色主题</span>
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleSettings">
                  <el-icon>
                    <Setting/>
                  </el-icon>
                  <span>系统设置</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

        <div class="action-item">
          <el-tooltip content="全屏" placement="bottom">
            <button class="action-btn" @click="toggleFullScreen">
              <el-icon>
                <FullScreen/>
              </el-icon>
            </button>
          </el-tooltip>
        </div>

        <el-divider
            direction="vertical"
            style="margin: 0 8px; height: 24px; background: #e8eaed"
        />

        <div class="action-item user-profile">
          <el-dropdown trigger="click">
            <div class="user-info">
              <el-avatar :src="userAvatar" :size="36"/>
              <div class="user-details">
                <p class="user-name">{{ username }}</p>
                <p class="user-role">{{ userRole }}</p>
              </div>
              <el-icon class="dropdown-icon">
                <CaretBottom/>
              </el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goToProfile">
                  <el-icon>
                    <User/>
                  </el-icon>
                  <span>个人中心</span>
                </el-dropdown-item>
                <el-dropdown-item @click="goToSettings">
                  <el-icon>
                    <Setting/>
                  </el-icon>
                  <span>账户设置</span>
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon>
                    <SwitchButton/>
                  </el-icon>
                  <span>退出登录</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import {computed, ref} from "vue";
import {useRouter} from "vue-router";
import {useUserStore} from "@/store/user";
import {useSidebar} from "@/components/useSidebar";
import {ElMessage, ElMessageBox} from "element-plus";
import {
  Bell,
  CaretBottom,
  FullScreen,
  Moon,
  Refresh,
  Setting,
  Sunny,
  SwitchButton,
  User,
} from "@element-plus/icons-vue";
import BreadCrumb from "@/components/BreadCrumb.vue";

const router = useRouter();
const userStore = useUserStore();
const {isCollapse: isCollapsed, toggleSidebar} = useSidebar();

const searchQuery = ref("");
const unreadCount = ref(2);
const notifications = ref([
  {id: 1, title: "系统更新通知", time: "5分钟前"},
  {id: 2, title: "新订单提醒", time: "1小时前"},
]);

const username = computed(() => userStore.userInfo?.username || "管理员");
const userRole = computed(() => userStore.userInfo?.role || "超级管理员");
const userAvatar = computed(() => userStore.userInfo?.avatar || "");

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    console.log("Search:", searchQuery.value);
  }
};

const refreshPage = () => {
  window.location.reload();
};

const markAllAsRead = () => {
  unreadCount.value = 0;
  notifications.value = [];
  ElMessage.success("已标记全部为已读");
};

const handleThemeChange = (theme: string) => {
  console.log("Theme changed to:", theme);
  ElMessage.info(`主题已切换为${theme === "light" ? "浅色" : "深色"}`);
};

const handleSettings = () => {
  router.push("/system/settings");
};

const toggleFullScreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
};

const goToProfile = () => {
  router.push("/system/profile");
};

const goToSettings = () => {
  router.push("/system/settings");
};

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm("确定要退出登录吗？", "退出登录", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });

    await userStore.enhancedLogout();
    router.replace("/login");
    ElMessage.success("已退出登录");
  } catch (error) {
    if (error !== "cancel") {
      console.error("Logout failed:", error);
    }
  }
};
</script>

<style scoped lang="scss">
.modern-header {
  height: 60px;
  background: white;
  border-bottom: 1px solid #e8eaed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  z-index: 99;

  .header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    flex: 1;
    min-width: 0;

    .sidebar-toggle {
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
      flex-shrink: 0;

      &:hover {
        background: #f5f7fa;
        color: #303133;
      }

      &:active {
        transform: scale(0.95);
      }

      :deep(.el-icon) {
        font-size: 18px;
      }
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 4px;

    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;

      .action-item {
        display: flex;
        align-items: center;

        &.search-box {
          width: 200px;

          :deep(.el-input) {
            --el-input-bg-color: #f5f7fa;
            --el-input-border-color: transparent;

            &:hover {
              --el-input-border-color: #d3d4d6;
            }
          }
        }

        &.user-profile {
          margin-left: 8px;

          .user-info {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 4px 12px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;

            &:hover {
              background: #f5f7fa;
            }

            .user-details {
              display: flex;
              flex-direction: column;
              gap: 2px;
              text-align: left;

              .user-name {
                margin: 0;
                font-size: 13px;
                font-weight: 500;
                color: #303133;
              }

              .user-role {
                margin: 0;
                font-size: 11px;
                color: #909399;
              }
            }

            .dropdown-icon {
              color: #c0c4cc;
              font-size: 12px;
            }
          }
        }
      }

      .action-btn {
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

        :deep(.el-icon) {
          font-size: 18px;
        }

        &.notification-btn {
          .badge {
            position: absolute;
            top: 4px;
            right: 4px;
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
    }
  }

  :deep(.el-dropdown-menu) {
    .el-dropdown-item {
      display: flex;
      align-items: center;
      gap: 8px;

      .el-icon {
        font-size: 16px;
      }
    }
  }
}

.notifications-panel {
  .notifications-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    border-bottom: 1px solid #e8eaed;

    h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #303133;
    }
  }

  .notifications-list {
    max-height: 400px;
    overflow-y: auto;
    margin-top: 12px;

    .empty-state {
      text-align: center;
      padding: 40px 20px;
      color: #909399;
      font-size: 14px;
    }

    .notification-item {
      padding: 12px;
      margin: 8px 0;
      border-radius: 6px;
      background: #f5f7fa;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: #e6f7ff;
      }

      .notif-content {
        .notif-title {
          margin: 0 0 4px 0;
          font-size: 13px;
          color: #303133;
          font-weight: 500;
        }

        .notif-time {
          margin: 0;
          font-size: 12px;
          color: #909399;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .modern-header {
    padding: 0 12px;

    .header-left {
      gap: 8px;
    }

    .header-right {
      .header-actions {
        gap: 4px;

        .action-item {
          &.search-box {
            width: 150px;
          }
        }
      }
    }
  }
}
</style>