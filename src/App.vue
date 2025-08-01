<!-- src/App.vue -->
<template>
  <div id="app">
    <router-view/>
  </div>
</template>

<script setup lang="ts">
import {useRoute, useRouter} from 'vue-router'
import {onMounted, watchEffect, watch} from 'vue'
import {useUserStore} from '@store/user.ts'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

/**
 * 检查用户认证状态
 */
const checkAuthStatus = (): void => {
  const token = localStorage.getItem('token')

  // 更新 store 状态
  if (token && !userStore.isLoggedIn) {
    userStore.setLoginStatus(true)
  } else if (!token && userStore.isLoggedIn) {
    userStore.setLoginStatus(false)
  }

  // 路由跳转逻辑
  watch(() => route.path, () => {
    checkAuthStatus()
  })

  if (token && route.path === '/login') {
    router.replace('/')
  }
}

// 组件挂载时检查认证状态
onMounted(() => {
  checkAuthStatus()
})

// 监听路由变化
watchEffect(() => {
  // 确保 route 对象存在且有效
  if (!route) return

  checkAuthStatus()
})

// 监听用户 store 状态变化
watchEffect(() => {
  if (userStore.isLoggedIn === undefined) return

  const token = localStorage.getItem('token')

  if (!userStore.isLoggedIn && route.path !== '/login' && token) {
    // token 存在但 store 状态为未登录，可能是页面刷新
    userStore.setLoginStatus(true)
  } else if (userStore.isLoggedIn && route.path === '/login') {
    router.replace('/')
  }
})
</script>

<style scoped>
#app {
  height: 100vh;
}
</style>

<!-- 全局样式已移至 src/styles/global.scss -->
