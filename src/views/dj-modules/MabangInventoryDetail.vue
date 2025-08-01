<template>
  <div class="inventory-detail">
    <div class="container-fluid mt-4">
      <div class="row">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h2>{{ title }}</h2>
            <button @click="goBack" class="btn btn-secondary">
              <i class="fas fa-arrow-left"></i> 返回库存列表
            </button>
          </div>
          
          <!-- 数据更新时间 -->
          <div v-if="latestUpdate" class="update-time">
            <i class="fas fa-clock"></i>
            <strong>数据更新时间:</strong> {{ formatDateTime(latestUpdate) }}
            <span class="badge bg-success ms-2">最新数据</span>
          </div>

          <!-- 汇总信息 -->
          <div class="card mb-4">
            <div class="card-header">
              <h5>SKU汇总信息</h5>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-md-3">
                  <h6>SKU编号</h6>
                  <p class="text-primary">{{ skuNumber }}</p>
                </div>
                <div class="col-md-3">
                  <h6>产品中文名</h6>
                  <p>{{ chineseName || '--' }}</p>
                </div>
                <div class="col-md-3">
                  <h6>7天总销量</h6>
                  <p class="text-success">{{ total7Days }}</p>
                </div>
                <div class="col-md-3">
                  <h6>28天总销量</h6>
                  <p class="text-info">{{ total28Days }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 各仓库详情 -->
          <div class="card">
            <div class="card-header">
              <h5>各仓库库存详情</h5>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <el-table
                  :data="items"
                  v-loading="loading"
                  stripe
                  style="width: 100%"
                >
                  <el-table-column prop="warehouse" label="仓库" width="120" />
                  <el-table-column prop="product_status" label="销售状态" width="120">
                    <template #default="scope">
                      <span class="badge bg-success">{{ scope.row.product_status }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="activity_level" label="活跃度" width="120">
                    <template #default="scope">
                      <span class="badge bg-secondary">{{ scope.row.activity_level || '--' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="sales_7_days" label="7天销量" width="120">
                    <template #default="scope">
                      <span class="text-primary">{{ scope.row.sales_7_days }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="sales_28_days" label="28天销量" width="120">
                    <template #default="scope">
                      <span class="text-success">{{ scope.row.sales_28_days }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="daily_forecast_sales" label="预测日销量" width="120">
                    <template #default="scope">
                      {{ scope.row.daily_forecast_sales || '--' }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="storage_stock" label="仓位库存" width="120" />
                  <el-table-column prop="available_stock" label="可用库存" width="120">
                    <template #default="scope">
                      <span class="text-warning">{{ scope.row.available_stock }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="stock_age_days" label="库龄(天)" width="120">
                    <template #default="scope">
                      <span class="text-danger">{{ (scope.row.stock_age_days || 0).toFixed(1) }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="stock_age_category" label="库龄分类" width="120">
                    <template #default="scope">
                      <span class="badge" :class="getAgeBadgeClass(scope.row.stock_age_days)">
                        {{ scope.row.stock_age_category }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="available_days" label="可售天数" width="120">
                    <template #default="scope">
                      <span class="text-info">{{ scope.row.available_days }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="update_time" label="更新时间" width="180">
                    <template #default="scope">
                      {{ formatDateTime(scope.row.update_time) }}
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>

          <!-- 图表分析 -->
          <div class="row mt-4">
            <div class="col-md-6">
              <div class="card">
                <div class="card-header">
                  <h6>各仓库7天销量分布</h6>
                </div>
                <div class="card-body">
                  <div ref="sales7Chart" class="chart-container"></div>
                </div>
              </div>
            </div>
            <div class="col-md-6">
              <div class="card">
                <div class="card-header">
                  <h6>各仓库库存分布</h6>
                </div>
                <div class="card-body">
                  <div ref="stockChart" class="chart-container"></div>
                </div>
              </div>
            </div>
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
import { useRouter, useRoute } from 'vue-router'
import * as echarts from 'echarts'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const title = ref('库存详情')
const skuNumber = ref('')
const chineseName = ref('')
const total7Days = ref(0)
const total28Days = ref(0)
const items = ref([])
const latestUpdate = ref(null)

let sales7Chart = null
let stockChart = null
const sales7ChartRef = ref(null)
const stockChartRef = ref(null)

// 返回库存列表
const goBack = () => {
  router.push('/dj-modules/InventoryModule')
}

// 获取库龄徽章样式
const getAgeBadgeClass = (age) => {
  if (age <= 14) return 'bg-success'
  if (age <= 28) return 'bg-warning'
  if (age <= 42) return 'bg-info'
  return 'bg-danger'
}

// 格式化日期时间
const formatDateTime = (dateString) => {
  if (!dateString) return '--'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 初始化图表
const initCharts = () => {
  if (sales7ChartRef.value) {
    sales7Chart = echarts.init(sales7ChartRef.value)
  }
  if (stockChartRef.value) {
    stockChart = echarts.init(stockChartRef.value)
  }
}

// 更新图表数据
const updateCharts = () => {
  if (!items.value.length) return
  
  const warehouses = items.value.map(item => item.warehouse)
  const sales7Days = items.value.map(item => item.sales_7_days || 0)
  const storageStock = items.value.map(item => item.storage_stock || 0)
  
  // 7天销量分布图
  if (sales7Chart) {
    sales7Chart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: warehouses
      },
      yAxis: {
        type: 'value'
      },
      series: [{
        name: '7天销量',
        type: 'bar',
        data: sales7Days,
        itemStyle: {
          color: 'rgba(54, 162, 235, 0.8)'
        }
      }]
    })
  }
  
  // 库存分布图
  if (stockChart) {
    const stockData = warehouses.map((warehouse, index) => ({
      name: warehouse,
      value: storageStock[index]
    }))
    
    stockChart.setOption({
      tooltip: {
        trigger: 'item'
      },
      series: [{
        name: '库存分布',
        type: 'pie',
        radius: '50%',
        data: stockData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }]
    })
  }
}

// 加载详情数据
const loadDetailData = async (sku) => {
  loading.value = true
  try {
    const response = await djangoRequest.get(`/inventory/mabang/${sku}/`)
    
    if (response.data.code === 200) {
      const data = response.data.data
      skuNumber.value = data.sku_number
      chineseName.value = data.chinese_name
      total7Days.value = data.total_7_days
      total28Days.value = data.total_28_days
      items.value = data.items
      latestUpdate.value = data.latest_update
      title.value = `${data.sku_number} - 库存详情`
      
      // 更新图表
      setTimeout(() => {
        updateCharts()
      }, 100)
    } else {
      ElMessage.error(response.data.message || '获取数据失败')
    }
  } catch (error) {
    console.error('Error:', error)
    ElMessage.error('网络请求失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const sku = route.params.sku
  if (!sku) {
    ElMessage.error('缺少SKU参数')
    router.push('/dj-modules/InventoryModule')
    return
  }
  
  initCharts()
  loadDetailData(sku)
  
  // 响应式处理
  window.addEventListener('resize', () => {
    sales7Chart?.resize()
    stockChart?.resize()
  })
})

onUnmounted(() => {
  sales7Chart?.dispose()
  stockChart?.dispose()
  window.removeEventListener('resize', () => {
    sales7Chart?.resize()
    stockChart?.resize()
  })
})
</script>

<style scoped>
.inventory-detail {
  padding: 20px;
}

.update-time {
  background: #e9ecef;
  padding: 10px;
  border-radius: 5px;
  margin-bottom: 20px;
}

.chart-container {
  height: 300px;
}

.container-fluid {
  max-width: 1400px;
}
</style>