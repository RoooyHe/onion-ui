<template>
  <div class="auto-advertising">
    <el-card class="card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">自动化广告管理</span>
          </div>
          <div class="header-right">
            <el-button
                type="success"
                @click="openDialog()"
                :icon="Plus"
            >创建自动化
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form
          :model="searchForm"
          inline
          label-width="auto"
          class="search-form"
      >
        <el-form-item label="广告名称">
          <el-input
              v-model="searchForm.adName"
              placeholder="请输入广告名称"
              clearable
          />
        </el-form-item>
        <el-form-item label="活动名称">
          <el-input
              v-model="searchForm.campaignName"
              placeholder="请输入活动名称"
              clearable
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
          >
            <el-option label="启用" :value="true"/>
            <el-option label="禁用" :value="false"/>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchList()">查询</el-button>
          <el-button @click="resetSearch()">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          stripe
          style="width: 100%"
          v-loading="loading"
      >
        <el-table-column prop="vendorId" label="供应商ID" width="120"/>
        <el-table-column prop="campaignName" label="活动名称" width="150"/>
        <el-table-column prop="adName" label="广告名称" width="150"/>
        <el-table-column prop="startTime" label="开始时间" width="150"/>
        <el-table-column prop="endTime" label="结束时间" width="150"/>
        <el-table-column prop="budget" label="预算" width="100">
          <template #default="{ row }">
            ¥{{ row.budget }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status ? 'success' : 'danger'">
              {{ row.status ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="150"/>
        <el-table-column prop="updateTime" label="更新时间" width="150"/>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
                size="small"
                type="primary"
                @click="openDialog('edit', row)"
            >编辑
            </el-button>
            <el-button
                size="small"
                type="danger"
                @click="deleteItem(row.id)"
            >删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
          v-model:current-page="pagination.pageNum"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="sizes, prev, pager, next, total, jumper"
          @size-change="fetchList()"
          @current-change="fetchList()"
          class="pagination"
      />

      <!-- 添加/编辑对话框 -->
      <el-dialog
          v-model="dialog.visible"
          :title="dialog.title"
          width="50%"
      >
        <el-form
            :model="dialog.form"
            :rules="dialog.rules"
            ref="dialogFormRef"
            label-width="100px"
        >
          <el-form-item label="供应商ID" prop="vendorId">
            <el-input
                v-model="dialog.form.vendorId"
                :disabled="dialog.type === 'edit'"
                placeholder="请输入供应商ID"
            />
          </el-form-item>
          <el-form-item label="活动名称" prop="campaignName">
            <el-input
                v-model="dialog.form.campaignName"
                placeholder="请输入活动名称"
            />
          </el-form-item>
          <el-form-item label="广告名称" prop="adName">
            <el-input
                v-model="dialog.form.adName"
                placeholder="请输入广告名称"
            />
          </el-form-item>
          <el-form-item label="开始时间" prop="startTime">
            <el-date-picker
                v-model="dialog.form.startTime"
                type="datetime"
                placeholder="选择开始时间"
                value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
          <el-form-item label="结束时间" prop="endTime">
            <el-date-picker
                v-model="dialog.form.endTime"
                type="datetime"
                placeholder="选择结束时间"
                value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
          <el-form-item label="预算" prop="budget">
            <el-input-number
                v-model="dialog.form.budget"
                :min="0"
                :precision="2"
                placeholder="请输入预算"
            />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-switch
                v-model="dialog.form.status"
                active-text="启用"
                inactive-text="禁用"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" @click="confirmDialog()">确定</el-button>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { DataLine, Plus } from '@element-plus/icons-vue'
import type { AutoAdvertising } from '@/types/ad/AutoAdvertising'
import { 
  createAutoAdvertising, 
  updateAutoAdvertising, 
  autoAdvertisingPage, 
  deleteAutoAdvertising 
} from '@/api/ad/autoAd'

// 搜索表单
const searchForm = reactive({
  adName: '',
  campaignName: '',
  status: null as boolean | null
})

// 分页信息
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref<AutoAdvertising[]>([])
const loading = ref(false)

// 对话框状态
const dialog = reactive({
  visible: false,
  title: '创建自动化广告',
  type: 'add' as 'add' | 'edit',
  form: {
    id: '',
    vendorId: '',
    campaignName: '',
    adName: '',
    startTime: '',
    endTime: '',
    budget: 0,
    status: true
  } as AutoAdvertising,
  rules: {
    vendorId: [
      { required: true, message: '请输入供应商ID', trigger: 'blur' }
    ],
    campaignName: [
      { required: true, message: '请输入活动名称', trigger: 'blur' }
    ],
    adName: [
      { required: true, message: '请输入广告名称', trigger: 'blur' }
    ],
    budget: [
      { required: true, message: '请输入预算', trigger: 'blur' },
      { type: 'number', min: 0, message: '预算必须大于等于0', trigger: 'blur' }
    ]
  }
})

const dialogFormRef = ref()

// 获取列表数据
const fetchList = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize
    }
    const response = await autoAdvertisingPage(params)
    if (response.code === 200) {
      tableData.value = response.data.list
      pagination.total = response.data.total
    } else {
      ElMessage.error(response.msg || '获取数据失败')
    }
  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.adName = ''
  searchForm.campaignName = ''
  searchForm.status = null
  pagination.pageNum = 1
  fetchList()
}

// 打开对话框
const openDialog = (type: 'add' | 'edit' = 'add', row?: AutoAdvertising) => {
  dialog.type = type
  if (type === 'edit' && row) {
    dialog.title = '编辑自动化广告'
    dialog.form = { ...row }
  } else {
    dialog.title = '创建自动化广告'
    dialog.form = {
      id: '',
      vendorId: '',
      campaignName: '',
      adName: '',
      startTime: '',
      endTime: '',
      budget: 0,
      status: true
    }
  }
  dialog.visible = true
}

// 确认对话框
const confirmDialog = async () => {
  await dialogFormRef.value.validate()
  
  try {
    if (dialog.type === 'add') {
      await createAutoAdvertising(dialog.form)
      ElMessage.success('创建成功')
    } else {
      await updateAutoAdvertising(dialog.form)
      ElMessage.success('更新成功')
    }
    dialog.visible = false
    fetchList()
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败')
  }
}

// 删除项目
const deleteItem = async (id: string) => {
  try {
    await ElMessageBox.confirm('确认删除这条数据吗？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteAutoAdvertising(id)
    ElMessage.success('删除成功')
    fetchList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 初始化数据
onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.card {
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-icon {
  margin-right: 8px;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>