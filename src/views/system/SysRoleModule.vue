<template>
  <div class="sys-role-module">
    <el-card class="role-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">角色管理</span>
          <el-button
              type="primary"
              @click="openAddDialog"
              :icon="Plus"
          >
            新增角色
          </el-button>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-container">
        <el-form
            :model="searchForm"
            inline
            @submit.prevent="handleSearch"
        >
          <el-form-item label="角色名称">
            <el-input
                v-model="searchForm.roleName"
                placeholder="请输入角色名称"
                clearable
                @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item label="角色标识">
            <el-input
                v-model="searchForm.roleKey"
                placeholder="请输入角色标识"
                clearable
                @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item>
            <el-button
                type="primary"
                @click="handleSearch"
                :icon="Search"
                :loading="loading"
            >
              搜索
            </el-button>
            <el-button @click="resetSearch" :icon="Refresh">
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 角色表格 -->
      <el-table
          :data="roleList2"
          style="width: 100%; margin-top: 20px;"
          border
          v-loading="loading"
          :row-key="getRowKey"
      >
        <el-table-column prop="roleName" label="角色名称" min-width="150">
          <template #default="{ row }">
            <span class="role-name">{{ row.roleName }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="roleKey" label="角色标识" min-width="150">
          <template #default="{ row }">
            <el-tag type="primary">{{ row.roleKey }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="{ row }">
            <span v-if="row.createTime">
              {{ formatDate(row.createTime) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="200" show-overflow-tooltip/>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
                size="small"
                type="primary"
                @click="openEditDialog(row)"
                link
            >
              编辑
            </el-button>
            <el-button
                size="small"
                type="warning"
                @click="openAssignPermDialog(row)"
                link
            >
              分配权限
            </el-button>
            <el-button
                size="small"
                type="danger"
                @click="handleDelete(row)"
                link
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            background
            small
        />
      </div>
    </el-card>

    <!-- 新增/编辑角色对话框 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="500px"
        :close-on-click-modal="false"
        :before-close="handleDialogClose"
        destroy-on-close
    >
      <el-form
          :model="form"
          :rules="rules"
          ref="formRef"
          label-width="100px"
          @submit.prevent="handleSubmit"
      >
        <el-form-item label="角色名称" prop="roleName">
          <el-input
              v-model="form.roleName"
              placeholder="请输入角色名称"
              maxlength="50"
              show-word-limit
          />
        </el-form-item>
        <el-form-item label="角色标识" prop="roleKey">
          <el-input
              v-model="form.roleKey"
              placeholder="请输入角色标识"
              :disabled="isEditMode"
              maxlength="100"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
              v-model="form.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入备注信息"
              maxlength="200"
              show-word-limit
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch
              v-model="form.status"
              :active-value="1"
              :inactive-value="0"
              active-text="启用"
              inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button
              type="primary"
              @click="handleSubmit"
              :loading="submitting"
          >
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 分配权限对话框 -->
    <el-dialog
        v-model="assignPermDialogVisible"
        title="分配权限"
        width="600px"
        :close-on-click-modal="false"
        :before-close="handleAssignPermDialogClose"
        destroy-on-close
    >
      <div class="perm-tree-container">
        <div class="perm-tree-header">
          <el-input
              v-model="permSearch"
              placeholder="搜索权限名称"
              clearable
              style="width: 200px; margin-bottom: 10px;"
              prefix-icon="Search"
              @input="filterPermTree"
          />
          <el-button
              type="primary"
              link
              @click="expandAllPerms"
              style="margin-left: 10px;"
          >
            展开全部
          </el-button>
          <el-button
              type="primary"
              link
              @click="collapseAllPerms"
          >
            折叠全部
          </el-button>
        </div>
        <el-tree
            :data="permList"
            node-key="id"
            show-checkbox
            :default-checked-keys="selectedPermIds"
            :props="treeProps"
            ref="permTreeRef"
            check-strictly
            :filter-node-method="filterPermNode"
            highlight-current
            :default-expand-all="false"
            style="max-height: 400px; overflow: auto;"
        >
          <template #default="{ node, data }">
            <div class="perm-node">
              <span class="perm-label">{{ data.permName }}</span>
              <span v-if="data.permKey" class="perm-key">({{ data.permKey }})</span>
              <el-tag
                  :type="getPermTagType(data.type)"
                  size="small"
                  style="margin-left: 8px;"
              >
                {{ getPermTypeLabel(data.type) }}
              </el-tag>
            </div>
          </template>
        </el-tree>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleAssignPermDialogClose">取消</el-button>
          <el-button
              type="primary"
              @click="handleAssignPerms"
              :loading="assigning"
          >
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {computed, nextTick, onMounted, reactive, ref} from 'vue'
import type {FormRules} from 'element-plus'
import {ElMessage, ElMessageBox,} from 'element-plus'
import {Plus, Refresh, Search} from '@element-plus/icons-vue'
import {addRole, deleteRole, rolePage} from '@/api/system/role.ts' // 修正导入路径
import {assignPermissions, listPermissions, rolePerms} from '@/api/system/premission.ts' // 修正导入路径
import type {PermissionItem} from '@/types/system/permission.ts' // 添加类型定义
import type {RoleItem} from '@/types/system/role.ts'

// ========== 类型定义 ==========
interface FormInstanceType extends InstanceType<typeof ElForm> {
  validate: (callback?: (valid: boolean) => void) => Promise<boolean>
  clearValidate: () => void
  resetFields: () => void
}

// ========== 响应式数据 ==========
const roleList2 = ref<RoleItem[]>([])
const loading = ref(false)
const submitting = ref(false)
const assigning = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const assignPermDialogVisible = ref(false)
const isEditMode = ref(false)

// ========== 分页数据 ==========
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// ========== 搜索表单 ==========
const searchForm = reactive({
  roleName: '',
  roleKey: ''
})

// ========== 角色表单 ==========
const form = reactive({
  id: undefined as number | undefined,
  roleName: '',
  roleKey: '',
  remark: '',
  status: 1
})

const formRef = ref<FormInstanceType>()
const rules = computed<FormRules>(() => ({
  roleName: [
    {required: true, message: '请输入角色名称', trigger: 'blur'},
    {min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur'}
  ],
  roleKey: [
    {required: true, message: '请输入角色标识', trigger: 'blur'},
    {pattern: /^[a-zA-Z_:@]+$/, message: '只能包含字母、下划线、冒号和@', trigger: 'blur'}
  ]
}))

// ========== 权限分配相关 ==========
const selectedRole = ref<RoleItem | null>(null)
const permList = ref<PermissionItem[]>([])
const selectedPermIds = ref<number[]>([])
const permTreeRef = ref()
const permSearch = ref('')

const treeProps = {
  label: 'permName',
  children: 'children'
}

// ========== 工具函数 ==========
const getRowKey = (row: RoleItem) => row.id

const formatDate = (date: string | Date) => {
  if (!date) return ''
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const getPermTypeLabel = (type: number): string => {
  const typeMap: Record<number, string> = {
    1: '目录',
    2: '菜单',
    3: '按钮'
  }
  return typeMap[type] || '未知'
}

const getPermTagType = (type: number): 'primary' | 'success' | 'warning' | '' => {
  const typeMap: Record<number, 'primary' | 'success' | 'warning' | ''> = {
    1: 'primary',
    2: 'success',
    3: 'warning'
  }
  return typeMap[type] || ''
}

// ========== API 方法 ==========
/**
 * 获取角色列表
 */
const fetchRoles = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize
    }


    const response = await rolePage(params) // 修正调用方式
    if (response.code === 200) {
      roleList2.value = response.data.content || []
      pagination.total = response.data.totalElements || 0
    } else {
      throw new Error(response.msg || '获取角色列表失败')
    }
  } catch (error) {
    ElMessage.error('获取角色列表失败')
    console.error('获取角色列表失败:', error)
    roleList2.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

/**
 * 处理搜索
 */
const handleSearch = () => {
  pagination.pageNum = 1
  fetchRoles()
}

/**
 * 重置搜索
 */
const resetSearch = () => {
  searchForm.roleName = ''
  searchForm.roleKey = ''
  pagination.pageNum = 1
  fetchRoles()
}

/**
 * 分页大小改变
 */
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.pageNum = 1
  fetchRoles()
}

/**
 * 当前页码改变
 */
const handleCurrentChange = (page: number) => {
  pagination.pageNum = page
  fetchRoles()
}

/**
 * 打开新增对话框
 */
const openAddDialog = () => {
  isEditMode.value = false
  dialogTitle.value = '新增角色'
  Object.assign(form, {
    id: undefined,
    roleName: '',
    roleKey: '',
    remark: '',
    status: 1
  })
  dialogVisible.value = true
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

/**
 * 打开编辑对话框
 */
const openEditDialog = (row: RoleItem) => {
  isEditMode.value = true
  dialogTitle.value = '编辑角色'
  Object.assign(form, {...row})
  dialogVisible.value = true
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

/**
 * 关闭对话框
 */
const handleDialogClose = () => {
  dialogVisible.value = false
  formRef.value?.clearValidate()
}

/**
 * 提交表单
 */
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    submitting.value = true
    let response


    response = await addRole(form) // 修正调用方式


    if (response.code === 200) {
      ElMessage.success(form.id ? '编辑成功' : '新增成功')
      handleDialogClose()
      fetchRoles()
    } else {
      throw new Error(response.msg || (form.id ? '编辑失败' : '新增失败'))
    }
  } catch (error) {
    ElMessage.error((form.id ? '编辑失败' : '新增失败'))
  } finally {
    submitting.value = false
  }
}

/**
 * 删除角色
 */
const handleDelete = (row: RoleItem) => {
  ElMessageBox.confirm(
      `确定要删除角色 "${row.roleName}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }
  ).then(async () => {
    try {
      const response = await deleteRole(row.id) // 修正调用方式
      if (response.code === 200) {
        ElMessage.success('删除成功')
        fetchRoles()
      } else {
        throw new Error(response.msg || '删除失败')
      }
    } catch (error) {
      ElMessage.error('删除失败')
      console.error('删除角色失败:', error)
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// ========== 权限分配相关方法 ==========
/**
 * 构建树形结构
 */
const buildTree = (list: PermissionItem[]): PermissionItem[] => {
  const map: Record<number, PermissionItem> = {}
  const tree: PermissionItem[] = []

  // 初始化所有节点
  list.forEach(item => {
    map[item.id] = {...item, children: []}
  })

  // 构建树形结构
  list.forEach(item => {
    if (item.parentId && map[item.parentId]) {
      map[item.parentId].children!.push(map[item.id])
    } else {
      tree.push(map[item.id])
    }
  })

  return tree
}

/**
 * 打开分配权限对话框
 */
const openAssignPermDialog = async (role: RoleItem) => {
  selectedRole.value = role
  assignPermDialogVisible.value = true

  try {
    // 获取所有权限
    const permRes = await listPermissions() // 修正调用方式
    if (permRes.code === 200) {
      permList.value = buildTree(permRes.data)
    } else {
      throw new Error(permRes.msg || '获取权限列表失败')
    }

    // 获取角色已有权限
    const rolePermRes = await rolePerms(role.id) // 修正调用方式
    if (rolePermRes.code === 200) {
      selectedPermIds.value = rolePermRes.data.map((p: PermissionItem) => p.id)
      // 等待树渲染完成后设置选中
      nextTick(() => {
        permTreeRef.value?.setCheckedKeys(selectedPermIds.value)
      })
    } else {
      throw new Error(rolePermRes.msg || '获取角色权限失败')
    }
  } catch (error) {
    ElMessage.error('获取权限数据失败')
    console.error('获取权限数据失败:', error)
    permList.value = []
    selectedPermIds.value = []
  }
}

/**
 * 过滤权限节点
 */
const filterPermNode = (value: string, data: PermissionItem): boolean => {
  if (!value) return true
  const searchValue = value.toLowerCase()
  return data.permName.toLowerCase().includes(searchValue) ||
      (data.permKey && data.permKey.toLowerCase().includes(searchValue))
}

/**
 * 过滤权限树
 */
const filterPermTree = () => {
  permTreeRef.value?.filter(permSearch.value)
}

/**
 * 展开所有权限
 */
const expandAllPerms = () => {
  permTreeRef.value?.expandAll()
}

/**
 * 折叠所有权限
 */
const collapseAllPerms = () => {
  permTreeRef.value?.collapseAll()
}

/**
 * 关闭分配权限对话框
 */
const handleAssignPermDialogClose = () => {
  assignPermDialogVisible.value = false
  permSearch.value = ''
  permList.value = []
  selectedPermIds.value = []
}

/**
 * 分配权限
 */
const handleAssignPerms = async () => {
  if (!selectedRole.value) return

  try {
    assigning.value = true
    const checkedKeys = permTreeRef.value?.getCheckedKeys() || []

    const response = await assignPermissions({id: checkedKeys, permIds: selectedRole.value}) // 修正调用方式

    if (response.code === 200) {
      ElMessage.success('分配权限成功')
      handleAssignPermDialogClose()
    } else {
      throw new Error(response.msg || '分配权限失败')
    }
  } catch (error) {
    ElMessage.error('分配权限失败')
    console.error('分配权限失败:', error)
  } finally {
    assigning.value = false
  }
}

// ========== 生命周期 ==========
onMounted(() => {
  fetchRoles()
})
</script>
