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
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/user.ts'
import { useMenuStore } from '@/store/menu.ts'
import { useTagsViewStore } from '@/store/tagView.ts'
import { useSidebar } from '@/components/useSidebar.ts'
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
const { isCollapse } = useSidebar()
const isCollapsed = isCollapse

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
</script>
