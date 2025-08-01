<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@utils/request.ts'
import '@/components/common/CommonStyle.css'

// 分页数据
const tableData = ref([])
const total = ref(0)
const loading = ref(false)
const queryParams = reactive({
  page: 0,
  size: 10,
  productName: '',
  keyword: ''
})

// 排序参数
const sortBy = ref(undefined)
const sortOrder = ref(undefined)

// 表单数据
const dialogVisible = ref(false)
const dialogTitle = ref('添加商品')
const formData = reactive({
  productName: '',
  keyword: ''
})
const formLoading = ref(false)

// 选中的行
const multipleSelection = ref([])

// 文件上传
const uploadUrl = '/api/v1/wing/product/import'
const uploadHeaders = {
  'Authorization': localStorage.getItem('token') || ''
}
const importDialogVisible = ref(false)
const importLoading = ref(false)

// 获取商品列表
const getProductList = async () => {
  loading.value = true
  try {
    // 构建请求参数
    const params = { ...queryParams }
    
    // 添加排序参数
    if (sortBy.value && sortOrder.value) {
      params.sort = `${sortBy.value},${sortOrder.value}`
    }
    
    const res = await request.get('/api/v1/wing/product/page', {
      params: params
    })
    if (res.data.code === 200) {
      tableData.value = res.data.data.content
      total.value = res.data.data.totalElements
    } else {
      ElMessage.error(res.data.message || '获取商品列表失败')
    }
  } catch (error) {
    console.error('获取商品列表失败', error)
    ElMessage.error('获取商品列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  queryParams.page = 0
  getProductList()
}

// 重置搜索
const resetSearch = () => {
  queryParams.productName = ''
  queryParams.keyword = ''
  handleSearch()
}

// 打开添加对话框
const handleAdd = () => {
  dialogTitle.value = '添加商品'
  formData.productName = ''
  formData.keyword = ''
  delete formData.id
  dialogVisible.value = true
}

// 打开编辑对话框
const handleEdit = async (row) => {
  dialogTitle.value = '编辑商品'
  try {
    const res = await request.get(`/api/v1/wing/product/${row.id}`)
    if (res.data.code === 200) {
      Object.assign(formData, res.data.data)
      dialogVisible.value = true
    } else {
      ElMessage.error(res.data.message || '获取商品详情失败')
    }
  } catch (error) {
    console.error('获取商品详情失败', error)
    ElMessage.error('获取商品详情失败')
  }
}

// 提交表单
const submitForm = async () => {
  if (!formData.productName) {
    ElMessage.warning('请输入商品名称')
    return
  }
  
  formLoading.value = true
  try {
    const res = await request.post('/api/v1/wing/product', formData)
    if (res.data.code === 200) {
      ElMessage.success('保存成功')
      dialogVisible.value = false
      getProductList()
    } else {
      ElMessage.error(res.data.message || '保存失败')
    }
  } catch (error) {
    console.error('保存失败', error)
    ElMessage.error('保存失败')
  } finally {
    formLoading.value = false
  }
}

// 删除商品
const handleDelete = (row) => {
  ElMessageBox.confirm('确认删除该商品吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await request.delete(`/api/v1/wing/product/${row.id}`)
      if (res.data.code === 200) {
        ElMessage.success('删除成功')
        getProductList()
      } else {
        ElMessage.error(res.data.message || '删除失败')
      }
    } catch (error) {
      console.error('删除失败', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

// 批量删除
const handleBatchDelete = () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning('请选择要删除的商品')
    return
  }
  
  ElMessageBox.confirm(`确认删除选中的${multipleSelection.value.length}个商品吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const ids = multipleSelection.value.map(item => item.id)
      const res = await request.delete('/api/v1/wing/product/batch', {
        data: ids
      })
      if (res.data.code === 200) {
        ElMessage.success('批量删除成功')
        getProductList()
      } else {
        ElMessage.error(res.data.message || '批量删除失败')
      }
    } catch (error) {
      console.error('批量删除失败', error)
      ElMessage.error('批量删除失败')
    }
  }).catch(() => {})
}

// 选择行变化
const handleSelectionChange = (selection) => {
  multipleSelection.value = selection
}

// 处理导入结果
const handleImportSuccess = (response) => {
  if (response.code === 200) {
    ElMessage.success(`导入成功，成功导入${response.data.successCount}条数据`)
    importDialogVisible.value = false
    getProductList()
  } else {
    ElMessage.error(response.message || '导入失败')
  }
  importLoading.value = false
}

const handleImportError = () => {
  ElMessage.error('导入失败')
  importLoading.value = false
}

// 分页变化
const handleSizeChange = (val) => {
  queryParams.size = val
  getProductList()
}

// 注意：handleCurrentChange 已被 updateCurrentPage 替代

// 排序事件
const handleSortChange = ({ prop, order }) => {
  sortBy.value = prop
  sortOrder.value = order === 'ascending' ? 'ASC' : order === 'descending' ? 'DESC' : undefined
  getProductList()
}

// 当前页码（处理从0开始的后端分页）
const currentPage = ref(1)

// 监听页码变化
const updateCurrentPage = () => {
  // 将当前页码转换为后端所需的格式（从0开始）
  queryParams.page = currentPage.value - 1
  getProductList()
}

// 页面加载时获取数据
onMounted(() => {
  // 初始化当前页码
  currentPage.value = queryParams.page + 1
  getProductList()
})
</script>

<template>
  <div class="product-module">
    <el-card>
      <!-- 卡片头部 -->
      <template #header>
        <div class="card-header">
          <span>商品数据管理</span>
          <div class="action-buttons">
            <el-button type="primary" @click="handleAdd">添加</el-button>
            <el-button type="danger" @click="handleBatchDelete" :disabled="multipleSelection.length === 0">批量删除</el-button>
            <el-button type="success" @click="importDialogVisible = true">导入Excel</el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 -->
      <div class="search-form">
        <el-form :model="queryParams" inline>
          <el-form-item label="商品名称">
            <el-input v-model="queryParams.productName" placeholder="请输入商品名称" clearable />
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="queryParams.keyword" placeholder="请输入关键词" clearable />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    
      <!-- 表格区域 -->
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
        <el-table-column type="selection" width="55" />
        <el-table-column prop="productId" label="ID" width="80" sortable="custom" />
        <el-table-column prop="productName" label="商品名称" min-width="200" show-overflow-tooltip sortable="custom" />
        <el-table-column prop="keyword" label="关键词" min-width="150" show-overflow-tooltip sortable="custom" />
        <el-table-column prop="createTime" label="创建时间" width="180" sortable="custom" />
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
          v-model:current-page="currentPage"
          v-model:page-size="queryParams.size"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="updateCurrentPage"
          background
          small
          style="width: 100%;"
        />
      </div>
    
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      destroy-on-close
    >
      <el-form :model="formData" label-width="100px">
        <el-form-item label="商品名称" required>
          <el-input v-model="formData.productName" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="formData.keyword" placeholder="请输入关键词" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="formLoading">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 导入对话框 -->
    <el-dialog
      v-model="importDialogVisible"
      title="导入商品数据"
      width="500px"
    >
      <el-upload
        class="upload-demo"
        :action="uploadUrl"
        :headers="uploadHeaders"
        :on-success="handleImportSuccess"
        :on-error="handleImportError"
        :before-upload="() => importLoading = true"
        accept=".xlsx, .xls"
        :show-file-list="true"
      >
        <el-button type="primary">点击上传</el-button>
        <template #tip>
          <div class="el-upload__tip">
            只能上传Excel文件，且不超过10MB
          </div>
        </template>
      </el-upload>
    </el-dialog>
  </div>
</template>

<style scoped>
/* 产品模块特定样式 */
.product-module {
  padding: 0;
}

/* 表格样式优化 */
.el-table td {
  padding: 0 !important;
  border: none !important;
}

/* 上传组件样式 */
.upload-demo {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.el-upload__tip {
  margin-top: 10px;
  color: #606266;
}
</style>