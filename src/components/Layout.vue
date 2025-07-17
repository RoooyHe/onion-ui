<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapse ? '64px' : '200px'" class="sidebar">
      <div class="sidebar-header" v-if="!isCollapse" @click="goHome" style="cursor:pointer;">
        <h3>麦进数据</h3>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="el-menu-vertical"
        :background-color="THEME_CONFIG.sidebarBg"
        :text-color="THEME_CONFIG.sidebarTextColor"
        :active-text-color="THEME_CONFIG.sidebarActiveTextColor"
        :unique-opened="true"
        :collapse="isCollapse"
        @select="onMenuSelect">
        <MenuItem v-for="item in menuStore.menuTree" :key="item.id" :item="item" />
      </el-menu>
    </el-aside>

    <el-container>
      <el-header height="60px">
        <div class="header-content">
          <!-- 多标签页 -->
          <div class="tags-view">
            <el-tag
              v-for="tag in tagsView"
              :key="tag.path"
              :closable="tagsView.length > 1"
              :effect="tag.path === route.path ? 'dark' : 'plain'"
              @close="removeTag(tag)"
              @click="onTagClick(tag)"
              style="margin-right: 8px; cursor: pointer;"
            >
              {{ tag.name }}
            </el-tag>
          </div>
          <div class="header-right">
            <el-dropdown>
              <span class="user-profile">
                {{ userStore.userInfo?.username || '管理员' }}
                <el-icon><CaretBottom/></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>个人信息</el-dropdown-item>
                  <el-dropdown-item @click="onLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import {ref, onMounted, computed, watch} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import MenuItem from './MenuItem.vue'
import { useUserStore } from '@/store/user'
import { useMenuStore } from '@/store/menu'
import { THEME_CONFIG } from '@/config'
import {
  CaretBottom
} from '@element-plus/icons-vue'
import {addDynamicRoutes} from "@/router";

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const menuStore = useMenuStore()
const activeMenu = computed(() => route.path)

const isCollapse = ref(false)

// 多标签页 tagsView
const tagsView = ref([])

const addTag = (menu) => {
  if (!tagsView.value.find(t => t.path === menu.path)) {
    tagsView.value.push({ path: menu.path, name: menu.permName || menu.name })
  }
}

watch(
  () => route.path,
  (newPath) => {
    // 找到当前菜单
    const flatMenus = menuStore.flatMenus || []
    const current = flatMenus.find(m => m.path === newPath)
    if (current) addTag(current)
  },
  { immediate: true }
)

const onTagClick = (tag) => {
  if (tag.path !== route.path) {
    router.push(tag.path)
  }
}

const removeTag = (tag) => {
  const idx = tagsView.value.findIndex(t => t.path === tag.path)
  tagsView.value.splice(idx, 1)
  // 如果关闭的是当前页，自动切换到最后一个标签
  if (route.path === tag.path && tagsView.value.length) {
    router.push(tagsView.value[tagsView.value.length - 1].path)
  }
}

onMounted(async () => {
  try {
    await menuStore.fetchMenuTree()
    addDynamicRoutes(menuStore.menuTree)
    // 如果当前路由不是已注册的，跳转到第一个有效菜单
    if (!router.hasRoute(route.name)) {
      // 找到第一个 type=2 的菜单
      const firstMenu = menuStore.flatMenus.find(m => m.type === 2 && m.path)
      if (firstMenu) router.replace(firstMenu.path)
    }
  } catch (error) {
    console.error('初始化菜单失败:', error)
  }
})

const onMenuSelect = (index) => {
  router.push(index)
}

const onLogout = () => {
  userStore.logout()
  menuStore.clearMenuCache()
  router.replace('/login')
}

const goHome = () => {
  router.push('/')
}

</script>

<script>
export default {
  name: 'MainLayout'
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.sidebar {
  background-color: #304156;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  position: relative;
  transition: width 0.3s ease;
}

.sidebar-header {
  padding: 16px;
  text-align: center;
  border-bottom: 1px solid #435266;
}

.sidebar-header h3 {
  color: #fff;
  margin: 0;
  font-size: 16px;
  font-weight: 500;
}

.el-aside {
  background-color: #304156;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
}
.el-menu-vertical {
  border-right: none;
  height: 100%;
}
.el-menu-vertical .el-menu-item {
  height: 50px;
  line-height: 50px;
  margin: 4px 0;
  border-radius: 6px;
  margin-left: 8px;
  margin-right: 8px;
  transition: all 0.3s ease;
}
.el-menu-vertical .el-menu-item:hover {
  background-color: #263445 !important;
}
.el-menu-vertical .el-menu-item.is-active {
  background-color: #409EFF !important;
  color: #fff !important;
}
.el-menu-vertical .el-sub-menu__title {
  height: 50px;
  line-height: 50px;
  margin: 4px 0;
  border-radius: 6px;
  margin-left: 8px;
  margin-right: 8px;
  transition: all 0.3s ease;
}
.el-menu-vertical .el-sub-menu__title:hover {
  background-color: #263445 !important;
}

/* 折叠状态下的样式 */
.el-menu--collapse .el-menu-item,
.el-menu--collapse .el-sub-menu__title {
  margin-left: 4px;
  margin-right: 4px;
}
.el-header {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}
.header-right {
  display: flex;
  align-items: center;
}
.user-profile {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #606266;
}
.user-profile .el-icon {
  margin-left: 5px;
}
.el-main {
  background-color: #f0f2f5;
  padding: 12px;
  overflow: auto;
  height: 100%;
  min-height: 0;
}
.tags-view {
  display: flex;
  align-items: center;
  min-height: 44px;
  margin-bottom: 0;
  background: #f5f7fa;
  padding: 0 16px;
  border-bottom: 1px solid #e6e6e6;
}
.tags-view .el-tag {
  height: 36px;
  line-height: 36px;
  font-size: 16px;
  margin-right: 16px;
  margin-top: 4px;
  margin-bottom: 4px;
  padding: 0 20px;
  border-radius: 20px;
  cursor: pointer;
  background: #e3eaff;
  color: #409EFF;
  border: none;
  transition: all 0.2s;
}
.tags-view .el-tag.el-tag--dark {
  background: #409EFF !important;
  color: #fff !important;
  font-weight: bold;
  box-shadow: 0 2px 8px rgba(64,158,255,0.12);
}

/* 卡片和内容区紧凑化 */
.el-card {
  margin-bottom: 12px;
  border-radius: 8px;
}
.menu-permission-manage,
.sys-role-module {
  padding: 8px;
}
</style> 