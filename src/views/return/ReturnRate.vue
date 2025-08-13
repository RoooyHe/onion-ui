<template>
  <div class="return-cargo-module">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">退货分析</span>
          </div>
          <div class="header-right">
            <el-button
                type="primary"
                @click="refreshData"
                :icon="Refresh"
                :loading="loading"
            >
              刷新数据
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选区域 -->
      <div class="filter-container">
        <el-form :model="searchForm" :inline="true" @submit.prevent="searchData" class="filter-form">
          <el-form-item label="批次ID">
            <el-input
                v-model="searchForm.batchId"
                placeholder="请输入批次ID"
                clearable
                style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="商品ID">
            <el-input
                v-model="searchForm.vendorItemId"
                placeholder="请输入商品ID"
                clearable
                style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="产品名">
            <el-input
                v-model="searchForm.productName"
                placeholder="请输入产品名"
                clearable
                style="width: 180px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchData" :icon="Search">搜索</el-button>
            <el-button @click="resetSearch" :icon="RefreshLeft">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据统计提示 -->
      <div class="data-stats" v-if="pagination.total > 0">
        <el-alert
            :title="`共找到 ${pagination.total} 条退货分析数据，当前显示第 ${pagination.pageNum} 页，共 ${Math.ceil(pagination.total / pagination.pageSize)} 页`"
            type="info"
            show-icon
            :closable="false"
            class="stats-alert"
        />
      </div>

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          height="450"
          style="width: 100%; margin-top: 16px;"
          v-loading="loading"
          row-key="vendorItemId"
          :default-sort="{prop: 'returnCount', order: 'descending'}"
          border
          stripe
          :highlight-current-row="true"
          @sort-change="handleSortChange"
      >
        <el-table-column
            prop="vendorItemId"
            label="商品ID"
            min-width="120"
            show-overflow-tooltip
            sortable="custom"
        />
        <el-table-column
            prop="productName"
            label="产品名"
            min-width="180"
            show-overflow-tooltip
            sortable="custom"
        />
        <el-table-column
            prop="sku"
            label="SKU"
            min-width="120"
            show-overflow-tooltip
            sortable="custom"
        />
        <el-table-column
            prop="returnCount"
            label="退货数量"
            min-width="100"
            show-overflow-tooltip
            sortable="custom"
            align="center"
        />
        >
        <el-table-column
            prop="totalOrderCount"
            label="总订单数"
            min-width="100"
            show-overflow-tooltip
            sortable="custom"
            align="center"
        />
        <el-table-column
            prop="returnRate"
            label="签收退货率"
            min-width="120"
            sortable="custom"
            align="center"
        >
          <template #default="scope">
            {{ formatPercent(scope.row.returnRate) }}
          </template>
        </el-table-column>
        <el-table-column
            prop="customerFaultRate"
            label="顾客原因占比"
            min-width="120"
            sortable="custom"
            align="center"
        >
          <template #default="scope">
            {{ formatPercent(scope.row.customerFaultRate) }}
          </template>
        </el-table-column>
      </el-table>

      <!-- 空数据状态 -->
      <div class="empty-container" v-if="tableData.length === 0 && !loading">
        <el-empty description="暂无退货分析数据">
          <el-button type="primary" @click="refreshData">刷新数据</el-button>
        </el-empty>
      </div>
    </el-card>

    <!-- 分页控件 -->
    <div class="pagination-container" v-if="pagination.total > 0">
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
  </div>
</template>

<script setup lang="ts">
import {DataLine, Refresh, RefreshLeft, Search} from "@element-plus/icons-vue"
import {onMounted, reactive, ref} from "vue"
import type {ReturnRate} from "@/types/return/returnRate.ts"
import {ratePage} from "@api/return/returnRate.ts"
import {ElMessage} from "element-plus"
import {formatPercent} from "@/utils";

// ========== 类型定义 ==========
interface Pagination {
  pageNum: number
  pageSize: number
  total: number
}

interface SearchForm {
  batchId: string
  vendorItemId: string
  productName: string
}

// ========== 响应式数据 ==========
const tableData = ref<ReturnRate[]>([])
const loading = ref(false)
const sortBy = ref<string | undefined>(undefined)
const sortOrder = ref<string | undefined>(undefined)

// 分页信息
const pagination = reactive<Pagination>({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive<SearchForm>({
  batchId: '',
  vendorItemId: '',
  productName: ''
})

// ========== API 方法 ==========
const searchData = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize
    }

    if (sortBy.value) {
      params.sortBy = sortBy.value
      params.order = sortOrder.value
    }

    // 添加搜索条件
    if (searchForm.batchId) {
      params.batchId = searchForm.batchId
    }
    if (searchForm.vendorItemId) {
      params.vendorItemId = searchForm.vendorItemId
    }
    if (searchForm.productName) {
      params.productName = searchForm.productName
    }

    console.log('搜索参数:', params)
    const response = await ratePage(params)
    console.log('搜索响应:', response)

    if (response && response.code === 200) {
      tableData.value = response.data?.content || []
      pagination.total = response.data?.totalElements || 0
    } else {
      throw new Error(response?.msg || '获取数据失败')
    }
  } catch (error: any) {
    ElMessage.error('搜索失败: ' + (error.message || '未知错误'))
    console.error('搜索失败:', error)
    tableData.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

const refreshData = async () => {
  await searchData()
}

// ========== 分页和排序方法 ==========
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.pageNum = 1
  searchData()
}

const handleCurrentChange = (page: number) => {
  pagination.pageNum = page
  searchData()
}

const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  sortBy.value = prop || undefined
  sortOrder.value = order === 'ascending' ? 'ASC' : order === 'descending' ? 'DESC' : undefined
  pagination.pageNum = 1
  searchData()
}

// ========== 搜索相关方法 ==========
const resetSearch = () => {
  searchForm.batchId = ''
  searchForm.vendorItemId = ''
  searchForm.productName = ''
  pagination.pageNum = 1
  searchData()
}

// ========== 生命周期 ==========
onMounted(() => {
  searchData()
})
</script>
