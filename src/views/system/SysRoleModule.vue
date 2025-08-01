<template>
  <div class="sys-role-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>角色管理</span>
          <el-button type="primary" @click="openAddDialog">新增角色</el-button>
        </div>
      </template>
      <el-table :data="roleList" style="width: 100%; margin-top: 20px;" border>
        <el-table-column prop="roleName" label="角色名称" min-width="120" />
        <el-table-column prop="roleKey" label="角色标识" min-width="120" />
        <el-table-column label="操作" width="220">
          <template #default="scope">
            <el-button size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
            <el-button size="small" type="warning" @click="openAssignPermDialog(scope.row)">分配权限</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑角色对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="400px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" />
        </el-form-item>
        <el-form-item label="角色标识" prop="roleKey">
          <el-input v-model="form.roleKey" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 分配权限对话框 -->
    <el-dialog v-model="assignPermDialogVisible" title="分配权限" width="400px">
      <el-tree
        :data="permList"
        node-key="id"
        show-checkbox
        :default-checked-keys="selectedPermIds"
        :props="{ label: 'permName', children: 'children' }"
        ref="permTreeRef"
        check-strictly
        style="max-height: 400px; overflow: auto;"
      />
      <template #footer>
        <el-button @click="assignPermDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAssignPerms">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@utils/request.ts'
import '@/components/common/CommonStyle.css'

const roleList = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const form = reactive({
  id: null,
  roleName: '',
  roleKey: ''
})
const formRef = ref(null)
const rules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleKey: [{ required: true, message: '请输入角色标识', trigger: 'blur' }]
}

const fetchRoles = async () => {
  const res = await request.get('/api/v1/sys/role/list')
  if (res.data.code === 200) {
    roleList.value = res.data.data
  }
}

onMounted(() => {
  fetchRoles()
})

const openAddDialog = () => {
  dialogTitle.value = '新增角色'
  Object.assign(form, { id: null, roleName: '', roleKey: '' })
  dialogVisible.value = true
}

const openEditDialog = (row) => {
  dialogTitle.value = '编辑角色'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return
    await request.post('/api/v1/sys/role/save', form)
    ElMessage.success(form.id ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    fetchRoles()
  })
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该角色吗？', '提示', { type: 'warning' })
    .then(async () => {
      await request.delete(`/api/v1/sys/role/delete/${row.id}`)
      ElMessage.success('删除成功')
      fetchRoles()
    })
}

// 分配权限相关
const assignPermDialogVisible = ref(false)
const selectedRole = ref(null)
const permList = ref([])
const selectedPermIds = ref([])
const permTreeRef = ref(null)

const openAssignPermDialog = async (role) => {
  selectedRole.value = role
  assignPermDialogVisible.value = true
  // 获取所有权限（菜单+按钮+目录）
  const res = await request.get('/api/v1/sys/perm/list')
  if (res.data.code === 200) {
    permList.value = buildTree(res.data.data)
  }
  // 获取角色已有权限
  const res2 = await request.get('/api/v1/sys/perm/rolePerms', { params: { roleId: role.id } })
  if (res2.data.code === 200) {
    selectedPermIds.value = res2.data.data.map(p => p.id)
    // 等待 el-tree 渲染后设置选中
    nextTick(() => {
      permTreeRef.value.setCheckedKeys(selectedPermIds.value)
    })
  }
}
function buildTree(list) {
  const map = {}
  list.forEach(item => { map[item.id] = { ...item, children: [] } })
  const tree = []
  list.forEach(item => {
    if (item.parentId && map[item.parentId]) {
      map[item.parentId].children.push(map[item.id])
    } else {
      tree.push(map[item.id])
    }
  })
  return tree
}

const handleAssignPerms = async () => {
  const checkedKeys = permTreeRef.value.getCheckedKeys()
  await request.post('/api/v1/sys/perm/assignPermissions', checkedKeys, { params: { roleId: selectedRole.value.id } })
  ElMessage.success('分配成功')
  assignPermDialogVisible.value = false
}
</script>

<style scoped>
/* 移除与公共样式重复的部分，仅保留页面独有样式 */
</style> 