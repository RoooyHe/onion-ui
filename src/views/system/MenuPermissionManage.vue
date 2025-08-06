<template>
  <div class="menu-permission-manage">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">菜单/权限管理</span>
          <div class="header-actions">
            <div class="action-buttons">
              <el-button type="primary" @click="openAddDialog(1)" :icon="Folder">
                新增目录
              </el-button>
            </div>
            <el-input
                v-model="search"
                placeholder="搜索名称/标识"
                clearable
                style="width: 240px;"
                :prefix-icon="Search"
                @input="handleSearch"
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
          :allow-drag="allowDrag"
          @node-click="handleNodeClick"
          @node-drop="handleNodeDrop"
          class="permission-tree"
          :default-expanded-keys="defaultExpandedKeys"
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
            <div class="node-actions">
              <el-button
                  type="primary"
                  link
                  size="small"
                  @click.stop="handleAddChild(data)"
              >
                添加子级
              </el-button>
            </div>
          </div>
        </template>
      </el-tree>

      <div v-if="treeData.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无权限数据">
          <el-button type="primary" @click="openAddDialog(1)">新增目录</el-button>
        </el-empty>
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="600px"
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
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="类型" prop="type">
              <el-radio-group
                  v-model="form.type"
                  @change="handleTypeChange"
                  :disabled="isEditMode || isAddingChild"
              >
                <el-radio :label="1">目录</el-radio>
                <el-radio :label="2">菜单</el-radio>
                <el-radio :label="3">按钮</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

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
              :disabled="isEditMode"
          />
        </el-form-item>

        <!-- 父节点显示框（添加子级时固定显示） -->
        <template v-if="isAddingChild">
          <el-form-item label="父节点">
            <el-input
                :value="parentDisplayName"
                disabled
                placeholder="父节点信息"
            />
            <input type="hidden" v-model="form.parentId" /> <!-- 隐藏的parentId输入框用于表单验证 -->
          </el-form-item>
        </template>

        <!-- 父节点选择器（正常情况） -->
        <el-form-item
            v-else
            label="父节点"
            prop="parentId"
            :required="form.type !== 1"
        >
          <el-cascader
              v-model="form.parentId"
              :options="cascaderOptions"
              :props="cascaderProps"
              :placeholder="getParentPlaceholder()"
              style="width: 100%"
              clearable
              filterable
          />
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

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="菜单图标" prop="icon">
                <el-input
                    v-model="form.icon"
                    placeholder="请输入图标名称，如：User"
                />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="排序" prop="sort">
                <el-input-number
                    v-model="form.sort"
                    :min="0"
                    :max="999"
                    controls-position="right"
                    style="width: 100%;"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <template v-else>
          <el-form-item label="排序" prop="sort">
            <el-input-number
                v-model="form.sort"
                :min="0"
                :max="999"
                controls-position="right"
                style="width: 100%;"
            />
          </el-form-item>
        </template>

        <!-- 按钮特有字段 -->
        <template v-if="form.type === 3">
          <el-form-item label="权限描述" prop="description">
            <el-input
                v-model="form.description"
                type="textarea"
                :rows="2"
                placeholder="请输入权限描述"
                maxlength="200"
                show-word-limit
            />
          </el-form-item>
        </template>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleDialogClose">取消</el-button>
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
import {computed, nextTick, onMounted, reactive, ref} from 'vue'
import {ElForm, ElMessage, ElMessageBox, type FormInstance, type FormRules} from 'element-plus'
import {CirclePlus, Document, Folder, Menu, Search} from '@element-plus/icons-vue'
import {deletePermission, listPermissions, movePermission, savePermission, treePermissions} from '@/api/system/premission'
import type {PermissionForm, PermissionItem} from '@/types/system/permission'

// ========== 类型定义 ==========
interface CascaderOption {
  value: number
  label: string
  children?: CascaderOption[]
}

// ========== 响应式数据 ==========
const treeData = ref<PermissionItem[]>([])
const search = ref('')
const treeRef = ref()
const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref<FormInstance>()
const defaultExpandedKeys = ref<number[]>([])
const isEditMode = ref(false)
const isAddingChild = ref(false) // 新增：标识是否为添加子级模式
const parentDisplayName = ref('') // 新增：父节点显示名称

// ========== 树配置 ==========
const treeProps = {
  label: 'permName',
  children: 'children',
  value: 'id'
}

// ========== 级联选择器配置 ==========
const cascaderProps = {
  value: 'value',
  label: 'label',
  children: 'children',
  checkStrictly: true,
  emitPath: false,
  expandTrigger: 'hover'
}

// ========== 表单数据 ==========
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
  status: 1,
  description: ''
})

// ========== 级联选项 ==========
const cascaderOptions = computed<CascaderOption[]>(() => {
  // 排除当前节点及其子节点，防止循环引用
  const excludeCurrentNode = (items: PermissionItem[]): PermissionItem[] => {
    if (!form.id) return items; // 如果是新增，不需要排除

    return items.filter(item => {
      // 排除当前节点
      if (item.id === form.id) return false;

      // 递归处理子节点
      if (item.children && item.children.length > 0) {
        item.children = excludeCurrentNode(item.children);
      }

      return true;
    });
  };

  const buildOptions = (items: PermissionItem[]): CascaderOption[] => {
    return items.map(item => {
      const option: CascaderOption = {
        value: item.id!,
        label: `${item.permName} (${getTypeLabel(item.type!)})`
      }

      if (item.children && item.children.length > 0) {
        option.children = buildOptions(item.children)
      }

      return option
    })
  }

  // 先排除当前节点及其子节点
  const excludedData = excludeCurrentNode([...treeData.value]);

  // 根据类型过滤可选的父节点
  const filteredData = filterParentOptions(excludedData, form.type);

  // 构建级联选择器选项
  const options = buildOptions(filteredData);

  return options;
})

// ========== 过滤父节点选项 ==========
const filterParentOptions = (data: PermissionItem[], type: number): PermissionItem[] => {
  // 递归处理子节点
  const processChildren = (items: PermissionItem[], allowedType: number): PermissionItem[] => {
    return items
        .filter(item => item.type === allowedType)
        .map(item => {
          // 创建一个新对象，避免修改原始数据
          const newItem = { ...item };

          // 如果有子节点，递归处理
          if (newItem.children && newItem.children.length > 0) {
            newItem.children = processChildren(newItem.children, allowedType);
          }

          return newItem;
        });
  };

  let allowedType: number;

  if (type === 1) {
    // 目录的父节点只能是其他目录
    allowedType = 1;
  } else if (type === 2) {
    // 菜单的父节点只能是目录
    allowedType = 1;
  } else {
    // 按钮的父节点可以是菜单
    allowedType = 2;
  }

  // 处理顶层节点
  return processChildren(data, allowedType);
}

// ========== 表单校验规则 ==========
const rules = computed<FormRules>(() => ({
  permName: [
    {required: true, message: '请输入权限名称', trigger: 'blur'},
    {min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur'}
  ],
  permKey: [
    {required: true, message: '请输入权限标识', trigger: 'blur'},
    {pattern: /^[a-zA-Z_:@/]+$/, message: '只能包含字母、下划线、冒号、@和/', trigger: 'blur'}
  ],
  type: [
    {required: true, message: '请选择类型', trigger: 'change'}
  ],
  parentId: form.type !== 1 && !isAddingChild.value ? [
    {required: true, message: '请选择父节点', trigger: 'change'}
  ] : [],
  path: form.type === 2 ? [
    {required: true, message: '请输入路由路径', trigger: 'blur'},
    {pattern: /^\/[a-zA-Z0-9_/-]*$/, message: '路径必须以/开头', trigger: 'blur'}
  ] : [],
  component: form.type === 2 ? [
    {required: true, message: '请输入组件路径', trigger: 'blur'}
  ] : []
}))

// ========== 获取类型标签 ==========
const getTypeLabel = (type: number): string => {
  const typeMap: Record<number, string> = {
    1: '目录',
    2: '菜单',
    3: '按钮'
  }
  return typeMap[type] || '未知'
}

// ========== 获取标签类型 ==========
const getTagType = (type: number): 'primary' | 'success' | 'warning' | '' => {
  const typeMap: Record<number, 'primary' | 'success' | 'warning' | ''> = {
    1: 'primary',
    2: 'success',
    3: 'warning'
  }
  return typeMap[type] || ''
}

// ========== 获取图标组件 ==========
const getIconComponent = (type: number) => {
  const iconMap: Record<number, any> = {
    1: Folder,
    2: Menu,
    3: CirclePlus
  }
  return iconMap[type] || Document
}

// ========== 获取图标类名 ==========
const getIconClass = (type: number): string => {
  const classMap: Record<number, string> = {
    1: 'directory-icon',
    2: 'menu-icon',
    3: 'button-icon'
  }
  return classMap[type] || ''
}

// ========== 获取父节点占位符 ==========
const getParentPlaceholder = (): string => {
  if (form.type === 1) {
    return '可为空，顶级目录'
  } else if (form.type === 2) {
    return '请选择父目录'
  } else {
    return '请选择父菜单'
  }
}

// ========== 构建树形结构 ==========
const buildTree = (list: PermissionItem[]): PermissionItem[] => {
  const map: Record<number, PermissionItem> = {}
  const tree: PermissionItem[] = []
  const roots: number[] = []

  // 初始化所有节点
  list.forEach(item => {
    map[item.id!] = {...item, children: item.children || []}
    if (!item.parentId) {
      roots.push(item.id!)
    }
  })

  // 构建树形结构
  list.forEach(item => {
    if (item.parentId && map[item.parentId]) {
      map[item.parentId].children!.push(map[item.id!])
    } else if (!item.parentId) {
      tree.push(map[item.id!])
    }
  })

  return tree
}

// ========== 获取权限列表 ==========
const fetchTree = async () => {
  loading.value = true
  try {
    const response = await treePermissions()
    if (response.code === 200) {
      treeData.value = response.data
      console.log('权限树数据:', treeData.value)
      defaultExpandedKeys.value = treeData.value.map(item => item.id!).slice(0, 3)
    } else {
      ElMessage.error(response.msg || '获取权限列表失败')
      treeData.value = []
    }
  } catch (error) {
    ElMessage.error('获取权限列表失败')
    treeData.value = []
  } finally {
    loading.value = false
  }
}

// ========== 搜索过滤 ==========
const filterNode = (value: string, data: PermissionItem): boolean => {
  if (!value) return true
  const searchValue = value.toLowerCase()
  return data.permName.toLowerCase().includes(searchValue) ||
      (data.permKey && data.permKey.toLowerCase().includes(searchValue))
}

// ========== 处理搜索 ==========
const handleSearch = () => {
  nextTick(() => {
    treeRef.value?.filter(search.value)
  })
}

// ========== 拖拽控制 ==========
const allowDrop = (draggingNode: any, dropNode: any, type: string): boolean => {
  const dragType = draggingNode.data.type
  const dropType = dropNode.data.type

  // 不允许拖拽到自己内部
  if (type === 'inner' && draggingNode.data.id === dropNode.data.id) {
    return false
  }

  // 目录只能拖到目录上或作为根节点
  if (dragType === 1) {
    if (type === 'inner') {
      return dropType === 1
    }
    return dropType === 1 || dropType === undefined
  }

  // 菜单只能拖到目录上
  if (dragType === 2) {
    if (type === 'inner') {
      return false
    }
    return dropType === 1
  }

  // 按钮只能拖到菜单上
  if (dragType === 3) {
    if (type === 'inner') {
      return false
    }
    return dropType === 2
  }

  return false
}

// ========== 允许拖拽 ==========
const allowDrag = (node: any): boolean => {
  // 禁止拖拽根目录
  return node.level > 1 || node.data.parentId !== undefined
}

// ========== 查找父节点信息 ==========
const findParentNode = (parentId: number, nodes: PermissionItem[]): PermissionItem | null => {
  for (const node of nodes) {
    if (node.id === parentId) {
      return node
    }
    if (node.children && node.children.length > 0) {
      const found = findParentNode(parentId, node.children)
      if (found) return found
    }
  }
  return null
}

// ========== 打开新增对话框 ==========
const openAddDialog = (type: number, parentId?: number, parentName?: string) => {
  const titles: Record<number, string> = {
    1: '新增目录',
    2: '新增菜单',
    3: '新增按钮'
  }

  // 重置表单
  Object.assign(form, {
    id: undefined,
    permName: '',
    permKey: '',
    type,
    parentId: parentId,
    path: '',
    icon: '',
    sort: 1,
    component: '',
    status: 1,
    description: ''
  })

  isEditMode.value = false
  isAddingChild.value = !!parentId && type !== 1 // 如果有parentId且不是目录，则为添加子级模式

  // 设置父节点显示名称
  if (parentId && parentName) {
    parentDisplayName.value = parentName
  } else if (parentId) {
    // 根据parentId查找父节点名称
    const parentNode = findParentNode(parentId, treeData.value)
    parentDisplayName.value = parentNode ? `${parentNode.permName} (${getTypeLabel(parentNode.type!)})` : '未知父节点'
  }

  dialogTitle.value = titles[type]
  dialogVisible.value = true
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

// ========== 添加子级 ==========
const handleAddChild = (data: PermissionItem) => {
  let type = 1
  if (data.type === 1) {
    type = 2 // 目录添加菜单
  } else if (data.type === 2) {
    type = 3 // 菜单添加按钮
  } else {
    ElMessage.warning('按钮不能添加子级')
    return
  }

  // 传入父节点ID和名称
  openAddDialog(type, data.id, `${data.permName} (${getTypeLabel(data.type)})`)
}

// ========== 处理类型变化 ==========
const handleTypeChange = (type: number) => {
  // 当类型变化时，重置相关字段
  form.parentId = undefined
  if (type !== 2) {
    form.path = ''
    form.component = ''
    form.icon = ''
  }
}

// ========== 节点点击事件 ==========
const handleNodeClick = (data: PermissionItem) => {
  const titles: Record<number, string> = {
    1: '编辑目录',
    2: '编辑菜单',
    3: '编辑按钮'
  }

  Object.assign(form, {...data})
  isEditMode.value = true
  isAddingChild.value = false // 编辑模式下关闭添加子级模式
  dialogTitle.value = titles[data.type!] || '编辑权限'
  dialogVisible.value = true
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

// ========== 提交表单 ==========
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    submitting.value = true

    const response = await savePermission(form)
    if (response.code === 200) {
      ElMessage.success(form.id ? '编辑成功' : '新增成功')
      handleDialogClose()
      await fetchTree()
    } else {
      ElMessage.error(response.msg || (form.id ? '编辑失败' : '新增失败'))
    }
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    submitting.value = false
  }
}

// ========== 处理对话框关闭 ==========
const handleDialogClose = () => {
  dialogVisible.value = false
  isAddingChild.value = false // 关闭添加子级模式
  parentDisplayName.value = '' // 清空父节点显示名称
  formRef.value?.resetFields()
}

// ========== 删除权限 ==========
const handleDelete = async (data: PermissionItem) => {
  try {
    await ElMessageBox.confirm(
        `确定删除权限 "${data.permName}" 吗？此操作不可恢复！`,
        '删除确认',
        {
          type: 'warning',
          confirmButtonText: '确定',
          cancelButtonText: '取消'
        }
    )

    const response = await deletePermission(data.id!)
    if (response.code === 200) {
      ElMessage.success('删除成功')
      await fetchTree()
    } else {
      ElMessage.error(response.msg || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// ========== 节点拖拽事件 ==========
const handleNodeDrop = async (draggingNode: any, dropNode: any, dropType: string) => {
  try {
    let parentId: number | undefined
    if (dropType === 'inner') {
      parentId = dropNode.data.id
    } else if (dropNode.data.parentId) {
      parentId = dropNode.data.parentId
    } else {
      parentId = undefined // 作为根节点
    }

    const response = await movePermission({
      id: draggingNode.data.id,
      parentId: parentId,
      dropType: dropType
    })

    if (response.code === 200) {
      ElMessage.success('移动成功')
      await fetchTree()
    } else {
      ElMessage.error(response.msg || '移动失败')
      await fetchTree()
    }
  } catch (error) {
    ElMessage.error('移动失败')
    await fetchTree()
  }
}

// ========== 初始化 ==========
onMounted(() => {
  fetchTree()
})
</script>

<style scoped lang="scss">
.menu-permission-manage {
  padding: 20px;
  height: 100%;

  .main-card {
    height: calc(100vh - 120px);
    display: flex;
    flex-direction: column;

    :deep(.el-card__body) {
      flex: 1;
      overflow: auto;
    }
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .card-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
    }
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
    padding: 6px 0;
    width: 100%;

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
      flex: 1;
    }

    .node-key {
      color: #909399;
      font-size: 12px;
      margin-left: 4px;
    }

    .node-type {
      margin-left: 8px;
    }

    .node-actions {
      opacity: 0;
      transition: opacity 0.2s;
      margin-left: 8px;
    }
  }

  .tree-node:hover {
    .node-actions {
      opacity: 1;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }

  .empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 300px;
  }

  :deep(.el-dialog__body) {
    padding: 20px;
  }

  :deep(.el-tree-node__content) {
    height: auto;
    padding: 4px 0;
  }

  :deep(.el-tree-node__label) {
    flex: 1;
  }

  :deep(.el-cascader) {
    .el-input__wrapper {
      background-color: var(--el-fill-color-blank, #fff);
      border: 1px solid var(--el-border-color, #dcdfe6);
      box-shadow: 0 0 0 1px transparent;
      padding: 1px 11px;

      &:hover {
        border-color: var(--el-border-color-hover, #c0c4cc);
      }

      &.is-focus {
        border-color: var(--el-color-primary, #409eff);
        box-shadow: 0 0 0 1px var(--el-color-primary-light-5, rgba(64, 158, 255, 0.2));
      }
    }

    .el-input__inner {
      color: var(--el-text-color-primary, #303133);
      height: 32px;
      line-height: 32px;
    }
  }

  @media (max-width: 768px) {
    padding: 12px;

    .card-header {
      flex-direction: column;
      gap: 12px;
      align-items: stretch;
    }

    .header-actions {
      flex-direction: column;
      gap: 12px;
    }

    .action-buttons {
      flex-wrap: wrap;
      justify-content: center;
    }
  }
}
</style>
