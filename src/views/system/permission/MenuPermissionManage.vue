<template>
  <div class="menu-permission-manage">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <span>菜单/权限管理</span>
          <div class="header-actions">
            <div class="action-buttons">
              <el-button type="primary" @click="openAddDialog(1)" icon="Folder">
                新增目录
              </el-button>
              <el-button type="primary" @click="openAddDialog(2)" icon="Menu">
                新增菜单
              </el-button>
              <el-button type="primary" @click="openAddDialog(3)" icon="CirclePlus">
                新增按钮
              </el-button>
            </div>
            <el-input
                v-model="search"
                placeholder="搜索名称/标识"
                clearable
                style="width: 240px;"
                prefix-icon="Search"
            />
          </div>
        </div>
      </template>

      <el-tree
          ref="treeRef"
          :data="treeData"
          node-key="id"
          :props="treeProps"
          :filter-node-method="filterNode"
          highlight-current
          draggable
          :allow-drop="allowDrop"
          @node-click="handleNodeClick"
          @node-drop="handleNodeDrop"
          class="permission-tree"
      >
        <template #default="{ node, data }">
          <div class="tree-node">
            <el-icon class="node-icon" :class="getIconClass(data.type)">
              <component :is="getIconComponent(data.type)"/>
            </el-icon>
            <span class="node-label">{{ data.permName }}</span>
            <span v-if="data.permKey" class="node-key">({{ data.permKey }})</span>
            <el-tag
                :type="getTagType(data.type)"
                size="small"
                class="node-type"
            >
              {{ getTypeLabel(data.type) }}
            </el-tag>
          </div>
        </template>
      </el-tree>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="500px"
        :close-on-click-modal="false"
    >
      <el-form
          :model="form"
          :rules="rules"
          ref="formRef"
          label-width="100px"
          @submit.prevent="handleSubmit"
      >
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type" @change="handleTypeChange">
            <el-radio :label="1">目录</el-radio>
            <el-radio :label="2">菜单</el-radio>
            <el-radio :label="3">按钮</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="名称" prop="permName">
          <el-input
              v-model="form.permName"
              placeholder="请输入权限名称"
              maxlength="50"
              show-word-limit
          />
        </el-form-item>

        <el-form-item label="标识" prop="permKey">
          <el-input
              v-model="form.permKey"
              placeholder="请输入权限标识（唯一）"
              maxlength="100"
          />
        </el-form-item>

        <!-- 父节点选择控件 -->
        <el-form-item
            label="父节点"
            prop="parentId"
            :required="form.type !== 1"
        >
          <el-select
              v-model="form.parentId"
              :placeholder="getParentPlaceholder()"
              :clearable="form.type === 1"
              style="width: 100%"
              :disabled="parentOptions.length === 0 && form.type !== 1"
          >
            <el-option
                v-for="item in parentOptions"
                :key="item.id"
                :label="item.permName"
                :value="item.id"
            />
          </el-select>
        </el-form-item>

        <!-- 菜单特有字段 -->
        <template v-if="form.type === 2">
          <el-form-item label="路由路径" prop="path">
            <el-input
                v-model="form.path"
                placeholder="请输入路由路径，如：/system/user"
            />
          </el-form-item>

          <el-form-item label="组件路径" prop="component">
            <el-input
                v-model="form.component"
                placeholder="请输入组件路径，如：system/user/index"
            />
          </el-form-item>

          <el-form-item label="菜单图标" prop="icon">
            <el-input
                v-model="form.icon"
                placeholder="请输入图标名称，如：User"
            />
          </el-form-item>
        </template>

        <el-form-item label="排序" prop="sort">
          <el-input-number
              v-model="form.sort"
              :min="0"
              :max="999"
              controls-position="right"
              style="width: 100%;"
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
        <div class="dialog-footer">
          <el-button @click="cancelDialog">取消</el-button>
          <el-button
              type="primary"
              @click="handleSubmit"
              :loading="submitting"
          >
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {computed, getCurrentInstance, onMounted, reactive, ref, watch} from 'vue'
import {ElForm, ElMessage} from 'element-plus'
import {CirclePlus, Document, Folder, Menu} from '@element-plus/icons-vue'
import {listPermissions, movePermission, savePermission} from '@api/system/premission.ts'
import type {PermissionForm, PermissionItem} from '../../../types/system/permission.ts'

// 类型定义
interface FormInstance extends InstanceType<typeof ElForm> {
  validate: (callback?: (valid: boolean) => void) => Promise<boolean>
}

// 全局属性
const {proxy} = getCurrentInstance() as any

// 响应式数据
const treeData = ref<PermissionItem[]>([])
const search = ref('')
const treeRef = ref()
const submitting = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref<FormInstance>()

// 树配置
const treeProps = {
  label: 'permName',
  children: 'children',
  value: 'id'
}

// 表单数据
const form = reactive<PermissionForm>({
  id: undefined,
  permName: '',
  permKey: '',
  type: 1,
  parentId: undefined,
  path: '',
  icon: '',
  sort: 1,
  component: '',
  status: 1
})

// 表单校验规则
const rules = computed(() => ({
  permName: [
    {required: true, message: '请输入权限名称', trigger: 'blur'},
    {min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur'}
  ],
  permKey: [
    {required: true, message: '请输入权限标识', trigger: 'blur'},
    {pattern: /^[a-zA-Z_:]+$/, message: '只能包含字母、下划线和冒号', trigger: 'blur'}
  ],
  type: [
    {required: true, message: '请选择类型', trigger: 'change'}
  ],
  parentId: [
    {
      required: form.type !== 1,
      message: '请选择父节点',
      trigger: 'change'
    }
  ],
  path: form.type === 2 ? [
    {required: true, message: '请输入路由路径', trigger: 'blur'}
  ] : [],
  component: form.type === 2 ? [
    {required: true, message: '请输入组件路径', trigger: 'blur'}
  ] : []
}))

// 所有目录（type=1）
const dirOptions = computed(() => {
  const flatten = (arr: PermissionItem[], result: PermissionItem[] = []): PermissionItem[] => {
    arr.forEach(item => {
      if (item.type === 1) result.push(item)
      if (item.children && item.children.length) flatten(item.children, result)
    })
    return result
  }
  return flatten(treeData.value)
})

// 所有菜单（type=2）
const menuOptions = computed(() => {
  const flatten = (arr: PermissionItem[], result: PermissionItem[] = []): PermissionItem[] => {
    arr.forEach(item => {
      if (item.type === 2) result.push(item)
      if (item.children && item.children.length) flatten(item.children, result)
    })
    return result
  }
  return flatten(treeData.value)
})

// 动态父节点选项
const parentOptions = computed(() => {
  if (form.type === 1) {
    // 目录的父节点只能是其他目录
    return dirOptions.value
  } else if (form.type === 2) {
    // 菜单的父节点只能是目录
    return dirOptions.value
  } else {
    // 按钮的父节点可以是菜单
    return menuOptions.value
  }
})

// 获取类型标签
const getTypeLabel = (type: number): string => {
  const typeMap: Record<number, string> = {
    1: '目录',
    2: '菜单',
    3: '按钮'
  }
  return typeMap[type] || '未知'
}

// 获取标签类型
const getTagType = (type: number): 'primary' | 'success' | 'warning' | '' => {
  const typeMap: Record<number, 'primary' | 'success' | 'warning' | ''> = {
    1: 'primary',
    2: 'success',
    3: ''
  }
  return typeMap[type] || ''
}

// 获取图标组件
const getIconComponent = (type: number) => {
  const iconMap: Record<number, any> = {
    1: Folder,
    2: Menu,
    3: CirclePlus
  }
  return iconMap[type] || Document
}

// 获取图标类名
const getIconClass = (type: number): string => {
  const classMap: Record<number, string> = {
    1: 'directory-icon',
    2: 'menu-icon',
    3: 'button-icon'
  }
  return classMap[type] || ''
}

// 获取父节点占位符
const getParentPlaceholder = (): string => {
  if (form.type === 1) {
    return '可为空，顶级目录'
  } else if (form.type === 2) {
    return '请选择父目录'
  } else {
    return '请选择父菜单'
  }
}

// 构建树形结构
const buildTree = (list: PermissionItem[]): PermissionItem[] => {
  const map: Record<number, PermissionItem> = {}
  const tree: PermissionItem[] = []

  // 初始化所有节点
  list.forEach(item => {
    map[item.id!] = {...item, children: []}
  })

  // 构建树形结构
  list.forEach(item => {
    if (item.parentId && map[item.parentId]) {
      map[item.parentId].children!.push(map[item.id!])
    } else {
      tree.push(map[item.id!])
    }
  })

  return tree
}

// 获取权限列表
const fetchTree = async () => {
  try {
    const response = await listPermissions()
    if (response.code === 200) {
      treeData.value = buildTree(response.data)
    } else {
      ElMessage.error(response.msg || '获取权限列表失败')
    }
  } catch (error) {
    ElMessage.error('获取权限列表失败')
  }
}

// 搜索过滤
const filterNode = (value: string, data: PermissionItem): boolean => {
  if (!value) return true
  return data.permName.includes(value) ||
      (data.permKey && data.permKey.includes(value))
}

// 搜索监听
watch(search, (val) => {
  treeRef.value?.filter(val)
})

// 拖拽控制
const allowDrop = (draggingNode: any, dropNode: any, type: string): boolean => {
  const dragType = draggingNode.data.type
  const dropType = dropNode.data.type

  // 目录只能拖到目录上或作为根节点
  if (dragType === 1) {
    return dropType === 1 && type !== 'inner'
  }

  // 菜单只能拖到目录上
  if (dragType === 2) {
    return dropType === 1
  }

  // 按钮只能拖到菜单上
  if (dragType === 3) {
    return dropType === 2
  }

  return true
}

// 打开新增对话框
const openAddDialog = (type: number) => {
  const titles: Record<number, string> = {
    1: '新增目录',
    2: '新增菜单',
    3: '新增按钮'
  }

  Object.assign(form, {
    id: undefined,
    permName: '',
    permKey: '',
    type,
    parentId: undefined,
    path: '',
    icon: '',
    sort: 1,
    component: '',
    status: 1
  })

  dialogTitle.value = titles[type]
  dialogVisible.value = true
}

// 处理类型变化
const handleTypeChange = (type: number) => {
  // 当类型变化时，重置相关字段
  form.parentId = undefined
  if (type !== 2) {
    form.path = ''
    form.component = ''
    form.icon = ''
  }
}

// 节点点击事件
const handleNodeClick = (data: PermissionItem) => {
  const titles: Record<number, string> = {
    1: '编辑目录',
    2: '编辑菜单',
    3: '编辑按钮'
  }

  Object.assign(form, {...data})
  dialogTitle.value = titles[data.type!] || '编辑权限'
  dialogVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    submitting.value = true

    const response = await savePermission(form)
    if (response.code === 200) {
      ElMessage.success(form.id ? '编辑成功' : '新增成功')
      dialogVisible.value = false
      await fetchTree()
    } else {
      ElMessage.error(response.msg || '操作失败')
    }
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    submitting.value = false
  }
}

// 取消对话框
const cancelDialog = () => {
  dialogVisible.value = false
  formRef.value?.resetFields()
}

// 节点拖拽事件
const handleNodeDrop = async (draggingNode: any, dropNode: any, dropType: string) => {
  try {
    const response = await movePermission({
      id: draggingNode.data.id,
      parentId: dropType === 'inner' ? dropNode.data.id : dropNode.data.parentId,
      dropType
    })

    if (response.code === 200) {
      ElMessage.success('移动成功')
      await fetchTree()
    } else {
      ElMessage.error(response.msg || '移动失败')
      await fetchTree() // 失败时重新加载，保持数据一致性
    }
  } catch (error) {
    ElMessage.error('移动失败')
    await fetchTree() // 失败时重新加载，保持数据一致性
  }
}

// 初始化
onMounted(() => {
  fetchTree()
})
</script>

<style scoped>
.menu-permission-manage {
  padding: 20px;
}

.main-card {
  min-height: calc(100vh - 120px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.permission-tree {
  margin-top: 16px;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
}

.node-icon {
  font-size: 16px;
  margin-right: 4px;
}

.directory-icon {
  color: #409eff;
}

.menu-icon {
  color: #67c23a;
}

.button-icon {
  color: #e6a23c;
}

.node-label {
  font-weight: 500;
}

.node-key {
  color: #909399;
  font-size: 12px;
  margin-left: 4px;
}

.node-type {
  margin-left: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-tree-node__content) {
  height: auto;
  padding: 8px 0;
}
</style>
