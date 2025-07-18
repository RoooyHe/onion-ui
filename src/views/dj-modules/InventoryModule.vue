<template>
  <div id="content-main">
    <h1>马帮库存管理 (按SKU分组)</h1>
    
    <div class="module">
      <!-- 搜索表单 -->
      <form method="GET" class="row" style="margin-bottom: 20px; padding: 15px; background: #f0f0f0; border-radius: 5px;" @submit.prevent="handleSearch">
        <div style="display: flex; align-items: flex-start; gap: 15px;">
          <div class="form-group">
            <label for="q">搜索SKU/产品名:</label>
            <input 
              type="text" 
              id="q" 
              name="q" 
              v-model="searchParams.q"
              placeholder="输入SKU或产品名" 
              style="width: 200px;"
            >
          </div>

          <div class="form-group">
            <label for="warehouse">仓库:</label>
            <select id="warehouse" name="warehouse" v-model="searchParams.warehouse" style="width: 200px;">
              <option value="">全部仓库</option>
              <option value="默认仓库">默认仓库</option>
              <option value="王林">王林</option>
              <option value="首尔仓">首尔仓</option>
              <option value="JT韩仓">JT韩仓</option>
              <option value="测评仓">测评仓</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="stock_age_category">库龄分类:</label>
            <select id="stock_age_category" name="stock_age_category" v-model="searchParams.stock_age_category" style="width: 200px;">
              <option value="">全部库龄</option>
              <option value="14天以内">14天以内</option>
              <option value="14-28天">14-28天</option>
              <option value="28-42天">28-42天</option>
              <option value="42-90天">42-90天</option>
              <option value="90天以上">90天以上</option>
            </select>
          </div>
          
          <div class="form-group" style="display: flex; align-items: flex-end; gap: 10px;">
            <button 
              type="submit" 
              class="button" 
              style="width: 80px; height: 30px; padding: 0; border: none; box-sizing: border-box;"
            >
              搜索
            </button>
            <button 
              type="button"
              @click="handleReset"
              class="button" 
              style="width: 80px; height: 30px; padding: 0; border: none; box-sizing: border-box; display: flex; align-items: center; justify-content: center; text-decoration: none; color: white !important;"
            >
              重置
            </button>
          </div>
        </div>
      </form>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="text-center" style="padding: 40px;">
        <div class="spinner-border" role="status">
          <span class="sr-only">Loading...</span>
        </div>
        <p class="mt-2">正在加载数据...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="text-center" style="padding: 40px;">
        <div class="alert alert-danger">
          <h4>数据加载失败</h4>
          <p>{{ error }}</p>
          <button @click="fetchInventoryData" class="button">重新加载</button>
        </div>
      </div>
      
      <!-- 结果显示 -->
      <div v-else class="results">
        <div class="summary">
          <h3>找到 {{ totalCount }} 个SKU (按7天销量降序排列)</h3>
          <p class="text-muted">显示每个SKU中7天销量最高的记录，点击\"查看详情\"展开该SKU的所有记录</p>
          
          <!-- 动销率统计 -->
          <div style="margin-top: 15px; padding: 10px; background-color: #e8f5e8; border-radius: 5px; border-left: 4px solid #28a745;">
            <strong>📊 动销率统计：</strong>
            <span style="color: #28a745; font-weight: bold; font-size: 16px;">{{ salesTurnoverRate }}%</span>
            <span style="color: #6c757d; margin-left: 10px;">
              (动销SKU: {{ activeSku }} / 有效SKU: {{ validSku }})
            </span>
            <br>
            <small style="color: #6c757d;">动销SKU定义：7天或28天内有销售记录的SKU | 有效SKU：有销售记录或有仓位库存的SKU</small>
          </div>
        </div>
        
        <!-- 无数据提示 -->
        <div v-if="skuGroups.length === 0" class="text-center" style="padding: 40px;">
          <p class="text-muted">暂无数据</p>
        </div>
        
        <!-- SKU分组列表 -->
        <div v-for="item in skuGroups" :key="item.sku" class="sku-group">
          <div class="sku-header">
            <div>
              <h4>
                <strong>{{ item.sku }}</strong>
                - {{ item.chinese_name }}
                <span class="badge">{{ item.warehouse_count }} 个仓库</span>
                <button 
                  @click="viewDetails(item.sku)"
                  class="button" 
                  style="margin-left: 10px; color: white !important;"
                >
                  查看所有仓库详情
                </button>
              </h4>
              <p>
                <span class="text-muted">热门仓库: {{ item.top_warehouse }}</span> |
                <span class="text-muted">销售状态: {{ item.sales_status }}</span> |
                <span class="text-muted">活跃度: {{ item.activity_level }}</span>
              </p>
            </div>
            
            <!-- SKU统计数据 -->
            <div class="sku-stats">
              <div class="stat-item">
                <div class="text-success">{{ item.sales_7_days }}</div>
                <small>7天总销量</small>
              </div>
              <div class="stat-item">
                <div class="text-info">{{ item.sales_28_days }}</div>
                <small>28天总销量</small>
              </div>
              <div class="stat-item">
                <div class="text-warning">{{ item.available_stock }}</div>
                <small>可用库存</small>
              </div>
              <div class="stat-item">
                <div>{{ item.warehouse_stock }}</div>
                <small>仓位库存</small>
              </div>
              <div class="stat-item">
                <div class="text-danger">{{ item.avg_inventory_age }}</div>
                <small>库龄(天)</small>
              </div>
              <div class="stat-item">
                <div class="text-muted">{{ item.age_category }}</div>
                <small>库龄分类</small>
              </div>
              <!-- 周转率显示 -->
              <div class="stat-item">
                <div class="text-primary">{{ item.turnover_rate_7_days }}</div>
                <small>7天周转率</small>
              </div>
              <div class="stat-item">
                <div class="text-info">{{ item.turnover_days_7_days }}天</div>
                <small>7天周转天数</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const error = ref('')
const skuGroups = ref([])
const totalCount = ref(0)
const salesTurnoverRate = ref(0)
const activeSku = ref(0)
const validSku = ref(0)

// 搜索参数
const searchParams = ref({
  q: '',
  warehouse: '',
  stock_age_category: ''
})

// 获取库存数据
// 在 fetchInventoryData 函数中修改API路径
const fetchInventoryData = async () => {
  loading.value = true
  error.value = ''
  
  try {
    // 修改API路径从 '/api/inventory/mabang/' 到 '/inventory/api/mabang/'
    const response = await axios.get('/inventory/api/mabang/', {
      params: searchParams.value
    })
    
    if (response.data && response.data.success) {
      const data = response.data.data
      skuGroups.value = data.sku_groups || []
      totalCount.value = data.total_count || 0
      salesTurnoverRate.value = data.sales_turnover_rate || 0
      activeSku.value = data.active_sku || 0
      validSku.value = data.valid_sku || 0
    } else {
      error.value = response.data?.message || 'API返回数据格式错误'
      console.error('API返回错误:', response.data)
    }
  } catch (err) {
    error.value = `网络请求失败: ${err.message}`
    console.error('获取库存数据失败:', err)
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  fetchInventoryData()
}

// 重置处理
const handleReset = () => {
  searchParams.value = {
    q: '',
    warehouse: '',
    stock_age_category: ''
  }
  fetchInventoryData()
}

// 查看详情
const viewDetails = (sku) => {
  router.push(`/inventory/detail/${sku}`)
}

// 组件挂载时获取数据
onMounted(() => {
  fetchInventoryData()
})
</script>

<style scoped>
/* Django Admin 样式 */
#content-main {
  padding: 20px;
  background: white;
}

#content-main h1 {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #333;
}

.module {
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-group label {
  font-weight: bold;
  color: #333;
  font-size: 13px;
}

.form-group input,
.form-group select {
  padding: 6px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 13px;
}

.button {
  background: #417690;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  text-align: center;
}

.button:hover {
  background: #205067;
}

.results {
  padding: 15px;
}

.summary h3 {
  font-size: 18px;
  margin-bottom: 10px;
  color: #333;
}

.text-muted {
  color: #6c757d;
}

.sku-group {
  border: 1px solid #ddd;
  border-radius: 5px;
  margin-bottom: 15px;
  background: white;
}

.sku-header {
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.sku-header h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #333;
}

.sku-header h4 strong {
  color: #417690;
}

.badge {
  background: #6c757d;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  margin-left: 10px;
}

.sku-stats {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.stat-item {
  text-align: center;
  min-width: 80px;
}

.stat-item div {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 2px;
}

.stat-item small {
  font-size: 11px;
  color: #6c757d;
}

.text-success {
  color: #28a745 !important;
}

.text-info {
  color: #17a2b8 !important;
}

.text-warning {
  color: #ffc107 !important;
}

.text-danger {
  color: #dc3545 !important;
}

.text-primary {
  color: #007bff !important;
}

.alert {
  padding: 15px;
  margin-bottom: 20px;
  border: 1px solid transparent;
  border-radius: 4px;
}

.alert-danger {
  color: #721c24;
  background-color: #f8d7da;
  border-color: #f5c6cb;
}

.spinner-border {
  width: 3rem;
  height: 3rem;
  border: 0.25em solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spinner-border 0.75s linear infinite;
}

@keyframes spinner-border {
  to {
    transform: rotate(360deg);
  }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.text-center {
  text-align: center;
}

.mt-2 {
  margin-top: 0.5rem;
}
</style>