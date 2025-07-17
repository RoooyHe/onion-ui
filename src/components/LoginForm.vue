<template>
  <div class="login-bg">
    <div class="login-center">
      <el-card class="login-card">
        <h2 class="login-title">欢迎登录</h2>
        <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef" @keyup.enter="onLogin">
          <el-form-item prop="username">
            <el-input v-model="loginForm.username" placeholder="用户名" prefix-icon="User" size="large" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input v-model="loginForm.password" placeholder="密码" prefix-icon="Lock" show-password size="large" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onLogin" :loading="loading" size="large" style="width:100%">登录</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const loginForm = ref({ username: '', password: '' })
const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const onLogin = async () => {
  loading.value = true
  try {
    const success = await userStore.login(loginForm.value)
    if (success) {
      // 登录成功后跳转到根路径，让Layout处理菜单跳转
      router.replace('/')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-bg {
  min-height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #e0e7ef 0%, #f5f7fa 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-center {
  width: 100%;
  max-width: 420px;
  padding: 24px 0;
  display: flex;
  justify-content: center;
}
.login-card {
  width: 100%;
  box-shadow: 0 4px 24px 0 rgba(0,0,0,0.10);
  border-radius: 12px;
  padding: 32px 28px 24px 28px;
  background: #fff;
}
.login-title {
  text-align: center;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 32px;
  color: #304156;
  letter-spacing: 2px;
}
.el-form-item {
  margin-bottom: 24px;
}
@media (max-width: 600px) {
  .login-center {
    max-width: 100vw;
    padding: 0 8px;
  }
  .login-card {
    padding: 20px 8px 16px 8px;
  }
  .login-title {
    font-size: 1.3rem;
    margin-bottom: 20px;
  }
}
</style> 