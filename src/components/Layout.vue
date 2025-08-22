<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <Sidebar/>

  <el-container :class="{ 'with-sidebar': !isCollapsed }">
      <!-- 顶部导航栏 -->
      <el-header class="layout-header">
        <div class="header-content">
          <!-- 面包屑导航 -->
          <BreadCrumb class="breadcrumb"/>

          <!-- 右侧功能区 -->
          <div class="header-actions">
            <FullScreen class="header-action-item"/>
            <UserProfile class="header-action-item"/>
          </div>
        </div>
      </el-header>

      <!-- 标签页 -->
      <TagsView/>

      <!-- 主内容区 -->
      <el-main class="layout-main">
        <!-- 路由视图 -->
        <router-view v-slot="{ Component, route }">
          <transition name="fade-transform" mode="out-in">
            <keep-alive :include="cachedViews">
                <component
                    :is="Component"
                    :key="route.path"
                    class="main-content"
                    v-bind="$attrs"
                />
            </keep-alive>
          </transition>
        </router-view>
      </el-main>

      <!-- 底部 -->
      <el-footer
          v-if="showFooter"
          class="layout-footer"
          height="40px"
      >
        <Footer/>
      </el-footer>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import {computed, onMounted} from 'vue'
import {useRoute} from 'vue-router'
import {useUserStore} from '@/store/user.ts'
import {useMenuStore} from '@/store/menu.ts'
import {useTagsViewStore} from '@/store/tagView.ts'
import {useSidebar} from '@/components/useSidebar.ts'
import Sidebar from '@/components/SideBar.vue'
import BreadCrumb from '@/components/BreadCrumb.vue'
import TagsView from '@/components/TagView.vue'
import UserProfile from '@/components/UserProfile.vue'
import FullScreen from '@/components/FullScreen.vue'
import Footer from '@/components/Footer.vue'

// Store
const userStore = useUserStore()
const menuStore = useMenuStore()
const tagsViewStore = useTagsViewStore()
const route = useRoute()
// 使用单例模式的侧边栏状态
const { isCollapse: isCollapsed } = useSidebar()

/**
 * 计算属性
 */
const showFooter = computed(() => {
  return route.meta?.showFooter !== false
})

const cachedViews = computed(() => {
  return tagsViewStore.tags
      .filter(tag => tag.meta?.keepAlive)
      .map(tag => tag.name)
})

/**
 * 生命周期钩子
 */
onMounted(async () => {
  try {
    // 初始化用户信息
    if (!userStore.userInfo) {
      // 如果getUserInfo方法不存在，则跳过
      if (typeof userStore.getUserInfo === 'function') {
        await userStore.getUserInfo()
      }
    }

    // 初始化菜单数据
    menuStore.generateRoutes()

    // 恢复标签页数据
    tagsViewStore.restoreTags()
  } catch (error) {
    console.error('Layout初始化失败:', error)
  }
})

// 监听路由变化，同步标签页
// 已在 TagsView.vue 中处理
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  
  // 主容器样式
  > .el-container {
    // 为主容器添加左侧边距，避免被侧边栏遮挡
    &.with-sidebar {
      margin-left: 200px; // 侧边栏展开时的宽度
      transition: margin-left 0.3s;
    }
    
    // 侧边栏折叠时的边距
    &:not(.with-sidebar) {
      margin-left: 64px; // 侧边栏折叠时的宽度
      transition: margin-left 0.3s;
    }
  }

  .layout-header {
    height: 50px !important;
    padding: 0;
    background: #fff;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
    border-bottom: 1px solid #dcdfe6;
    z-index: 999;

    .header-content {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 15px;

      .breadcrumb {
        flex: 1;
      }

      .header-actions {
        display: flex;
        align-items: center;
        gap: 15px;
        height: 100%;
      }
    }
  }

  .layout-footer {
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff;
    border-top: 1px solid #dcdfe6;
    color: #606266;
    font-size: 12px;
  }
}

// 动画效果
.fade-transform-leave-active,
.fade-transform-enter-active {
  transition: all 0.3s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

// 响应式设计
@media (max-width: 768px) {
  .layout-container {
    .layout-header {
      .header-content {
        padding: 0 10px;

        .header-actions {
          gap: 10px;
        }
      }
    }

    .layout-main {
      padding: 10px;
      height: calc(100vh - 114px); // 移动端调整高度计算

      .main-content {
        padding: 15px;
      }
    }
  }
}

// 滚动条样式优化
.layout-main {
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c0c4cc;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-track {
    background: #f0f2f5;
  }
}
</style>
