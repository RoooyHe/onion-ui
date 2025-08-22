<template>
  <div class="user-profile-container">
    <el-dropdown @command="handleCommand" class="user-dropdown">
      <div class="user-info">
        <el-avatar
            :src="userAvatar"
            :size="32"
            class="user-avatar"
        >
          {{ userInitials }}
        </el-avatar>
        <span class="user-name" v-if="!isCollapse">
          {{ username }}
        </span>
        <el-icon v-if="!isCollapse" class="dropdown-icon">
          <CaretBottom/>
        </el-icon>
      </div>

      <template #dropdown>
        <el-dropdown-menu class="user-dropdown-menu">
          <el-dropdown-item command="profile">
            <el-icon>
              <User/>
            </el-icon>
            <span>个人中心</span>
          </el-dropdown-item>
          <el-dropdown-item command="settings">
            <el-icon>
              <Setting/>
            </el-icon>
            <span>系统设置</span>
          </el-dropdown-item>
          <el-dropdown-item divided command="logout">
            <el-icon>
              <SwitchButton/>
            </el-icon>
            <span>退出登录</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>

    <!-- 用户信息弹窗 -->
    <el-dialog
        v-model="showProfileDialog"
        title="个人资料"
        width="500px"
        :before-close="handleProfileDialogClose"
    >
      <UserProfileForm
          v-if="showProfileDialog"
          :user-info="userStore.userInfo"
          @update-success="handleProfileUpdateSuccess"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {computed, ref} from 'vue'
import {useRouter} from 'vue-router'
import {ElMessage, ElMessageBox} from 'element-plus'
import {CaretBottom, Setting, SwitchButton, User} from '@element-plus/icons-vue'
import UserProfileForm from './UserProfileForm.vue'
import {useUserStore} from '@/store/user'
import {useMenuStore} from '@/store/menu'
import {useSidebar} from '@/components/useSidebar.ts'
import type {UserInfo} from '@/types/system/user.ts'

const router = useRouter()
const userStore = useUserStore()
const menuStore = useMenuStore()
const {isCollapse} = useSidebar()

// 控制弹窗显示
const showProfileDialog = ref(false)

/**
 * 计算属性
 */
const username = computed(() => {
  return userStore.userInfo?.username || '管理员'
})

const userInitials = computed(() => {
  const name = username.value
  return name ? name.charAt(0).toUpperCase() : 'U'
})

const userAvatar = computed(() => {
  return userStore.userInfo?.avatar || ''
})

/**
 * 处理下拉菜单命令
 */
const handleCommand = async (command: string): Promise<void> => {
  switch (command) {
    case 'profile':
      showProfileDialog.value = true
      break
    case 'settings':
      router.push('/system/settings')
      break
    case 'logout':
      await handleLogout()
      break
    default:
      break
  }
}

/**
 * 处理退出登录
 */
const handleLogout = async (): Promise<void> => {
  try {
    await ElMessageBox.confirm(
        '确定要退出登录吗？',
        '退出登录',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          center: true
        }
    )

    // 执行登出逻辑
    await userStore.enhancedLogout()
    menuStore.clearMenuCache()

    // 跳转到登录页
    router.replace('/login')

    ElMessage.success('已退出登录')
  } catch (error) {
    // 用户取消操作或登出失败
    if (error !== 'cancel') {
      console.error('登出失败:', error)
      ElMessage.error('登出失败，请重试')
    }
  }
}

/**
 * 处理个人信息对话框关闭
 */
const handleProfileDialogClose = (done: () => void): void => {
  ElMessageBox.confirm('确认关闭个人信息设置吗？')
      .then(() => {
        done()
      })
      .catch(() => {
        // 用户取消关闭
      })
}

/**
 * 处理个人信息更新成功
 */
const handleProfileUpdateSuccess = (userInfo: UserInfo): void => {
  showProfileDialog.value = false
  ElMessage.success('个人信息更新成功')
}
</script>

<style scoped lang="scss">
.user-profile-container {
  height: 100%;
  display: flex;
  align-items: center;

  .user-dropdown {
    height: 100%;

    .user-info {
      display: flex;
      align-items: center;
      height: 100%;
      padding: 0 15px;
      cursor: pointer;
      transition: all 0.3s;
      border-radius: 4px;

      &:hover {
        background-color: #f5f7fa;
      }

      .user-avatar {
        margin-right: 10px;
      }

      .user-name {
        font-size: 14px;
        color: #606266;
        margin-right: 5px;
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .dropdown-icon {
        font-size: 12px;
        color: #909399;
        transition: transform 0.3s;
      }
    }

    &:deep(.el-dropdown-selfdefine:focus-visible) {
      outline: none;
    }
  }

  // 折叠状态下的样式
  :deep(.el-dropdown) {
    .user-info {
      padding: 0 8px;

      .user-name,
      .dropdown-icon {
        display: none;
      }

      .user-avatar {
        margin-right: 0;
      }
    }
  }
}

// 下拉菜单样式
.user-dropdown-menu {
  :deep(.el-dropdown-menu__item) {
    padding: 0 20px;

    .el-icon {
      margin-right: 8px;
      font-size: 14px;
    }

    span {
      font-size: 14px;
    }
  }

  :deep(.el-dropdown-menu__item--divided) {
    margin-top: 6px;

    &::before {
      margin: 0 -20px;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .user-profile-container {
    .user-info {
      padding: 0 10px;

      .user-name {
        max-width: 80px;
        font-size: 13px;
      }
    }
  }
}
</style>
