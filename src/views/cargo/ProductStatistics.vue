<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>产品统计</span>
        </div>
      </template>

      <!-- 图表筛选区域 -->
      <div class="chart-filter">
        <el-form :inline="true" :model="filterForm">
          <el-form-item label="分类ID">
            <el-input v-model="filterForm.categoryId" placeholder="请输入分类ID" clearable style="width: 200px;"/>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleFilter" :icon="Search">查询</el-button>
            <el-button @click="resetFilter" :icon="Refresh">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 统计卡片 -->
      <el-row :gutter="20" style="margin-bottom: 20px;">
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-label">产品总数</div>
              <div class="stat-value">{{ statistics.totalProducts || 0 }}</div>
              <div class="stat-icon" style="background-color: #409eff;">
                <el-icon>
                  <Collection/>
                </el-icon>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-label">平均销量</div>
              <div class="stat-value">{{ formatNumber(statistics.averageSales) || 0 }}</div>
              <div class="stat-icon" style="background-color: #67c23a;">
                <el-icon>
                  <TrendCharts/>
                </el-icon>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-label">平均转化率</div>
              <div class="stat-value">{{ formatPercentage(statistics.averageConversionRate) }}</div>
              <div class="stat-icon" style="background-color: #e6a23c;">
                <el-icon>
                  <DataLine/>
                </el-icon>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-label">热门品牌</div>
              <div class="stat-value">{{ statistics.topBrand || '-' }}</div>
              <div class="stat-icon" style="background-color: #f56c6c;">
                <el-icon>
                  <HotWater/>
                </el-icon>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>



      <!-- 图表区域 -->
      <el-row :gutter="20">
        <el-col :span="12" :xs="24" :sm="24" :md="12">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <span>热销产品 Top 10</span>
                <el-button type="text" @click="refreshTopSellingChart" :icon="Refresh" size="small">刷新</el-button>
              </div>
            </template>
            <div ref="topSellingChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :span="12" :xs="24" :sm="24" :md="12">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <span>高评分产品 Top 10</span>
                <el-button type="text" @click="refreshTopRatedChart" :icon="Refresh" size="small">刷新</el-button>
              </div>
            </template>
            <div ref="topRatedChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import {onBeforeUnmount, onMounted, reactive, ref} from 'vue'
import * as echarts from 'echarts'
import {useRoute} from 'vue-router'
import {ElMessage} from 'element-plus'
import {Collection, DataLine, HotWater, Refresh, Search, TrendCharts} from '@element-plus/icons-vue'
import {getStatistics, getTopRatedProducts, getTopSellingProducts} from "@api/cargo/categoryProduct.ts"
import type {CategoriesProduct, ProductStatistics} from "@/types/cargo/categoryProduct.ts"

// ========== 类型定义 ==========
interface FilterForm {
  categoryId: string
}

// ========== 响应式数据 ==========
const statistics = ref<ProductStatistics>({
  totalProducts: 0,
  averageSales: 0,
  averageConversionRate: 0,
  topBrand: ''
})

const topSellingChartRef = ref<HTMLDivElement | null>(null)
const topRatedChartRef = ref<HTMLDivElement | null>(null)
const topSellingChart = ref<echarts.ECharts | null>(null)
const topRatedChart = ref<echarts.ECharts | null>(null)

const filterForm = reactive<FilterForm>({
  categoryId: ''
})

const loading = ref({
  statistics: false,
  topSelling: false,
  topRated: false
})

// ========== 路由相关 ==========
const route = useRoute()

// ========== 工具函数 ==========
const formatNumber = (num: number | undefined): string => {
  if (!num) return '0'
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString()
}

const formatPercentage = (rate: number | undefined): string => {
  if (!rate) return '0%'
  return (rate * 100).toFixed(2) + '%'
}

// ========== 图表相关方法 ==========
const initCharts = () => {
  if (topSellingChartRef.value) {
    topSellingChart.value = echarts.init(topSellingChartRef.value)
  }
  if (topRatedChartRef.value) {
    topRatedChart.value = echarts.init(topRatedChartRef.value)
  }

  // 监听窗口大小变化
  window.addEventListener('resize', resizeCharts)
}

const resizeCharts = () => {
  topSellingChart.value?.resize()
  topRatedChart.value?.resize()
}

const disposeCharts = () => {
  topSellingChart.value?.dispose()
  topRatedChart.value?.dispose()
  window.removeEventListener('resize', resizeCharts)
}

// ========== 数据加载方法 ==========
/**
 * 加载统计信息
 */
const loadStatistics = async () => {
  loading.value.statistics = true
  try {
    const response = await getStatistics(filterForm.categoryId)
    if (response.code === 200) {
      statistics.value = response.data || {
        totalProducts: 0,
        averageSales: 0,
        averageConversionRate: 0,
        topBrand: ''
      }

      // 加载图表数据
      await Promise.all([
        loadTopSellingProducts(),
        loadTopRatedProducts()
      ])
    } else {
      throw new Error(response.message || '获取统计信息失败')
    }
  } catch (error: any) {
    ElMessage.error('加载统计失败: ' + (error.message || '未知错误'))
    console.error('加载统计失败', error)
  } finally {
    loading.value.statistics = false
  }
}

/**
 * 加载热销产品
 */
const loadTopSellingProducts = async () => {
  loading.value.topSelling = true
  try {
    const response = await getTopSellingProducts(filterForm.categoryId, 10)
    if (response.code === 200) {
      renderTopSellingChart(response.data || [])
    } else {
      throw new Error(response.message || '获取热销产品失败')
    }
  } catch (error: any) {
    ElMessage.error('加载热销产品失败: ' + (error.message || '未知错误'))
    console.error('加载热销产品失败', error)
    // 渲染空图表
    renderTopSellingChart([])
  } finally {
    loading.value.topSelling = false
  }
}

/**
 * 加载高评分产品
 */
const loadTopRatedProducts = async () => {
  loading.value.topRated = true
  try {
    const response = await getTopRatedProducts(filterForm.categoryId, 10)
    if (response.code === 200) {
      renderTopRatedChart(response.data || [])
    } else {
      throw new Error(response.message || '获取高评分产品失败')
    }
  } catch (error: any) {
    ElMessage.error('加载高评分产品失败: ' + (error.message || '未知错误'))
    console.error('加载高评分产品失败', error)
    // 渲染空图表
    renderTopRatedChart([])
  } finally {
    loading.value.topRated = false
  }
}

/**
 * 渲染热销产品图表
 */
const renderTopSellingChart = (products: CategoriesProduct[]) => {
  if (!topSellingChart.value || !topSellingChartRef.value) return

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: (params: any) => {
        const item = params[0]
        return `${item.name}<br/>销量: ${item.value}`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: products.map(p => p.productName ? p.productName.substring(0, 15) + (p.productName.length > 15 ? '...' : '') : '未知产品'),
      axisLabel: {
        rotate: 45,
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      name: '销量'
    },
    series: [{
      name: '销量',
      type: 'bar',
      barWidth: '60%',
      data: products.map(p => p.salesLast28d || 0),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {offset: 0, color: '#83bff6'},
          {offset: 0.5, color: '#188df0'},
          {offset: 1, color: '#188df0'}
        ])
      },
      emphasis: {
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {offset: 0, color: '#2378f7'},
            {offset: 0.7, color: '#2378f7'},
            {offset: 1, color: '#83bff6'}
          ])
        }
      }
    }]
  }

  topSellingChart.value.setOption(option, true)
}

/**
 * 渲染高评分产品图表
 */
const renderTopRatedChart = (products: CategoriesProduct[]) => {
  if (!topRatedChart.value || !topRatedChartRef.value) return

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: (params: any) => {
        const item = params[0]
        return `${item.name}<br/>评分: ${item.value}`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: products.map(p => p.productName ? p.productName.substring(0, 15) + (p.productName.length > 15 ? '...' : '') : '未知产品'),
      axisLabel: {
        rotate: 45,
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      name: '评分',
      min: 0,
      max: 5
    },
    series: [{
      name: '评分',
      type: 'bar',
      barWidth: '60%',
      data: products.map(p => parseFloat(p.starRating || '0')),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {offset: 0, color: '#a1e9a1'},
          {offset: 0.5, color: '#67c23a'},
          {offset: 1, color: '#67c23a'}
        ])
      },
      emphasis: {
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {offset: 0, color: '#71dd71'},
            {offset: 0.7, color: '#71dd71'},
            {offset: 1, color: '#a1e9a1'}
          ])
        }
      }
    }]
  }

  topRatedChart.value.setOption(option, true)
}

// ========== 操作方法 ==========
/**
 * 处理筛选
 */
const handleFilter = () => {
  loadStatistics()
}

/**
 * 重置筛选
 */
const resetFilter = () => {
  filterForm.categoryId = ''
  loadStatistics()
}

/**
 * 刷新热销图表
 */
const refreshTopSellingChart = () => {
  loadTopSellingProducts()
}

/**
 * 刷新评分图表
 */
const refreshTopRatedChart = () => {
  loadTopRatedProducts()
}

// ========== 生命周期 ==========
onMounted(async () => {
  // 初始化图表
  initCharts()

  // 读取路由参数
  if (route.query.categoryId) {
    filterForm.categoryId = route.query.categoryId as string
  }

  // 加载数据
  await loadStatistics()
})

onBeforeUnmount(() => {
  // 销毁图表
  disposeCharts()
})
</script>

<style scoped lang="scss">
.app-container {

  .chart-filter {
    margin-bottom: 20px;
    padding: 16px;
    background-color: #f5f7fa;
    border-radius: 4px;

    :deep(.el-form-item) {
      margin-bottom: 0;
      margin-right: 16px;
    }
  }

  .chart-card {
    margin-bottom: 20px;

    :deep(.el-card__body) {
      padding: 0;
    }
  }

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .chart-container {
    height: 400px;
    width: 100%;
  }

  // 响应式设计
  @media (max-width: 768px) {
    padding: 12px;

    .stat-item {
      padding: 16px;

      .stat-value {
        font-size: 20px;
      }

      .stat-icon {
        width: 40px;
        height: 40px;

        .el-icon {
          font-size: 20px;
        }
      }
    }

    :deep(.el-col) {
      margin-bottom: 16px;
    }

    .chart-container {
      height: 300px;
    }
  }
}
</style>
