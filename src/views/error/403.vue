<template>
  <div class="error-page">
    <div class="error-container">
      <div class="error-image">
        <el-image :src="forbiddenImage" alt="403 Forbidden" />
      </div>
      <div class="error-content">
        <h1 class="error-code">403</h1>
        <h2 class="error-title">禁止访问</h2>
        <p class="error-description">
          抱歉，您没有权限访问此页面。请确认您的账号权限或联系系统管理员。
        </p>
        <div class="error-actions">
          <el-button type="primary" @click="goHome">
            <el-icon><HomeFilled /></el-icon>
            返回首页
          </el-button>
          <el-button @click="goBack">
            <el-icon><Back /></el-icon>
            返回上一页
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { HomeFilled, Back } from '@element-plus/icons-vue'

// 引入图片
import forbiddenSvg from '@/assets/images/403.svg'
const forbiddenImage = ref(forbiddenSvg)

// 路由
const router = useRouter()

// 返回首页
const goHome = () => {
  router.push('/')
}

// 返回上一页
const goBack = () => {
  router.go(-1)
}
</script>

<style scoped lang="scss">
.error-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: var(--el-bg-color);
  padding: 20px;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 1200px;
  width: 100%;

  @media (min-width: 768px) {
    flex-direction: row;
    justify-content: center;
    gap: 40px;
  }
}

.error-image {
  width: 100%;
  max-width: 400px;
  margin-bottom: 30px;

  @media (min-width: 768px) {
    margin-bottom: 0;
    width: 45%;
  }

  .el-image {
    width: 100%;
    height: auto;
  }
}

.error-content {
  text-align: center;

  @media (min-width: 768px) {
    text-align: left;
    width: 45%;
  }
}

.error-code {
  font-size: 72px;
  font-weight: 700;
  color: var(--el-color-danger);
  margin: 0 0 10px;
  line-height: 1;
}

.error-title {
  font-size: 32px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin: 0 0 20px;
}

.error-description {
  font-size: 16px;
  color: var(--el-text-color-secondary);
  margin-bottom: 30px;
  line-height: 1.6;
}

.error-actions {
  display: flex;
  gap: 16px;
  justify-content: center;

  @media (min-width: 768px) {
    justify-content: flex-start;
  }
}
</style>
