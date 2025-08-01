<template>
  <div class="category-module">
    <el-card>
      <!-- 卡片头部 -->
      <template #header>
        <div class="card-header">
          <span>分类数据管理</span>
          <div class="action-buttons">
            <el-button type="primary" @click="handleAdd">新增分类</el-button>
            <el-button type="danger" :disabled="!selectedRows.length" @click="handleBatchDelete">批量删除</el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="分类ID">
            <el-input v-model="searchForm.categoryId" placeholder="请输入分类ID" clearable/>
          </el-form-item>

          <el-form-item label="分类路径">
            <el-input v-model="searchForm.categoryPath" placeholder="请输入分类路径" clearable/>
          </el-form-item>

          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="启用" :value="true"/>
              <el-option label="禁用" :value="false"/>
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        height="500px"
        style="width: 100%; margin-top: 20px;"
        @selection-change="handleSelectionChange"
        @sort-change="handleSortChange"
        border
        stripe
      >
        <el-table-column type="selection" width="55"/>
        <el-table-column prop="categoryId" label="分类ID" width="180" sortable="custom"/>
        <el-table-column prop="categoryPath" label="分类路径" min-width="200" show-overflow-tooltip sortable="custom"/>
        <el-table-column prop="status" label="状态" width="100" sortable="custom">
          <template #default="scope">
            <el-tag :type="scope.row.status ? 'success' : 'danger'">
              {{ scope.row.status ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" sortable="custom"/>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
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
          style="width: 100%;"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="showDialog"
      :title="dialogTitle"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="formData" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="分类ID" prop="categoryId">
          <el-input v-model="formData.categoryId" placeholder="请输入分类ID"/>
        </el-form-item>
        <el-form-item label="分类路径" prop="categoryPath">
          <el-input v-model="formData.categoryPath" placeholder="请输入分类路径"/>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showDialog = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitting">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@utils/request.ts'

// 响应式数据
const searchForm = reactive({
  categoryId: '',
  categoryPath: '',
  status: null
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref([])
const loading = ref(false)
const selectedRows = ref([])
const showDialog = ref(false)
const dialogTitle = ref('新增分类')
const formData = reactive({
  id: null,
  categoryId: '',
  categoryPath: '',
  status: true
})
const formRef = ref(null)
const submitting = ref(false)
const sortBy = ref(undefined)
const sortOrder = ref(undefined)

// 表单验证规则
const rules = {
  categoryId: [
    { required: true, message: '请输入分类ID', trigger: 'blur' }
  ],
  categoryPath: [
    { required: true, message: '请输入分类路径', trigger: 'blur' }
  ]
}

// 方法
const searchData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      sortBy: sortBy.value,
      order: sortOrder.value
    }

    const res = await request.get('/api/categories-data/page', { params })
    if (res.data.code === 200) {
      tableData.value = res.data.data.content
      pagination.total = res.data.data.totalElements
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.categoryId = ''
  searchForm.categoryPath = ''
  searchForm.status = null
  pagination.pageNum = 1
  searchData()
}

const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.pageNum = 1
  searchData()
}

const handleCurrentChange = (page) => {
  pagination.pageNum = page
  searchData()
}

const handleSortChange = ({ prop, order }) => {
  sortBy.value = prop
  sortOrder.value = order === 'ascending' ? 'ASC' : order === 'descending' ? 'DESC' : undefined
  pagination.pageNum = 1
  searchData()
}

const handleAdd = () => {
  dialogTitle.value = '新增分类'
  formData.id = null
  formData.categoryId = ''
  formData.categoryPath = ''
  formData.status = true
  showDialog.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑分类'
  formData.id = row.id
  formData.categoryId = row.categoryId
  formData.categoryPath = row.categoryPath
  formData.status = row.status
  showDialog.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定删除该分类数据吗?', '提示', {
      type: 'warning'
    })
    await request.delete(`/api/categories-data/${row.id}`)
    ElMessage.success('删除成功')
    searchData()
  } catch (error) {
    console.error('删除失败:', error)
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一条数据')
    return
  }

  try {
    await ElMessageBox.confirm(`确定删除选中的${selectedRows.value.length}条数据吗?`, '提示', {
      type: 'warning'
    })
    const ids = selectedRows.value.map(item => item.id)
    await request.delete('/api/categories-data/batch', { data: ids })
    ElMessage.success('批量删除成功')
    searchData()
  } catch (error) {
    console.error('批量删除失败:', error)
  }
}

const submitForm = async () => {
  try {
    await formRef.value.validate()
    submitting.value = true

    if (formData.id) {
      // 更新
      await request.put('/api/categories-data', formData)
      ElMessage.success('更新成功')
    } else {
      // 新增
      await request.post('/api/categories-data', formData)
      ElMessage.success('新增成功')
    }

    showDialog.value = false
    searchData()
  } catch (error) {
    console.error('提交失败:', error)
    if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message)
    }
  } finally {
    submitting.value = false
  }
}

// 生命周期
onMounted(() => {
  searchData()
})
</script>

<style scoped>
/* 保持与 CompetitiveModule 相同的样式 */
.el-table td {
  padding: 0 !important;
  border: none !important;
}
.el-table th {
  font-weight: 500;
  color: #606266;
  background: #f5f7fa;
  font-size: 13px;
  border: none !important;
}
.action-buttons {
  display: flex;
  gap: 8px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.search-form {
  margin-bottom: 12px;
}
.pagination-container {
  margin-top: 16px;
}
</style>
