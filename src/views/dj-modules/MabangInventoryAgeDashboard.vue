<template>
  <div class="age-dashboard">
    <!-- 页面标题 -->
    <div class="dashboard-header">
      <div class="container">
        <div class="row">
          <div class="col-12 text-center">
            <h1 class="display-4 mb-3">马帮库存库龄分析</h1>
            <p class="lead">可视化展示</p>
          </div>
        </div>
      </div>
    </div>

    <div class="container">
      <div class="row">
        <div class="col-12">
          <div class="card shadow">
            <div class="card-header bg-white">
              <div class="d-flex justify-content-between align-items-center">
                <h3 class="card-title mb-0">整体库龄结构</h3>
                <div class="data-date">{{ dataDate }}</div>
              </div>
            </div>
            <div class="card-body">
              <div ref="chartContainer" class="chart-container"></div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="row mt-4">
        <div class="col-12">
          <div class="alert alert-info">
            <h5><i class="fas fa-info-circle"></i> 使用说明</h5>
            <p class="mb-0">点击环形图的任意区间，可以查看该库龄区间的详细SKU库存排行。不同颜色代表不同的库存健康状态：</p>
            <ul class="mt-2 mb-0">
              <li><span class="badge" style="background-color: #28a745;">绿色</span> - 0-30天（健康）</li>
              <li><span class="badge" style="background-color: #007bff;">蓝色</span> - 31-90天（正常）</li>
              <li><span class="badge" style="background-color: #ffc107; color: #212529;">黄色</span> - 91-365天（预警）</li>
              <li><span class="badge" style="background-color: #dc3545;">红色</span> - 365天以上（危险）</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { djangoRequest } from '@utils/request.ts'
import * as echarts from 'echarts'
import { useRouter } from 'vue-router'

const router = useRouter()
const chartContainer = ref(null)
const dataDate = ref('数据加载中...')
let chart = null

// 颜色映射
const colorMapping = {
  '0-30天': '#28a745',
  '31-60天': '#007bff',
  '61-90天': '#007bff',
  '91-365天': '#ffc107',
  '365天以上': '#dc3545'
}

// 图表配置
const chartOption = {
  tooltip: {
    trigger: 'item',
    formatter: function(params) {
      return `库龄区间：${params.name}<br/>库存总量：${params.value}<br/>占比：${params.percent}%`
    }
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    top: 'middle'
  },
  series: [
    {
      name: '库龄分布',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['60%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: true,
        formatter: '{b}\n{c}\n({d}%)'
      },
      emphasis: {
        label: {
          show: true,
          fontSize: '16',
          fontWeight: 'bold'
        },
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      data: []
    }
  ]
}

// 初始化图表
const initChart = () => {
  if (chartContainer.value) {
    chart = echarts.init(chartContainer.value)
    chart.setOption(chartOption)
    
    // 绑定点击事件
    chart.on('click', function(params) {
      if (params.data && params.data.bracket) {
        router.push(`/dj-modules/MabangInventoryAgeDetails?bracket=${params.data.bracket}`)
      }
    })
    
    // 响应式处理
    window.addEventListener('resize', () => {
      chart.resize()
    })
  }
}

// 加载数据
const loadData = async () => {
  try {
    const response = await djangoRequest.get('/inventory/api/mabang-age/summary/')
    
    if (response.data.success) {
      dataDate.value = `数据截止日期：${response.data.latest_date}`
      
      // 处理图表数据
      const chartData = response.data.data.map(item => ({
        name: item.name,
        value: item.value,
        bracket: item.bracket,
        itemStyle: {
          color: colorMapping[item.name] || '#6c757d'
        }
      }))
      
      // 更新图表
      chartOption.series[0].data = chartData
      chart.setOption(chartOption)
    } else {
      ElMessage.error(response.data.message || '加载数据失败')
    }
  } catch (error) {
    console.error('Error:', error)
    ElMessage.error('网络请求失败，请稍后重试')
  }
}

onMounted(() => {
  initChart()
  loadData()
})

onUnmounted(() => {
  if (chart) {
    chart.dispose()
  }
  window.removeEventListener('resize', () => {
    chart?.resize()
  })
})
</script>

<style scoped>
.age-dashboard {
  padding: 0;
}

.dashboard-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem 0;
  margin-bottom: 2rem;
}

.chart-container {
  height: 500px;
  margin: 2rem 0;
}

.data-date {
  font-size: 1.1rem;
  color: #6c757d;
  margin-bottom: 1rem;
}

.container {
  max-width: 1200px;
}
</style>