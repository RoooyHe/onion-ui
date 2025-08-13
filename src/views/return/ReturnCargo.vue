<template>
  <div class="return-cargo-module">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">退货管理</span>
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

      <!-- 数据统计卡片 -->
      <div class="stats-cards" v-if="staticData">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-title">总记录数</div>
                <div class="stat-value">{{ staticData.allCount }}</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-title">唯一订单数</div>
                <div class="stat-value">{{ staticData.onlyCount }}</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-title">有效退货记录数</div>
                <div class="stat-value">{{ staticData.effectiveCount }}</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-title">有下单时间的记录数</div>
                <div class="stat-value">{{ staticData.hasPaidTimeCount }}</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-title">有SKU信息的记录数</div>
                <div class="stat-value">{{ staticData.hasSKUCount }}</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-title">数据开始时间</div>
                <div class="stat-value">{{ formatDate(staticData.startTime) }}</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-title">数据结束时间</div>
                <div class="stat-value">{{ formatDate(staticData.endTime) }}</div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 高级统计信息 -->
      <div class="advanced-stats" v-if="staticData">
        <el-row :gutter="16">
          <!-- 退货原因TOP3 -->
          <el-col :span="8">
            <el-card class="advanced-stat-card" shadow="hover">
              <template #header>
                <div class="card-header-small">
                  <span>退货原因TOP3</span>
                </div>
              </template>
              <div class="stat-content-list">
                <div
                    v-for="(value, key, index) in getTopThreeReasons"
                    :key="key"
                    class="stat-item"
                >
                  <div class="stat-item-rank">TOP{{ index + 1 }}</div>
                  <div class="stat-item-content">
                    <div class="stat-item-label">{{ key }}</div>
                    <div class="stat-item-value">{{ value }} 次</div>
                  </div>
                </div>
                <div v-if="Object.keys(getTopThreeReasons).length === 0" class="no-data">
                  暂无数据
                </div>
              </div>
            </el-card>
          </el-col>

          <!-- 承担运费方统计 -->
          <el-col :span="8">
            <el-card class="advanced-stat-card" shadow="hover">
              <template #header>
                <div class="card-header-small">
                  <span>承担运费方</span>
                </div>
              </template>
              <div class="stat-content-list">
                <div
                    v-for="(value, key, index) in staticData.bearsFreightClassis"
                    :key="key"
                    class="stat-item"
                >
                  <div class="stat-item-rank">#{{ index + 1 }}</div>
                  <div class="stat-item-content">
                    <div class="stat-item-label">{{ key }}</div>
                    <div class="stat-item-value">{{ value }} 次</div>
                  </div>
                </div>
                <div v-if="!staticData.bearsFreightClassis || Object.keys(staticData.bearsFreightClassis).length === 0"
                     class="no-data">
                  暂无数据
                </div>
              </div>
            </el-card>
          </el-col>

          <!-- 卖家承担运费详情 -->
          <el-col :span="8">
            <el-card class="advanced-stat-card" shadow="hover">
              <template #header>
                <div class="card-header-small">
                  <span>卖家承担运费详情</span>
                </div>
              </template>
              <div class="stat-content-list">
                <div
                    v-for="(value, key, index) in staticData.sellerBears"
                    :key="key"
                    class="stat-item"
                >
                  <div class="stat-item-rank">#{{ index + 1 }}</div>
                  <div class="stat-item-content">
                    <div class="stat-item-label">{{ key }}</div>
                    <div class="stat-item-value">{{ value }} 次</div>
                  </div>
                </div>
                <div v-if="!staticData.sellerBears || Object.keys(staticData.sellerBears).length === 0" class="no-data">
                  暂无数据
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 搜索筛选区域 -->
      <div class="filter-container">
        <el-form :model="searchForm" :inline="true" @submit.prevent="searchData" class="filter-form">
          <el-form-item label="订单号">
            <el-input
                v-model="searchForm.orderId"
                placeholder="请输入订单号"
                clearable
                style="width: 180px"
            />
          </el-form-item>
          <el-form-item label="商品名">
            <el-input
                v-model="searchForm.vendorItemName"
                placeholder="请输入商品名"
                clearable
                style="width: 180px"
            />
          </el-form-item>
          <el-form-item label="SKU">
            <el-input
                v-model="searchForm.externalVendorSkuCode"
                placeholder="请输入SKU"
                clearable
                style="width: 150px"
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
            :title="`共找到 ${pagination.total} 条退货数据，当前显示第 ${pagination.pageNum} 页，共 ${Math.ceil(pagination.total / pagination.pageSize)} 页`"
            type="info"
            show-icon
            :closable="false"
            class="stats-alert"
        />
      </div>

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          height="400"
          style="width: 100%; margin-top: 16px;"
          v-loading="loading"
          row-key="id"
          :default-sort="{prop: 'createdAt', order: 'descending'}"
          border
          stripe
          :highlight-current-row="true"
          @sort-change="handleSortChange"
      >
        <el-table-column
            prop="orderId"
            label="订单号"
            min-width="150"
            show-overflow-tooltip
            sortable="custom"
        />
        <el-table-column
            prop="paidAt"
            label="订单时间"
            min-width="150"
            show-overflow-tooltip
            sortable="custom"
        >
          <template #default="scope">
            {{ formatDate(scope.row.paidAt) }}
          </template>
        </el-table-column>
        <el-table-column
            prop="deliveredDate"
            label="签收时间"
            min-width="150"
            show-overflow-tooltip
            sortable="custom"
        >
          <template #default="scope">
            {{ formatDate(scope.row.deliveredDate) }}
          </template>
        </el-table-column>
        <el-table-column
            prop="createdAt"
            label="退货受理时间"
            min-width="150"
            show-overflow-tooltip
            sortable="custom"
        >
          <template #default="scope">
            {{ formatDate(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column
            prop="faultByType"
            label="承担运费方"
            min-width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="returnReason1"
            label="退货原因1"
            min-width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="reasonCodeText"
            label="退货原因"
            min-width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="cancelReason"
            label="退货理由详情"
            min-width="150"
            show-overflow-tooltip
        />
        <el-table-column
            prop="vendorItemId"
            label="商品选项ID"
            min-width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="vendorItemName"
            label="商品名"
            min-width="150"
            show-overflow-tooltip
        />
        <el-table-column
            prop="externalVendorSkuCode"
            label="SKU"
            min-width="120"
            show-overflow-tooltip
        />
      </el-table>

      <!-- 空数据状态 -->
      <div class="empty-container" v-if="tableData.length === 0 && !loading">
        <el-empty description="暂无退货数据">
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
import {computed, onMounted, reactive, ref} from "vue"
import type {ReturnCargo, ReturnStatic} from "@/types/return/returnCargo.ts"
import {ElMessage} from 'element-plus'
import {returnPage, returnStatic} from "@api/return/returnCargo.ts"
import {formatDate} from "@/utils";

// ========== 类型定义 ==========
interface Pagination {
  pageNum: number
  pageSize: number
  total: number
}

interface SearchForm {
  orderId: string
  vendorItemName: string
  externalVendorSkuCode: string
}

// ========== 响应式数据 ==========
const tableData = ref<ReturnCargo[]>([])
const staticData = ref<ReturnStatic | null>(null)
const loading = ref(false)

// 分页信息
const pagination = reactive<Pagination>({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive<SearchForm>({
  orderId: '',
  vendorItemName: '',
  externalVendorSkuCode: ''
})

// 排序信息
const sortInfo = reactive({
  prop: '',
  order: ''
})

// ========== 计算属性 ==========
const getTopThreeReasons = computed(() => {
  if (!staticData.value?.reasonTop) return {}

  // 将 Map 转换为数组并排序
  const reasonArray = Object.entries(staticData.value.reasonTop)
      .sort((a, b) => b[1] - a[1]) // 按次数降序排列
      .slice(0, 3) // 取前3个

  // 转换回对象
  return Object.fromEntries(reasonArray)
})

// ========== API 方法 ==========
const searchData = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize
    }

    // 添加搜索条件
    if (searchForm.orderId) {
      params.orderId = searchForm.orderId
    }
    if (searchForm.vendorItemName) {
      params.vendorItemName = searchForm.vendorItemName
    }
    if (searchForm.externalVendorSkuCode) {
      params.externalVendorSkuCode = searchForm.externalVendorSkuCode
    }

    // 添加排序条件
    if (sortInfo.prop && sortInfo.order) {
      params.sortBy = sortInfo.prop
      params.sortOrder = sortInfo.order === 'ascending' ? 'ASC' : 'DESC'
    }

    console.log('搜索参数:', params)
    const response = await returnPage(params)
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

const fetchStaticData = async () => {
  try {
    const response = await returnStatic()
    console.log('统计响应:', response)

    if (response && response.code === 200) {
      staticData.value = response.data || null
    } else {
      throw new Error(response?.message || '获取统计失败')
    }
  } catch (error: any) {
    ElMessage.error('获取统计失败: ' + (error.message || '未知错误'))
    console.error('获取统计失败:', error)
    staticData.value = null
  }
}

const refreshData = async () => {
  await Promise.all([
    searchData(),
    fetchStaticData()
  ])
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
  console.log('排序变化:', prop, order)
  if (prop && order) {
    sortInfo.prop = prop
    sortInfo.order = order
  } else {
    sortInfo.prop = ''
    sortInfo.order = ''
  }
  pagination.pageNum = 1
  searchData()
}

// ========== 搜索相关方法 ==========
const resetSearch = () => {
  searchForm.orderId = ''
  searchForm.vendorItemName = ''
  searchForm.externalVendorSkuCode = ''
  sortInfo.prop = ''
  sortInfo.order = ''
  pagination.pageNum = 1
  searchData()
}

// ========== 生命周期 ==========
onMounted(() => {
  refreshData()
})
</script>
