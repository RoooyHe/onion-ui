<template>
  <div class="menu-permission-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>菜单/权限管理</span>
          <div style="display: flex; align-items: center; gap: 16px;">
            <div class="action-buttons">
              <el-button type="primary" @click="openAddDialog(1)">新增目录</el-button>
              <el-button type="primary" @click="openAddDialog(2)">新增菜单</el-button>
              <el-button type="primary" @click="openAddDialog(3)">新增按钮</el-button>
            </div>
            <el-input v-model="search" placeholder="搜索名称/标识" clearable style="width: 240px;"/>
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
          @node-click="handleNodeClick"
          @node-drop="handleNodeDrop"
          style="margin-top: 16px;"
      >
        <template #default="{ data }">
          <span>
            <el-icon v-if="data.type === 1"><Folder/></el-icon>
            <el-icon v-else-if="data.type === 2"><Menu/></el-icon>
            <el-icon v-else><CirclePlus/></el-icon>
            {{ data.permName }}
            <span v-if="data.permKey" style="color:#aaa;font-size:12px;">({{ data.permKey }})</span>
          </span>
        </template>
      </el-tree>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="400px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio :label="1">目录</el-radio>
            <el-radio :label="2">菜单</el-radio>
            <el-radio :label="3">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="名称" prop="permName">
          <el-input v-model="form.permName"/>
        </el-form-item>
        <el-form-item label="标识" prop="permKey">
          <el-input v-model="form.permKey"/>
        </el-form-item>
        <!-- 父节点选择控件，选项和校验随类型动态变化 -->
        <el-form-item label="父目录" prop="parentId">
          <el-select
              v-model="form.parentId"
              :placeholder="form.type === 1 ? '可为空，顶级目录' : '请选择父节点'"
              :clearable="form.type === 1"
              style="width: 100%"
              :disabled="parentOptions.length === 0"
          >
            <el-option
                v-for="dir in parentOptions"
                :key="dir.id"
                :label="dir.permName"
                :value="dir.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="路由" v-if="form.type === 2">
          <el-input v-model="form.path"/>
        </el-form-item>
        <el-form-item label="图标" v-if="form.type === 2">
          <el-input v-model="form.icon"/>
        </el-form-item>
        <el-form-item label="路径" v-if="form.type ===2">
          <el-input v-model="form.component"/>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="1"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {ref, reactive, onMounted, watch, computed} from 'vue'
import {ElMessage} from 'element-plus'
import {Menu, CirclePlus, Folder} from '@element-plus/icons-vue'
import request from '@/api/request'
import '@/components/common/CommonStyle.css'

const treeData = ref([])
const search = ref('')
const treeRef = ref(null)
const treeProps = {label: 'permName', children: 'children', value: 'id'}

// 所有目录（type=1）
const dirOptions = computed(() => {
  const flatten = (arr, result = []) => {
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
  const flatten = (arr, result = []) => {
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
  if (form.type === 2) {
    return dirOptions.value
  } else if (form.type === 3) {
    return menuOptions.value
  } else {
    return dirOptions.value
  }
})

const dialogVisible = ref(false)
const dialogTitle = ref('')
const form = reactive({
  id: null,
  permName: '',
  permKey: '',
  type: 1,
  parentId: null,
  path: '',
  icon: '',
  sort: 1,
  component: ''
})
const formRef = ref(null)
const rules = {
  permName: [{required: true, message: '请输入名称', trigger: 'blur'}],
  permKey: [{required: true, message: '请输入标识', trigger: 'blur'}],
  type: [{required: true, message: '请选择类型', trigger: 'change'}],
  parentId: [
    { required: computed(() => form.type === 2 || form.type === 3).value, message: '请选择父节点', trigger: 'change' }
  ]
}

const fetchTree = async () => {
  const res = await request.get('/api/v1/sys/perm/list')
  if (res.data.code === 200) {
    treeData.value = buildTree(res.data.data)
  }
}

function buildTree(list) {
  const map = {}
  list.forEach(item => {
    map[item.id] = {...item, children: []}
  })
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

onMounted(fetchTree)

watch(search, (val) => {
  treeRef.value && treeRef.value.filter(val)
})
const filterNode = (value, data) => {
  if (!value) return true
  return data.permName.includes(value) || (data.permKey && data.permKey.includes(value))
}

const openAddDialog = (type) => {
  let title = '新增'
  if (type === 1) title += '目录'
  else if (type === 2) title += '菜单'
  else title += '按钮'
  dialogTitle.value = title
  Object.assign(form, {id: null, permName: '', permKey: '', type, parentId: null, path: '', icon: '', sort: 1})
  dialogVisible.value = true
}

const handleNodeClick = (data) => {
  let title = '编辑'
  if (data.type === 1) title += '目录'
  else if (data.type === 2) title += '菜单'
  else title += '按钮'
  dialogTitle.value = title
  Object.assign(form, data)
  dialogVisible.value = true
}

const handleSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return
    await request.post('/api/v1/sys/perm/save', form)
    ElMessage.success(form.id ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    fetchTree()
  })
}

const handleNodeDrop = async (draggingNode, dropNode, type) => {
  await request.post('/api/v1/sys/perm/move', {
    id: draggingNode.data.id,
    parentId: dropNode.data.id,
    type
  })
  fetchTree()
}
</script>

<style scoped>
/* 移除与公共样式重复的部分，仅保留页面独有样式 */
</style> 