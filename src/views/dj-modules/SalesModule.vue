<template>
  <div id="content-main">
    <div class="object-tools">
      <button @click="goToProductList" class="button">返回产品列表</button>
    </div>
    
    <h1>产品销量分析报告</h1>
    
    <div class="dashboard-grid" v-loading="loading">
      <!-- 销量上升榜 -->
      <div class="dashboard-card">
        <h2>🚀 销量飙升榜 Top 10</h2>
        <table>
          <thead>
            <tr>
              <th>产品名称</th>
              <th>昨日销量</th>
              <th>3天前销量</th>
              <th class="trend-up">销量增幅</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in topRisingProducts" :key="product.sku">
              <td>{{ product.product_name || product.sku }}</td>
              <td>{{ product.yesterday_sales }}</td>
              <td>{{ product.days_ago_3 }}</td>
              <td class="trend-up">+{{ product.sales_difference }}</td>
            </tr>
            <tr v-if="topRisingProducts.length === 0">
              <td colspan="4">暂无明显上升的产品。</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 销量下降榜 -->
      <div class="dashboard-card">
        <h2>📉 销量预警榜 Top 10</h2>
        <table>
          <thead>
            <tr>
              <th>产品名称</th>
              <th>昨日销量</th>
              <th>3天前销量</th>
              <th class="trend-down">销量降幅</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in topFallingProducts" :key="product.sku">
              <td>{{ product.product_name || product.sku }}</td>
              <td>{{ product.yesterday_sales }}</td>
              <td>{{ product.days_ago_3 }}</td>
              <td class="trend-down">{{ product.sales_difference }}</td>
            </tr>
            <tr v-if="topFallingProducts.length === 0">
              <td colspan="4">暂无明显下降的产品。</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 连续上升 -->
      <div class="dashboard-card">
        <h2>📈 连续3日上升产品</h2>
        <table>
          <thead>
            <tr>
              <th>产品名称</th>
              <th>近3日销量 (新 → 旧)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in consecutiveRisingProducts" :key="product.sku">
              <td>{{ product.product_name || product.sku }}</td>
              <td>{{ product.days_ago_1 }} ← {{ product.days_ago_2 }} ← {{ product.days_ago_3 }}</td>
            </tr>
            <tr v-if="consecutiveRisingProducts.length === 0">
              <td colspan="2">暂无连续3日上升的产品。</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 连续下降 -->
      <div class="dashboard-card">
        <h2>📉 连续3日下降产品</h2>
        <table>
          <thead>
            <tr>
              <th>产品名称</th>
              <th>近3日销量 (新 → 旧)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in consecutiveFallingProducts" :key="product.sku">
              <td>{{ product.product_name || product.sku }}</td>
              <td>{{ product.days_ago_1 }} → {{ product.days_ago_2 }} → {{ product.days_ago_3 }}</td>
            </tr>
            <tr v-if="consecutiveFallingProducts.length === 0">
              <td colspan="2">暂无连续3日下降的产品。</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { djangoRequest } from '@utils/request.ts'
import { useRouter } from 'vue-router'

const router = useRouter()

// 数据状态
const loading = ref(false)
const topRisingProducts = ref([])
const topFallingProducts = ref([])
const consecutiveRisingProducts = ref([])
const consecutiveFallingProducts = ref([])

// 获取销售数据
const fetchSalesData = async () => {
  loading.value = true
  try {
    console.log('Fetching sales data...')
    
    const response = await djangoRequest.get('/sales/api/sales-analysis/')
    console.log('Sales API Response:', response.data)
    
    if (response.data.code === 200) {
      const data = response.data.data
      topRisingProducts.value = data.rising_ranking || []
      topFallingProducts.value = data.falling_ranking || []
      consecutiveRisingProducts.value = data.consecutive_rising || []
      consecutiveFallingProducts.value = data.consecutive_falling || []
    } else {
      ElMessage.error(response.data.message || '获取销售数据失败')
    }
  } catch (error) {
    console.error('Error fetching sales data:', error)
    ElMessage.error('网络请求失败')
  } finally {
    loading.value = false
  }
}

// 返回产品列表
const goToProductList = () => {
  router.push('/dj-modules/product-sales-list')
}

// 组件挂载时获取数据
onMounted(() => {
  fetchSalesData()
})
</script>

<style scoped>
/* 完全复制Django admin样式 */
.dashboard-grid { 
  display: grid; 
  grid-template-columns: 1fr 1fr; 
  gap: 20px; 
  margin-top: 20px;
}

.dashboard-card { 
  padding: 1.5em; 
  background-color: #fff; 
  border-radius: 8px; 
  box-shadow: 0 2px 4px rgba(0,0,0,0.1); 
}

.dashboard-card h2 { 
  margin-top: 0; 
  color: #333; 
  border-bottom: 1px solid #eee; 
  padding-bottom: 0.5em;
}

.dashboard-card table { 
  width: 100%; 
  border-collapse: collapse; 
}

.dashboard-card th, 
.dashboard-card td { 
  padding: 8px; 
  text-align: left; 
  border-bottom: 1px solid #ddd; 
}

.dashboard-card th { 
  background-color: #f8f9fa; 
  font-weight: bold; 
}

.trend-up { 
  color: #28a745; 
  font-weight: bold; 
}

.trend-down { 
  color: #dc3545; 
  font-weight: bold; 
}

.object-tools {
  margin-bottom: 20px;
}

.button {
  background: #417690;
  color: white;
  padding: 8px 16px;
  text-decoration: none;
  border-radius: 4px;
  border: none;
  cursor: pointer;
}

.button:hover {
  background: #205067;
}

#content-main {
  padding: 20px;
}

#content-main h1 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #333;
}
</style>