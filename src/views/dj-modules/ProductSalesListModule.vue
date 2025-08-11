<template>
  <div class="competitive-module">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">产品数据</span>
          </div>
          <div class="header-right">
            <el-button type="primary" @click="refreshData" :icon="Refresh" :loading="loading">
              刷新数据
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索和过滤 -->
      <div class="module filtered" id="changelist">
        <div id="toolbar" class="toolbar-container">
          <el-form :inline="true" @submit.prevent="handleSearch">
            <el-form-item label="搜索">
              <el-input
                  v-model="searchQuery"
                  placeholder="商品ID, 产品名称"
                  clearable
                  style="width: 300px;"
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
              <el-button @click="clearSearch" :icon="RefreshLeft">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 数据统计 -->
        <div class="data-statistics">
          <el-alert
              :title="`共找到 ${filteredProducts.length} 条数据，当前显示第 ${currentPage} 页，共 ${totalPages} 页`"
              type="info"
              show-icon
              :closable="false"
              class="data-alert"
          />
        </div>

        <!-- 数据表格 -->
        <div class="results table-container" v-loading="loading">
          <el-table
              :data="paginatedProducts"
              stripe
              border
              style="width: 100%"
              :default-sort="{ prop: sortField, order: sortOrder === 'desc' ? 'descending' : 'ascending' }"
              @sort-change="handleSortChange"
              :height="tableHeight"
          >
            <el-table-column
                prop="product_id"
                label="商品ID"
                min-width="120"
                sortable="custom"
                show-overflow-tooltip
            />
            <el-table-column
                prop="vendor_item_id"
                label="选项ID"
                min-width="120"
                sortable="custom"
                show-overflow-tooltip
            />
            <el-table-column
                prop="vendor_item_name"
                label="产品名称"
                min-width="200"
                sortable="custom"
                show-overflow-tooltip
            />
            <el-table-column
                prop="sales_price"
                label="销售价格"
                width="100"
                sortable="custom"
                align="right"
            >
              <template #default="scope">
                <span v-if="scope.row.sales_price">{{ formatCurrency(scope.row.sales_price) }}</span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column
                prop="sum_last_5_days"
                label="近5日总销量"
                width="120"
                sortable="custom"
                align="right"
            >
              <template #default="scope">
                <strong>{{ formatNumber(scope.row.sum_last_5_days) }}</strong>
              </template>
            </el-table-column>
            <el-table-column
                prop="days_ago_1"
                label="1天前销量"
                width="100"
                align="right"
            />
            <el-table-column
                prop="days_ago_2"
                label="2天前销量"
                width="100"
                align="right"
            />
            <el-table-column
                prop="days_ago_3"
                label="3天前销量"
                width="100"
                align="right"
            />
            <el-table-column
                prop="days_ago_4"
                label="4天前销量"
                width="100"
                align="right"
            />
            <el-table-column
                prop="days_ago_5"
                label="5天前销量"
                width="100"
                align="right"
            />
            <el-table-column
                prop="update_time"
                label="更新时间"
                width="160"
                sortable="custom"
            >
              <template #default="scope">
                {{ formatDateTime(scope.row.update_time) }}
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页 -->
        <div class="paginator pagination-container" v-if="totalPages > 1">
          <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :page-sizes="[50, 100, 200, 500]"
              :total="filteredProducts.length"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              background
              small
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {useRouter} from 'vue-router'
import {ProductList} from "@api/inventory/inventory"
import {DataLine, Refresh, RefreshLeft, Search} from "@element-plus/icons-vue"
import type {ProductItem} from '@/types/inventory/product'
import {formatCurrency, formatDateTime, formatNumber} from "@/utils";

// ========== 类型定义 ==========
interface ProductItem {
  product_id: string
  vendor_item_id?: string
  vendor_item_name?: string
  sales_price?: number
  sum_last_5_days?: number
  days_ago_1?: number
  days_ago_2?: number
  days_ago_3?: number
  days_ago_4?: number
  days_ago_5?: number
  update_time?: string
}

// ========== 响应式数据 ==========
const loading = ref(false)
const products = ref<ProductItem[]>([])
const searchQuery = ref('')
const sortField = ref('sum_last_5_days')
const sortOrder = ref<'asc' | 'desc'>('desc')
const currentPage = ref(1)
const pageSize = ref(100)
const tableHeight = ref(500)

// ========== 路由相关 ==========
const router = useRouter()

// ========== 计算属性 ==========
const filteredProducts = computed(() => {
  let filtered = [...products.value]

  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase().trim()
    filtered = filtered.filter(product =>
        (product.product_id && product.product_id.toLowerCase().includes(query)) ||
        (product.vendor_item_name && product.vendor_item_name.toLowerCase().includes(query))
    )
  }

  // 排序
  if (sortField.value) {
    filtered.sort((a, b) => {
      const aVal = a[sortField.value as keyof ProductItem]
      const bVal = b[sortField.value as keyof ProductItem]

      // 处理空值
      if (aVal === undefined || aVal === null) return 1
      if (bVal === undefined || bVal === null) return -1

      let comparison = 0
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        comparison = aVal.localeCompare(bVal)
      } else if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal
      } else {
        comparison = String(aVal).localeCompare(String(bVal))
      }

      return sortOrder.value === 'desc' ? -comparison : comparison
    })
  }

  return filtered
})

const totalPages = computed(() => {
  return Math.ceil(filteredProducts.value.length / pageSize.value)
})

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredProducts.value.slice(start, end)
})

// ========== 方法 ==========
/**
 * 获取产品数据
 */
const fetchProductsData = async () => {
  loading.value = true
  try {
    console.log('Fetching products data...')

    const response = await ProductList()
    console.log('Products API Response:', response)

    if (response && response.code === 200) {
      // 修正数据访问方式
      products.value = response.data?.records || response.data || []
      ElMessage.success('数据加载成功')
    } else {
      throw new Error(response?.message || '获取产品数据失败')
    }
  } catch (error: any) {
    console.error('Error fetching products data:', error)
    ElMessage.error('数据加载失败: ' + (error.message || '未知错误'))
    products.value = [] // 清空数据以防显示旧数据
  } finally {
    loading.value = false
  }
}

/**
 * 刷新数据
 */
const refreshData = async () => {
  currentPage.value = 1
  await fetchProductsData()
}

/**
 * 处理搜索
 */
const handleSearch = () => {
  currentPage.value = 1
}

/**
 * 清除搜索
 */
const clearSearch = () => {
  searchQuery.value = ''
  currentPage.value = 1
}

/**
 * 处理排序
 */
const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  if (prop) {
    sortField.value = prop
    sortOrder.value = order === 'ascending' ? 'asc' : 'desc'
  } else {
    sortField.value = 'sum_last_5_days'
    sortOrder.value = 'desc'
  }
  currentPage.value = 1
}

/**
 * 处理分页大小变化
 */
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

/**
 * 处理当前页变化
 */
const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

/**
 * 设置表格高度
 */
const setTableHeight = () => {
  const windowHeight = window.innerHeight
  tableHeight.value = windowHeight - 300 // 根据实际情况调整
}

// ========== 生命周期 ==========
onMounted(() => {
  fetchProductsData()
  setTableHeight()
  window.addEventListener('resize', setTableHeight)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', setTableHeight)
})
</script>