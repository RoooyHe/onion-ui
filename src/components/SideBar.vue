<template>
  <div class="sidebar-container">
    <el-aside
      :width="isCollapse ? '64px' : '200px'"
      class="sidebar"
    >
      <div
        class="sidebar-header"
        @click="goHome"
      >
        <transition name="fade">
          <h3 v-if="!isCollapse">麦进数据</h3>
          <el-icon v-else>
            <HomeFilled/>
          </el-icon>
        </transition>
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
