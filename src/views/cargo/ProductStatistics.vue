<template>
  <div class="app-container">
    <el-card>
      <div slot="header">
        <span>产品统计</span>
      </div>

      <!-- 统计卡片 -->
      <el-row :gutter="20" style="margin-bottom: 20px;">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-label">产品总数</div>
              <div class="stat-value">{{ statistics.totalProducts }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-label">平均销量</div>
              <div class="stat-value">{{ statistics.averageSales }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-label">平均转化率</div>
              <div class="stat-value">{{ (statistics.averageConversionRate * 100).toFixed(2) }}%</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-label">热门品牌</div>
              <div class="stat-value">{{ statistics.topBrand }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 图表区域 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card>
            <div slot="header">
              <span>热销产品 Top 10</span>
            </div>
            <div ref="topSellingChart" style="height: 400px;"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <div slot="header">
              <span>高评分产品 Top 10</span>
            </div>
            <div ref="topRatedChart" style="height: 400px;"></div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref, watch} from 'vue'
import * as echarts from 'echarts'
import type {StatisticsData} from "@/types/customer/answer.ts";
import {getStatistics, getTopRatedProducts, getTopSellingProducts} from "@api/cargo/categoryProduct.ts";
import type {CategoriesProduct} from "@/types/cargo/categoryProduct.ts";

// 定义变量
const statistics = ref<StatisticsData>({
  totalProducts: 0,
  averageSales: 0,
  averageConversionRate: 0,
  topBrand: ''
})

const topSellingChart = ref()
const topRatedChart = ref()
const categoryId = ref('')

// 生命周期
onMounted(() => {
  loadStatistics()
})

// 加载统计信息
const loadStatistics = async () => {
  try {
    const stats = await getStatistics(categoryId.value)
    statistics.value = stats
    loadTopSellingProducts()
    loadTopRatedProducts()
  } catch (error) {
    console.error('加载统计失败', error)
  }
}

// 加载热销产品
const loadTopSellingProducts = async () => {
  try {
    const products = await getTopSellingProducts(categoryId.value, 10)
    renderTopSellingChart(products)
  } catch (error) {
    console.error('加载热销产品失败', error)
  }
}

// 加载高评分产品
const loadTopRatedProducts = async () => {
  try {
    const products = await getTopRatedProducts(categoryId.value, 10)
    renderTopRatedChart(products)
  } catch (error) {
    console.error('加载高评分产品失败', error)
  }
}

// 渲染热销产品图表
const renderTopSellingChart = (products: CategoriesProduct[]) => {
  const chart = echarts.init(topSellingChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {type: 'shadow'}
    },
    xAxis: {
      type: 'category',
      data: products.map(p => p.productName?.substring(0, 10) + '...'),
      axisLabel: {rotate: 45}
    },
    yAxis: {type: 'value'},
    series: [{
      name: '销量',
      type: 'bar',
      data: products.map(p => p.salesLast28d),
      itemStyle: {color: '#409EFF'}
    }]
  }
  chart.setOption(option)
}

// 渲染高评分产品图表
const renderTopRatedChart = (products: CategoriesProduct[]) => {
  const chart = echarts.init(topRatedChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {type: 'shadow'}
    },
    xAxis: {
      type: 'category',
      data: products.map(p => p.productName?.substring(0, 10) + '...'),
      axisLabel: {rotate: 45}
    },
    yAxis: {type: 'value'},
    series: [{
      name: '评分',
      type: 'bar',
      data: products.map(p => parseFloat(p.starRating || '0')),
      itemStyle: {color: '#67C23A'}
    }]
  }
  chart.setOption(option)
}

// 监听分类ID变化
watch(categoryId, () => {
  loadStatistics()
})
</script>
