<!-- src/components/LoginForm.vue -->
<template>
  <div class="login-container">
    <el-card class="login-card">
      <h2>系统登录</h2>
      <el-form
          :model="loginForm"
          :rules="rules"
          ref="loginFormRef"
          @keyup.enter="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon="User"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="Lock"
          />
        </el-form-item>
        <el-form-item>
          <el-button
              type="primary"
              @click="handleLogin"
              :loading="loading"
              style="width: 100%"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import {reactive, ref} from 'vue'
import {useRouter} from 'vue-router'
import {useUserStore} from '@store/user.ts'
import type {FormInstance, FormRules} from 'element-plus'
import {ElMessage} from 'element-plus'

interface LoginForm {
  username: string
  password: string
}

const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref<FormInstance>()
const loading = ref<boolean>(false)

const loginForm = reactive<LoginForm>({
  username: 'admin',
  password: '123456'
})

const rules = reactive<FormRules<LoginForm>>({
  username: [
    {required: true, message: '请输入用户名', trigger: 'blur'}
  ],
  password: [
    {required: true, message: '请输入密码', trigger: 'blur'},
    {min: 6, message: '密码长度不能少于6位', trigger: 'blur'}
  ]
})

const handleLogin = async (): Promise<void> => {
  if (!loginFormRef.value) return

  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // 登录
        await userStore.login(loginForm)

        // 登录成功提示
        ElMessage.success('登录成功，欢迎回来！')

        const redirectPath = '/home'

        try {
          await router.push(redirectPath)
          console.log('跳转成功')
        } catch (fallbackError) {
          console.error('跳转失败:', fallbackError)
          // 最后尝试 replace 方式
          window.location.href = `/#${redirectPath}`
        }
      } catch (error: any) {
        console.error('登录过程失败:', error)
        ElMessage.error(error.message || '登录失败，请检查用户名和密码')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<!-- 样式已移至全局组件样式文件 components.scss -->
