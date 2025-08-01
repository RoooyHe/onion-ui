<template>
  <div class="sys-user-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <el-button type="primary" @click="openAddDialog">新增用户</el-button>
        </div>
      </template>
      <el-table :data="userList" style="width: 100%; margin-top: 20px;" border>
        <el-table-column prop="username" label="用户名" min-width="120"/>
        <el-table-column prop="name" label="姓名" min-width="120"/>
        <el-table-column prop="isAdmin" label="管理员" min-width="80">
          <template #default="scope">
            <el-tag v-if="scope.row.isAdmin" type="success">是</el-tag>
            <el-tag v-else type="info">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260">
          <template #default="scope">
            <el-button size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
            <el-button size="small" type="warning" @click="openAssignRoleDialog(scope.row)">分配角色</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑用户对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="400px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="!!form.id"/>
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name"/>
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!form.id">
          <el-input v-model="form.password" type="password"/>
        </el-form-item>
        <el-form-item label="管理员" prop="isAdmin">
          <el-switch v-model="form.isAdmin"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 分配角色对话框 -->
    <el-dialog v-model="assignRoleDialogVisible" title="分配角色" width="400px">
      <el-checkbox-group v-model="selectedRoleIds">
        <el-checkbox v-for="role in roleList" :key="role.id" :label="role.id">{{ role.roleName }}</el-checkbox>
      </el-checkbox-group>
      <template #footer>
        <el-button @click="assignRoleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAssignRoles">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {ref, reactive, onMounted} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import request from '@utils/request.ts'
import '@/components/common/CommonStyle.css'

const userList = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const form = reactive({
  id: null,
  username: '',
  name: '',
  password: '',
  isAdmin: false
})
const formRef = ref(null)
const rules = {
  username: [{required: true, message: '请输入用户名', trigger: 'blur'}],
  name: [{required: true, message: '请输入姓名', trigger: 'blur'}],
  password: [{required: true, message: '请输入密码', trigger: 'blur'}]
}

// 用户列表
const fetchUsers = async () => {
  const res = await request.get('/api/v1/sys/user/list')
  if (res.data.code === 200) {
    userList.value = res.data.data
  }
}
onMounted(fetchUsers)

const openAddDialog = () => {
  dialogTitle.value = '新增用户'
  Object.assign(form, {id: null, username: '', name: '', password: '', isAdmin: false})
  dialogVisible.value = true
}
const openEditDialog = (row) => {
  dialogTitle.value = '编辑用户'
  Object.assign(form, {...row, password: ''})
  dialogVisible.value = true
}
const handleSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return
    if (form.id) {
      await request.post('/api/v1/sys/user/edit', form)
      ElMessage.success('编辑成功')
    } else {
      await request.post('/api/v1/sys/user/add', form)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchUsers()
  })
}
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该用户吗？', '提示', {type: 'warning'})
      .then(async () => {
        await request.delete(`/api/v1/sys/user/delete/${row.id}`)
        ElMessage.success('删除成功')
        fetchUsers()
      })
}

// 分配角色相关
const assignRoleDialogVisible = ref(false)
const selectedUser = ref(null)
const roleList = ref([])
const selectedRoleIds = ref([])

const openAssignRoleDialog = async (user) => {
  selectedUser.value = user
  assignRoleDialogVisible.value = true
  // 获取所有角色
  const res = await request.get('/api/v1/sys/role/list')
  if (res.data.code === 200) {
    roleList.value = res.data.data
  }
  // 获取用户已有角色
  const res2 = await request.get('/api/v1/sys/role/userRoles', {params: {userId: user.id}})
  if (res2.data.code === 200) {
    selectedRoleIds.value = res2.data.data.map(r => r.id)
  }
}
const handleAssignRoles = async () => {
  await request.post('/api/v1/sys/user/assignRoles', selectedRoleIds.value, {params: {userId: selectedUser.value.id}})
  ElMessage.success('分配成功')
  assignRoleDialogVisible.value = false
}
</script>

<style scoped>
/* 移除与公共样式重复的部分，仅保留页面独有样式 */
</style>