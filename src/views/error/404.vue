<!-- src/views/error/404.vue -->
<template>
  <div class="error-page">
    <div class="error-content">
      <h1>404</h1>
      <h2>页面未找到</h2>
      <p>抱歉，您访问的页面不存在。</p>
      <el-button type="primary" @click="goHome">返回首页</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const goHome = (): void => {
  router.push('/')
}
</script>

<style scoped>
.error-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  background-color: #f0f2f5;
}

.error-content {
  text-align: center;
}

.error-content h1 {
  font-size: 72px;
  color: #409eff;
  margin-bottom: 20px;
}

.error-content h2 {
  font-size: 24px;
  margin-bottom: 10px;
}

.error-content p {
  font-size: 16px;
  color: #606266;
  margin-bottom: 30px;
}
</style>
