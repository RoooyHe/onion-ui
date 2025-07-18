<template>
  <div class="inventory-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>库存管理</span>
          <div class="action-buttons">
            <el-button type="success" @click="exportExcel">导出Excel</el-button>
            <el-button type="primary" @click="refreshData">刷新数据</el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="SKU">
            <el-input v-model="searchForm.sku" placeholder="请输入SKU" clearable />
          </el-form-item>
          <el-form-item label="仓库">
            <el-input v-model="searchForm.warehouse" placeholder="请输入仓库名称" clearable />
          </el-form-item>
          <el-form-item label="库龄范围">
            <el-select v-model="searchForm.ageRange" placeholder="请选择库龄范围" clearable>
              <el-option label="0-30天" value="0-30" />
              <el-option label="31-60天" value="31-60" />
              <el-option label="61-90天" value="61-90" />
              <el-option label="90天以上" value="90+" />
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
        :data="tableData"
        height="500px"
        style="width: 100%; margin-top: 20px;"
        v-loading="loading"
        @sort-change="handleSortChange"
      >
        <el-table-column prop="sku" label="SKU" width="150" sortable="custom" />
        <el-table-column prop="warehouse_name" label="仓库" width="120" />
        <el-table-column prop="stock_quantity" label="库存数量" width="100" sortable="custom" />
        <el-table-column prop="sales_7_days" label="7天销量" width="100" sortable="custom" />
        <el-table-column prop="sales_28_days" label="28天销量" width="100" sortable="custom" />
        <el-table-column prop="inventory_age" label="库龄(天)" width="100" sortable="custom" />
        <el-table-column prop="inventory_value" label="库存价值" width="120" sortable="custom">
          <template #default="scope">
            ¥{{ formatNumber(scope.row.inventory_value) }}
          </template>
        </el-table-column>
        <el-table-column prop="turnover_rate" label="周转率" width="100" sortable="custom">
          <template #default="scope">
            {{ formatPercentage(scope.row.turnover_rate) }}
          </template>
        </el-table-column>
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
          background
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { djangoRequest } from '@/api/request'
import '@/components/common/CommonStyle.css'

// 搜索表单
const searchForm = ref({
  sku: '',
  warehouse: '',
  ageRange: ''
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
// 调用您的 Django 后端（库存相关）
const searchData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm.value,
      pageNum: pagination.value.pageNum - 1,
      pageSize: pagination.value.pageSize
    }
    
    // 使用 Django 后端
    const response = await djangoRequest.get('/inventory/api/inventory/list/', { params })
    if (response.data.code === 200) {
      tableData.value = response.data.data.content
      pagination.value.total = response.data.data.totalElements
    }
  } catch (error) {
    ElMessage.error('搜索失败')
  } finally {
    loading.value = false
  }
}


// 将 request 改为 djangoRequest
const exportExcel = async () => {
  try {
    // eslint-disable-next-line no-unused-vars
    const response = await djangoRequest.get('/inventory/api/inventory/export/', {
      params: searchForm.value,
      responseType: 'blob'
    })
    
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.value = { sku: '', warehouse: '', ageRange: '' }
  pagination.value.pageNum = 1
  searchData()
}

// 查看详情
const viewDetail = (row) => {
  console.log('查看详情:', row)
  // 可以打开详情对话框或跳转到详情页面
}


// 刷新数据
const refreshData = () => {
  searchData()
}

// 排序处理
const handleSortChange = ({ prop, order }) => {
  // 实现排序逻辑
  console.log('排序:', prop, order)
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

// 格式化数字
const formatNumber = (value) => {
  return value ? value.toLocaleString() : '0'
}

// 格式化百分比
const formatPercentage = (value) => {
  return value ? (value * 100).toFixed(2) + '%' : '0%'
}

onMounted(() => {
  searchData()
})
</script>

<style scoped>
.inventory-module {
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