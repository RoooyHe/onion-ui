<template>
  <div class="sidebar-container">
    <el-aside
        :width="isCollapse ? '64px' : '200px'"
        class="sidebar"
    >
      <div
          class="sidebar-header"
          @click="goHome"
          style="cursor:pointer;"
      >
        <h3 v-if="!isCollapse">麦进数据</h3>
        <el-icon v-else>
          <HomeFilled/>
        </el-icon>
      </div>

      <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical"
          :unique-opened="true"
          :collapse="isCollapse"
          background-color="#304156"
          text-color="#fff"
          active-text-color="#409EFF"
          @select="onMenuSelect"
      >
        <MenuItem
            v-for="item in menuStore.menuTree"
            :key="item.id"
            :item="item"
        />
      </el-menu>

      <!-- 侧边栏折叠按钮 -->
      <div class="collapse-btn" @click="toggleSidebar">
        <el-icon>
          <component :is="isCollapse ? 'Expand' : 'Fold'"/>
        </el-icon>
      </div>
    </el-aside>
  </div>
</template>

<script setup lang="ts">
import {computed} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {HomeFilled} from '@element-plus/icons-vue'
import MenuItem from '@/components/MenuItem.vue'
import {useMenuStore} from '@/store/menu'
import {useSidebar} from '@/components/useSidebar.ts'

const router = useRouter()
const route = useRoute()
const menuStore = useMenuStore()

// 使用自定义 Hook 管理侧边栏状态
const {isCollapse, toggleSidebar} = useSidebar()

// 当前激活菜单
const activeMenu = computed(() => route.path)

/**
 * 处理菜单选择事件
 */
const onMenuSelect = (path: string) => {
  console.log('尝试导航到:', path)

  // 确保路径以/开头
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  // 检查路由是否存在
  const routeExists = router.getRoutes().some(r => r.path === normalizedPath)

  if (routeExists) {
    router.push(normalizedPath).catch(error => {
      console.error('导航失败:', error)
      router.push('/home')
    })
  } else {
    console.warn('路由不存在:', normalizedPath)
    router.push('/home')
  }
}

/**
 * 返回首页
 */
const goHome = () => {
  router.push('/home')
}
</script>

<style scoped lang="scss">
.sidebar-container {
  .sidebar {
    height: 100vh;
    background-color: #304156;
    transition: width 0.3s ease;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1000;
  }

  .sidebar-header {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #2c3e50;
    color: white;
    transition: all 0.3s ease;

    h3 {
      margin: 0;
      font-size: 18px;
      white-space: nowrap;
      overflow: hidden;
    }

    :deep(.el-icon) {
      font-size: 24px;
    }
  }

  .el-menu-vertical {
    height: calc(100vh - 120px);
    border-right: none;

    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
      &:hover {
        background-color: #2c3e50 !important;
      }
    }
  }

  .collapse-btn {
    position: absolute;
    bottom: 0;
    width: 100%;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #2a3f54;
    color: #fff;
    cursor: pointer;
    transition: all 0.3s ease;
    border-top: 1px solid #4a5b6d;

    &:hover {
      background-color: #33475b;
    }

    :deep(.el-icon) {
      font-size: 20px;
    }
  }
}

// 折叠状态下的样式调整
.el-menu--collapse {
  :deep(.el-sub-menu) {
    & > .el-sub-menu__title {
      span {
        display: none;
      }

      .el-sub-menu__icon-arrow {
        display: none;
      }
    }
  }
}
</style>
