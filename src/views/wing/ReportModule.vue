<template>
  <div class="report-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>竞品分析报告</span>
          <div class="action-buttons">
            <el-select v-model="selectedProducts" multiple filterable placeholder="选择竞品" style="width: 300px" @change="fetchChartData" :multiple-limit="10">
              <el-option v-for="item in productOptions" :key="item.productId" :label="item.productName" :value="item.productId"/>
            </el-select>
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="margin-left: 12px;"
              @change="fetchChartData"
            />
            <el-button type="primary" @click="fetchChartData">刷新</el-button>
          </div>
        </div>
      </template>
      <div style="margin-bottom: 24px;">
        <el-row :gutter="24">
          <el-col :span="12">
            <div ref="salesChart" style="height:320px;"></div>
          </el-col>
          <el-col :span="12">
            <div ref="pvChart" style="height:320px;"></div>
          </el-col>
        </el-row>
        <el-row :gutter="24" style="margin-top:24px;">
          <el-col :span="12">
            <div ref="conversionChart" style="height:320px;"></div>
          </el-col>
          <el-col :span="12">
            <div ref="scatterChart" style="height:320px;"></div>
          </el-col>
        </el-row>
        <el-row :gutter="24" style="margin-top:24px;">
          <el-col :span="12">
            <div ref="brandPieChart" style="height:320px;"></div>
          </el-col>
          <el-col :span="12">
            <div ref="topBarChart" style="height:320px;"></div>
          </el-col>
        </el-row>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import {ref, onMounted, nextTick} from 'vue'
import * as echarts from 'echarts'
import {ElMessage} from 'element-plus'
import request from '@utils/request.ts'
import '@/components/common/CommonStyle.css'
import { useRoute } from 'vue-router'

const route = useRoute()

const productOptions = ref([])
const selectedProducts = ref([])
const dateRange = ref([])

const salesChart = ref(null)
const pvChart = ref(null)
const conversionChart = ref(null)
const scatterChart = ref(null)
const brandPieChart = ref(null)
const topBarChart = ref(null)

// 获取所有竞品选项
const fetchProductOptions = async () => {
  const res = await request.get('/api/v1/wing/pk/page', {params: {pageNum: 0, pageSize: 1000}})
  if (res.data.code === 200) {
    productOptions.value = res.data.data.content.map(item => ({
      productId: item.productId,
      productName: item.productName
    }))
  }
}

// 获取图表数据
const fetchChartData = async () => {
  if (!selectedProducts.value.length) return
  const params = {
    productIds: selectedProducts.value.join(','),
    startTime: dateRange.value?.[0] || '',
    endTime: dateRange.value?.[1] || ''
  }
  const res = await request.get('/api/v1/wing/pk/report', {params})
  if (res.data.code === 200) {
    renderCharts(res.data.data)
  } else {
    ElMessage.error('获取竞品分析数据失败')
  }
}

// 渲染所有图表
function renderCharts(data) {
  // 先清空所有图表
  [salesChart, pvChart, conversionChart, scatterChart, brandPieChart, topBarChart].forEach(refEl => {
    if (refEl.value) {
      const instance = echarts.getInstanceByDom(refEl.value);
      if (instance) instance.dispose();
    }
  });
  nextTick(() => {
    // 1. 销量趋势折线图
    const salesOption = {
      title: {text: '销量趋势'},
      tooltip: {trigger: 'axis'},
      legend: {type: 'scroll', data: data.productNames, bottom: 0},
      xAxis: {type: 'category', data: data.dates, axisLabel: { rotate: 30 }},
      yAxis: {type: 'value', name: '销量'},
      series: data.productNames.map((name, idx) => ({
        name,
        type: 'line',
        data: data.salesTrend[idx]
      })),
      grid: { bottom: 80 }
    }
    if (salesChart.value) {
      echarts.init(salesChart.value).setOption(salesOption)
    }

    // 2. 访问量趋势折线图
    const pvOption = {
      title: {text: '访问量趋势'},
      tooltip: {trigger: 'axis'},
      legend: {type: 'scroll', data: data.productNames, bottom: 0},
      xAxis: {type: 'category', data: data.dates, axisLabel: { rotate: 30 }},
      yAxis: {type: 'value', name: '访问量'},
      series: data.productNames.map((name, idx) => ({
        name,
        type: 'line',
        data: data.pvTrend[idx]
      })),
      grid: { bottom: 80 }
    }
    if (pvChart.value) {
      echarts.init(pvChart.value).setOption(pvOption)
    }

    // 3. 转化率对比柱状图
    const conversionOption = {
      title: {text: '转化率对比'},
      tooltip: {
        trigger: 'item',
        formatter: (params) => `${params.name}<br/>转化率: ${(params.value * 100).toFixed(2)}%`
      },
      xAxis: {type: 'category', data: data.productNames},
      yAxis: {
        type: 'value',
        name: '转化率',
        axisLabel: {
          formatter: (val) => (val * 100).toFixed(2) + '%'
        }
      },
      series: [{
        type: 'bar',
        data: data.conversionRates,
        label: {
          show: true,
          position: 'top',
          formatter: (params) => (params.value * 100).toFixed(2) + '%'
        }
      }]
    }
    if (conversionChart.value) {
      echarts.init(conversionChart.value).setOption(conversionOption)
    }

    // 4. 售价-评分分布散点图
    const scatterOption = {
      title: {text: '售价-评分分布'},
      xAxis: {name: '售价', type: 'value'},
      yAxis: {name: '评分', type: 'value'},
      tooltip: {formatter: p => `产品: ${p.data[2]}<br/>售价: ${p.data[0]}<br/>评分: ${p.data[1]}<br/>销量: ${p.data[3]}`},
      series: [{
        symbolSize: 20,
        data: data.scatterData, // [[售价, 评分, 产品名, 销量], ...]
        type: 'scatter'
      }]
    }
    if (scatterChart.value) {
      echarts.init(scatterChart.value).setOption(scatterOption)
    }

    // 5. 品牌分布饼图
    const brandPieOption = {
      title: {text: '品牌分布', left: 'center'},
      tooltip: {trigger: 'item'},
      legend: {orient: 'vertical', left: 'left'},
      series: [{
        name: '品牌',
        type: 'pie',
        radius: '60%',
        data: data.brandPieData // [{name: '品牌A', value: 123}, ...]
      }]
    }
    if (brandPieChart.value) {
      echarts.init(brandPieChart.value).setOption(brandPieOption)
    }

    // 6. TOP榜单条形图
    const topBarOption = {
      title: {text: '销量TOP10'},
      tooltip: {},
      xAxis: {type: 'value'},
      yAxis: {type: 'category', data: data.topBarNames},
      series: [{type: 'bar', data: data.topBarValues, label: {show: true, position: 'right'}}]
    }
    if (topBarChart.value) {
      echarts.init(topBarChart.value).setOption(topBarOption)
    }
  })
}

onMounted(async () => {
  await fetchProductOptions()
  // 读取路由参数
  const ids = route.query.productIds ? route.query.productIds.split(',') : []
  if (ids.length) {
    selectedProducts.value = ids
    await fetchChartData()
  } else if (productOptions.value.length) {
    selectedProducts.value = [productOptions.value[0].productId]
    await fetchChartData()
  }
})
</script>

<style scoped>
.report-module {
  padding: 20px;
}
</style> 