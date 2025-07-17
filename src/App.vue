<template>
  <div>
    <router-view />
  </div>
</template>

<script setup>
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router'
import { watchEffect, onMounted } from 'vue'
import { useUserStore } from '@/store/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 每次页面刷新或打开时检查token
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token && route.path !== '/login') {
    router.replace('/login')
  }
})

// 路由变化时也检查token
onBeforeRouteUpdate((to) => {
  const token = localStorage.getItem('token')
  if (!token && to.path !== '/login') {
    router.replace('/login')
  }
})

watchEffect(() => {
  if (!route || !router || !('path' in route)) return;
  
  if (!userStore.isLoggedIn && route.path !== '/login') {
    router.replace('/login')
  }
  
  if (userStore.isLoggedIn && route.path === '/login') {
    // 登录成功后直接跳转到根路径，让Layout处理菜单跳转
    router.replace('/')
  }
})
</script>

<style>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f0f2f5;
}

.login-card {
  width: 400px;
  padding: 20px;
}

.login-card h2 {
  text-align: center;
  margin-bottom: 20px;
}
#app {
  height: 100vh;
}

.layout-container {
  height: 100%;
}

.el-aside {
  background-color: #304156;
}

.el-menu-vertical {
  border-right: none;
}

.el-header {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 20px;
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
  padding: 20px;
}

.api-response {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.api-response h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #303133;
}

.api-response pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  color: #606266;
}
</style>
