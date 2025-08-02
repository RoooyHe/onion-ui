<!-- src/components/Layout.vue-->
<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapse ? '64px' : '200px'" class="sidebar">
      <div class="sidebar-header" @click="goHome" style="cursor:pointer;">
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
          @select="onMenuSelect">
        <MenuItem v-for="item in menuStore.menuTree" :key="item.id" :item="item"/>
      </el-menu>
      <!-- 侧边栏折叠按钮 -->
      <div class="collapse-btn" @click="toggleSidebar">
        <el-icon>
          <component :is="isCollapse ? 'Expand' : 'Fold'"/>
        </el-icon>
      </div>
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
        <!-- 添加过渡效果，只对内容区域进行动画处理 -->
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <keep-alive>
              <component :is="Component"/>
            </keep-alive>
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import {computed, onMounted, ref, watch} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import MenuItem from './MenuItem.vue'
import {useUserStore} from '@store/user'
import {useMenuStore} from '@store/menu'
import {CaretBottom, HomeFilled} from '@element-plus/icons-vue'
import {addDynamicRoutes} from "@/router/router-utils";
import {localStore} from "@/utils";

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const menuStore = useMenuStore()
const activeMenu = computed(() => route.path)

// 侧边栏折叠状态
const isCollapse = ref(localStorage.getItem('sidebarStatus') === '1')

/**
 * 切换侧边栏折叠状态
 * 并保存到localStorage，确保刷新页面后状态保持一致
 */
const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
  localStorage.setItem('sidebarStatus', isCollapse.value ? '1' : '0')
}

// 多标签页 tagsView
const tagsView = ref([])

/**
 * 添加标签页
 * 确保不重复添加相同路径的标签
 */
const addTag = (menu) => {
  if (!menu) return

  // 检查是否已存在相同路径的标签
  if (!tagsView.value.find(t => t.path === menu.path)) {
    // 添加新标签
    tagsView.value.push({
      path: menu.path,
      name: menu.permName || menu.name || route.meta.title || '未命名页面',
      // 保存更多元数据，以便在标签中显示更多信息
      meta: {
        icon: menu.icon || route.meta.icon,
        keepAlive: menu.keepAlive || route.meta.keepAlive
      }
    })

    // 将标签数据保存到localStorage，以便在页面刷新后恢复
    try {
      localStore.set('tagsView', JSON.stringify(tagsView.value))
    } catch (e) {
      console.error('保存标签页数据失败:', e)
    }
  }
}

// 从localStorage恢复标签页数据
const restoreTagsView = () => {
  try {
    const savedTags = localStore.get('tagsView')
    if (savedTags) {
      tagsView.value = JSON.parse(savedTags)
    }
  } catch (e) {
    console.error('恢复标签页数据失败:', e)
  }
}

// 在组件挂载时恢复标签页
onMounted(() => {
  restoreTagsView()
})

// 监听路由变化，自动添加标签页
watch(
    () => route.path,
    (newPath) => {
      // 找到当前菜单
      const flatMenus = menuStore.flatMenus || []
      const current = flatMenus.find(m => m.path === newPath)

      if (current) {
        // 添加标签页
        addTag(current)
      } else {
        // 如果在扁平菜单中找不到，则使用路由元数据创建标签
        addTag({
          path: newPath,
          name: route.meta.title,
          icon: route.meta.icon
        })
      }
    },
    {immediate: true}
)

/**
 * 点击标签页
 * 跳转到对应路由
 */
const onTagClick = (tag) => {
  if (tag.path !== route.path) {
    router.push(tag.path)
  }
}

/**
 * 移除标签页
 * 如果关闭的是当前页，自动切换到其他标签
 */
const removeTag = (tag) => {
  const idx = tagsView.value.findIndex(t => t.path === tag.path)
  if (idx === -1) return

  tagsView.value.splice(idx, 1)

  // 更新localStorage
  try {
    localStore.set('tagsView', JSON.stringify(tagsView.value))
  } catch (e) {
    console.error('保存标签页数据失败:', e)
  }

  // 如果关闭的是当前页，自动切换到其他标签
  if (route.path === tag.path && tagsView.value.length) {
    // 优先切换到左侧标签，如果没有左侧标签则切换到右侧标签
    const targetTag = tagsView.value[idx] || tagsView.value[idx - 1] || tagsView.value[0]
    router.push(targetTag.path)
  }
}
/**
 * 关闭所有标签页
 * 只保留固定标签，并跳转到第一个固定标签或首页
 */
const closeAllTags = () => {
  // 只保留固定标签
  const affixTags = tagsView.value.filter(tag => tag.meta?.affix)
  tagsView.value = affixTags

  // 更新localStorage
  localStore.set('tagsView', JSON.stringify(tagsView.value))

  // 如果当前页不是固定标签，则跳转到第一个固定标签或首页
  if (!affixTags.some(tag => tag.path === route.path)) {
    router.push(affixTags[0]?.path || '/home')
  }
}

// 修改 MainLayout.vue 中的 onMounted 部分
onMounted(async () => {
  try {
    // 只在菜单未加载时才加载，避免重复请求
    if (!menuStore.menuTree || menuStore.menuTree.length === 0) {
      console.log('📦 MainLayout: 首次加载菜单树...')
      // 获取菜单树
      const menuTree = await menuStore.fetchMenuTree()
      console.log('📋 MainLayout: 菜单树数据:', JSON.parse(JSON.stringify(menuTree)))

      // 添加动态路由
      addDynamicRoutes(menuTree)
      console.log('🛣️ MainLayout: 当前路由表:', router.getRoutes())
    } else {
      console.log('💾 MainLayout: 菜单已存在，跳过加载')
      // 如果菜单已存在，直接使用现有数据添加路由
      addDynamicRoutes(menuStore.menuTree)
    }

    // 如果当前路由不是已注册的，跳转到第一个有效菜单
    if (!router.hasRoute(route.name)) {
      // 找到第一个 type=2 的页面菜单
      const firstMenu = menuStore.flatMenus?.find(m => m.type === 2 && m.path)
      if (firstMenu) {
        console.log('🏠 跳转到第一个有效菜单:', firstMenu.path)
        await router.replace(firstMenu.path)
      }
    }
  } catch (error) {
    console.error('❌ MainLayout: 初始化菜单失败:', error)
  }
})

/**
 * 处理菜单选择事件
 * 确保路由跳转时只更新内容区域，保持侧边栏和顶部导航栏不变
 */
const onMenuSelect = (path) => {
  console.log('尝试导航到:', path)

  // 确保路径以/开头
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  // 检查路由是否存在
  const routeExists = router.getRoutes().some(r => {
    // 检查完整路径匹配
    if (r.path === normalizedPath) return true

    // 检查子路由匹配（考虑到嵌套路由的情况）
    return r.path.startsWith('/') && normalizedPath.startsWith(r.path);


  })

  if (routeExists) {
    // 使用replace而不是push可以减少浏览器历史记录堆积
    router.replace(normalizedPath).catch(error => {
      console.error('导航失败:', error)
      // 回退到首页
      router.push('/home')
    })
  } else {
    console.warn('路由不存在:', normalizedPath)
    // 尝试刷新动态路由
    menuStore.generateRoutes()
    // 延迟重试
    setTimeout(() => {
      router.push(normalizedPath).catch(() => router.push('/home'))
    }, 300)
  }
}

const onLogout = () => {
  userStore.enhancedLogout()
  menuStore.clearMenuCache()
  router.replace('/login')
}

const goHome = () => {
  router.push('/home')
}

</script>

<script>
export default {
  name: 'MainLayout'
}
</script>
