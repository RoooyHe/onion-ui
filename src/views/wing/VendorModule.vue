<template>
  <div class="vendor-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>供应商管理</span>
        </div>
      </template>
      
      <!-- 搜索条件 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="供应商名称">
            <el-input v-model="searchForm.vendorName" placeholder="请输入供应商名称" clearable />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <el-table :data="tableData" height="500px" style="width: 100%; margin-top: 20px;" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="vendorName" label="供应商名称" min-width="200" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewDetail(scope.row)">详情</el-button>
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
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@utils/request.ts'

// 搜索表单
const searchForm = ref({
  vendorName: ''
})

// 分页信息
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref([])
const loading = ref(false)

// 搜索数据
const searchData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm.value,
      pageNum: pagination.value.pageNum - 1,
      pageSize: pagination.value.pageSize
    }
    
    const response = await request.get('/api/v1/wing/vendor/page', { params })
    if (response.data.code === 200) {
      tableData.value = response.data.data.content
      pagination.value.total = response.data.data.totalElements
    }
  } catch (error) {
    ElMessage.error('搜索失败')
    console.error('搜索失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.value = { vendorName: '' }
  pagination.value.pageNum = 1
  searchData()
}

// 查看详情
const viewDetail = (row) => {
  console.log('查看详情:', row)
}

// 分页处理
const handleSizeChange = (size) => {
  pagination.value.pageSize = size
  pagination.value.pageNum = 1
  searchData()
}

const handleCurrentChange = (page) => {
  pagination.value.pageNum = page
  searchData()
}

onMounted(() => {
  searchData()
})
</script>

<style scoped>
.vendor-module {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}
</style> 