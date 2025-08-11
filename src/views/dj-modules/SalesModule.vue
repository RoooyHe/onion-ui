<template>
  <div class="sales-analysis-container">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">产品销量分析</span>
          </div>
          <div class="header-right">
            <el-button type="primary" @click="refreshData" :icon="Refresh" :loading="loading">
              刷新数据
            </el-button>
          </div>
        </div>
      </template>

        <div class="dashboard-grid">
          <!-- 销量上升榜 -->
          <el-card class="dashboard-card rising-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <el-icon class="header-icon rising-icon">
                  <TrendCharts/>
                </el-icon>
                <span class="card-title">销量飙升榜 Top 10</span>
              </div>
            </template>
            <el-table
                :data="topRisingProducts"
                style="width: 100%"
                :show-header="false"
                size="small"
                max-height="400"
            >
              <el-table-column prop="rank" label="排名" width="50" align="center">
                <template #default="scope">
                <span class="rank-badge" :class="getRankClass(scope.$index + 1)">
                  {{ scope.$index + 1 }}
                </span>
                </template>
              </el-table-column>
              <el-table-column prop="product_name" label="产品名称" min-width="150" show-overflow-tooltip>
                <template #default="scope">
                  <div class="product-info">
                    <div class="product-name">{{ scope.row.product_name || scope.row.sku }}</div>
                    <div class="product-sku">{{ scope.row.sku }}</div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="yesterday_sales" label="昨日销量" width="80" align="center"/>
              <el-table-column prop="days_ago_3" label="3天前销量" width="90" align="center"/>
              <el-table-column prop="sales_difference" label="销量增幅" width="90" align="center">
                <template #default="scope">
                  <span class="trend-up">+{{ scope.row.sales_difference }}</span>
                </template>
              </el-table-column>
            </el-table>
            <div class="empty-placeholder" v-if="topRisingProducts.length === 0">
              <el-icon>
                <InfoFilled/>
              </el-icon>
              <span>暂无明显上升的产品</span>
            </div>
          </el-card>

          <!-- 销量下降榜 -->
          <el-card class="dashboard-card falling-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <el-icon class="header-icon falling-icon">
                  <Warning/>
                </el-icon>
                <span class="card-title">销量预警榜 Top 10</span>
              </div>
            </template>
            <el-table
                :data="topFallingProducts"
                style="width: 100%"
                :show-header="false"
                size="small"
                max-height="400"
            >
              <el-table-column prop="rank" label="排名" width="50" align="center">
                <template #default="scope">
                <span class="rank-badge" :class="getRankClass(scope.$index + 1)">
                  {{ scope.$index + 1 }}
                </span>
                </template>
              </el-table-column>
              <el-table-column prop="product_name" label="产品名称" min-width="150" show-overflow-tooltip>
                <template #default="scope">
                  <div class="product-info">
                    <div class="product-name">{{ scope.row.product_name || scope.row.sku }}</div>
                    <div class="product-sku">{{ scope.row.sku }}</div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="yesterday_sales" label="昨日销量" width="80" align="center"/>
              <el-table-column prop="days_ago_3" label="3天前销量" width="90" align="center"/>
              <el-table-column prop="sales_difference" label="销量降幅" width="90" align="center">
                <template #default="scope">
                  <span class="trend-down">{{ scope.row.sales_difference }}</span>
                </template>
              </el-table-column>
            </el-table>
            <div class="empty-placeholder" v-if="topFallingProducts.length === 0">
              <el-icon>
                <InfoFilled/>
              </el-icon>
              <span>暂无明显下降的产品</span>
            </div>
          </el-card>

          <!-- 连续上升 -->
          <el-card class="dashboard-card consecutive-rising-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <el-icon class="header-icon consecutive-rising-icon">
                  <ArrowUp/>
                </el-icon>
                <span class="card-title">连续3日上升产品</span>
              </div>
            </template>
            <el-table
                :data="consecutiveRisingProducts"
                style="width: 100%"
                :show-header="false"
                size="small"
                max-height="400"
            >
              <el-table-column prop="product_name" label="产品名称" min-width="180" show-overflow-tooltip>
                <template #default="scope">
                  <div class="product-info">
                    <div class="product-name">{{ scope.row.product_name || scope.row.sku }}</div>
                    <div class="product-sku">{{ scope.row.sku }}</div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="近3日销量" min-width="150">
                <template #default="scope">
                  <div class="sales-trend consecutive-up">
                    <span class="sales-value">{{ scope.row.days_ago_1 }}</span>
                    <el-icon class="trend-icon">
                      <ArrowRight/>
                    </el-icon>
                    <span class="sales-value">{{ scope.row.days_ago_2 }}</span>
                    <el-icon class="trend-icon">
                      <ArrowRight/>
                    </el-icon>
                    <span class="sales-value">{{ scope.row.days_ago_3 }}</span>
                  </div>
                </template>
              </el-table-column>
            </el-table>
            <div class="empty-placeholder" v-if="consecutiveRisingProducts.length === 0">
              <el-icon>
                <InfoFilled/>
              </el-icon>
              <span>暂无连续3日上升的产品</span>
            </div>
          </el-card>

          <!-- 连续下降 -->
          <el-card class="dashboard-card consecutive-falling-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <el-icon class="header-icon consecutive-falling-icon">
                  <ArrowDown/>
                </el-icon>
                <span class="card-title">连续3日下降产品</span>
              </div>
            </template>
            <el-table
                :data="consecutiveFallingProducts"
                style="width: 100%"
                :show-header="false"
                size="small"
                max-height="400"
            >
              <el-table-column prop="product_name" label="产品名称" min-width="180" show-overflow-tooltip>
                <template #default="scope">
                  <div class="product-info">
                    <div class="product-name">{{ scope.row.product_name || scope.row.sku }}</div>
                    <div class="product-sku">{{ scope.row.sku }}</div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="近3日销量" min-width="150">
                <template #default="scope">
                  <div class="sales-trend consecutive-down">
                    <span class="sales-value">{{ scope.row.days_ago_1 }}</span>
                    <el-icon class="trend-icon">
                      <ArrowRight/>
                    </el-icon>
                    <span class="sales-value">{{ scope.row.days_ago_2 }}</span>
                    <el-icon class="trend-icon">
                      <ArrowRight/>
                    </el-icon>
                    <span class="sales-value">{{ scope.row.days_ago_3 }}</span>
                  </div>
                </template>
              </el-table-column>
            </el-table>
            <div class="empty-placeholder" v-if="consecutiveFallingProducts.length === 0">
              <el-icon>
                <InfoFilled/>
              </el-icon>
              <span>暂无连续3日下降的产品</span>
            </div>
          </el-card>
        </div>
      </el-card>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {useRouter} from 'vue-router'
import {SalesAnalysis} from "@api/sales/sales"
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  DataLine,
  InfoFilled,
  Refresh,
  TrendCharts,
  Warning
} from '@element-plus/icons-vue'
import type {SalesProductItem} from '@/types/sales/product'

// ========== 类型定义 ==========
interface SalesProductItem {
  sku: string
  product_name?: string
  yesterday_sales: number
  days_ago_1: number
  days_ago_2: number
  days_ago_3: number
  sales_difference: number | string

  [key: string]: any
}

// ========== 响应式数据 ==========
const loading = ref(false)
const topRisingProducts = ref<SalesProductItem[]>([])
const topFallingProducts = ref<SalesProductItem[]>([])
const consecutiveRisingProducts = ref<SalesProductItem[]>([])
const consecutiveFallingProducts = ref<SalesProductItem[]>([])
const selectedDate = ref<string>('')

// ========== 路由相关 ==========
const router = useRouter()

// ========== 工具函数 ==========
const getRankClass = (rank: number): string => {
  if (rank === 1) return 'rank-first'
  if (rank === 2) return 'rank-second'
  if (rank === 3) return 'rank-third'
  return 'rank-normal'
}

// ========== 方法 ==========
/**
 * 获取销售数据
 */
const fetchSalesData = async (date?: string) => {
  loading.value = true
  try {
    console.log('Fetching sales data...', {date})

    const params: Record<string, any> = {}
    if (date) {
      params.date = date
    }

    const response = await SalesAnalysis(params)
    console.log('Sales API Response:', response)

    if (response && response.code === 200) {
      const data = response.data || {}

      // 修正数据访问方式
      topRisingProducts.value = Array.isArray(data.rising_ranking) ? data.rising_ranking : []
      topFallingProducts.value = Array.isArray(data.falling_ranking) ? data.falling_ranking : []
      consecutiveRisingProducts.value = Array.isArray(data.consecutive_rising) ? data.consecutive_rising : []
      consecutiveFallingProducts.value = Array.isArray(data.consecutive_falling) ? data.consecutive_falling : []

      ElMessage.success('数据分析加载成功')
    } else {
      throw new Error(response?.message || '获取销售数据失败')
    }
  } catch (error: any) {
    console.error('Error fetching sales data:', error)
    ElMessage.error('数据加载失败: ' + (error.message || '未知错误'))

    // 清空数据以防显示旧数据
    topRisingProducts.value = []
    topFallingProducts.value = []
    consecutiveRisingProducts.value = []
    consecutiveFallingProducts.value = []
  } finally {
    loading.value = false
  }
}

/**
 * 刷新数据
 */
const refreshData = () => {
  fetchSalesData(selectedDate.value)
}

/**
 * 处理日期变化
 */
const handleDateChange = (date: string | undefined) => {
  fetchSalesData(date)
}

// ========== 生命周期 ==========
onMounted(() => {
  // 默认获取当天数据
  fetchSalesData()
})
</script>
