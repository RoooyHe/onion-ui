<!-- src/components/UserProfileForm.vue -->
<template>
  <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="80px"
      @submit.prevent
  >
    <el-form-item label="用户名" prop="username">
      <el-input v-model="form.username" disabled/>
    </el-form-item>

    <el-form-item label="昵称" prop="nickname">
      <el-input v-model="form.nickname" placeholder="请输入昵称"/>
    </el-form-item>

    <el-form-item label="邮箱" prop="email">
      <el-input v-model="form.email" placeholder="请输入邮箱地址"/>
    </el-form-item>

    <el-form-item label="手机号" prop="phone">
      <el-input v-model="form.phone" placeholder="请输入手机号"/>
    </el-form-item>

    <el-form-item label="头像">
      <el-upload
          class="avatar-uploader"
          :action="uploadUrl"
          :headers="uploadHeaders"
          :show-file-list="false"
          :on-success="handleAvatarSuccess"
          :before-upload="beforeAvatarUpload"
      >
        <img v-if="form.avatar" :src="form.avatar" class="avatar"/>
        <el-icon v-else class="avatar-uploader-icon">
          <Plus/>
        </el-icon>
      </el-upload>
    </el-form-item>

    <el-form-item>
      <el-button
          type="primary"
          @click="submitForm"
          :loading="loading"
          style="width: 100%"
      >
        保存修改
      </el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue'
import type {FormInstance, FormRules} from 'element-plus'
import {ElMessage} from 'element-plus'
import {Plus} from '@element-plus/icons-vue'
import {useUserStore} from '@/store/user'
import type {UserInfo} from '@/types/system/user.ts'

const props = defineProps<{
  userInfo?: UserInfo
}>()

const emit = defineEmits<{
  (e: 'update-success', userInfo: UserInfo): void
}>()

const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

// 表单数据
const form = reactive({
  username: '',
  nickname: '',
  email: '',
  phone: '',
  avatar: ''
})

// 表单验证规则
const rules = reactive<FormRules>({
  nickname: [
    {required: true, message: '请输入昵称', trigger: 'blur'},
    {min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur'}
  ],
  email: [
    {
      pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      message: '请输入正确的邮箱地址',
      trigger: 'blur'
    }
  ],
  phone: [
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号',
      trigger: 'blur'
    }
  ]
})

// 上传配置
const uploadUrl = import.meta.env.VITE_API_BASE_URL + '/api/upload/avatar'
const uploadHeaders = {
  Authorization: `Bearer ${localStorage.getItem('token')}`
}

// 初始化表单数据
onMounted(() => {
  if (props.userInfo) {
    Object.assign(form, {
      username: props.userInfo.username || '',
      nickname: props.userInfo.nickname || '',
      email: props.userInfo.email || '',
      phone: props.userInfo.phone || '',
      avatar: props.userInfo.avatar || ''
    })
  }
})

/**
 * 处理头像上传成功
 */
const handleAvatarSuccess = (response: any): void => {
  if (response.code === 200) {
    form.avatar = response.data.url
    ElMessage.success('头像上传成功')
  } else {
    ElMessage.error(response.message || '头像上传失败')
  }
}

/**
 * 头像上传前验证
 */
const beforeAvatarUpload = (file: File): boolean => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG) {
    ElMessage.error('头像图片只能是 JPG/PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('头像图片大小不能超过 2MB!')
  }

  return isJPG && isLt2M
}

/**
 * 提交表单
 */
const submitForm = async (): Promise<void> => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // 这里调用更新用户信息的 API
        //await userStore.updateUserInfo(form)

        // 更新成功后触发事件
        emit('update-success', {...props.userInfo, ...form} as UserInfo)
      } catch (error) {
        ElMessage.error('更新失败，请重试')
        console.error('更新用户信息失败:', error)
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped lang="scss">
.avatar-uploader {
  :deep(.el-upload) {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: var(--el-transition-duration-fast);

    &:hover {
      border-color: var(--el-color-primary);
    }
  }
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 120px;
  text-align: center;
  line-height: 120px;
}

.avatar {
  width: 120px;
  height: 120px;
  display: block;
}

.el-form {
  :deep(.el-form-item) {
    margin-bottom: 22px;
  }

  :deep(.el-form-item__label) {
    font-weight: 500;
  }
}
</style>
