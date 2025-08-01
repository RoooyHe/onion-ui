<template>
  <div class="product-sales-list">
    <div class="content-title">
      <h1>产品销量统计</h1>
      <div style="margin: 5px 0;">
        <button 
          @click="showAnalysisReport" 
          class="button default" 
          style="background: #417690; color: white; padding: 8px 16px; text-decoration: none; border-radius: 4px; border: none; cursor: pointer;"
        >
          📊 查看销量分析报告
        </button>
      </div>
    </div>

    <!-- 搜索和过滤 -->
    <div class="module filtered" id="changelist">
      <div id="toolbar">
        <form id="changelist-search" method="get" @submit.prevent="handleSearch">
          <div>
            <label for="searchbar">搜索:</label>
            <input 
              type="text" 
              size="40" 
              name="q" 
              v-model="searchQuery"
              id="searchbar" 
              placeholder="商品ID, 产品名称"
            >
            <input type="submit" value="搜索">
            <button type="button" @click="clearSearch" v-if="searchQuery">清除</button>
          </div>
        </form>
      </div>

      <!-- 数据表格 -->
      <div class="results" v-loading="loading">
        <table id="result_list">
          <thead>
            <tr>
              <th scope="col" class="sortable">
                <div class="text">
                  <a href="#" @click.prevent="sortBy('product_id')">商品ID</a>
                </div>
              </th>
              <th scope="col">
                <div class="text">选项ID</div>
              </th>
              <th scope="col" class="sortable">
                <div class="text">
                  <a href="#" @click.prevent="sortBy('vendor_item_name')">产品名称</a>
                </div>
              </th>
              <th scope="col" class="sortable">
                <div class="text">
                  <a href="#" @click.prevent="sortBy('sales_price')">销售价格</a>
                </div>
              </th>
              <th scope="col" class="sortable">
                <div class="text">
                  <a href="#" @click.prevent="sortBy('sum_last_5_days')">近5日总销量</a>
                </div>
              </th>
              <th scope="col">1天前销量</th>
              <th scope="col">2天前销量</th>
              <th scope="col">3天前销量</th>
              <th scope="col">4天前销量</th>
              <th scope="col">5天前销量</th>
              <th scope="col" class="sortable">
                <div class="text">
                  <a href="#" @click.prevent="sortBy('update_time')">更新时间</a>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(product, index) in paginatedProducts" :key="product.product_id" :class="index % 2 === 0 ? 'row1' : 'row2'">
              <td>{{ product.product_id }}</td>
              <td>{{ product.vendor_item_id || '-' }}</td>
              <td>{{ product.vendor_item_name || '-' }}</td>
              <td>{{ product.sales_price ? '¥' + product.sales_price : '-' }}</td>
              <td><strong>{{ product.sum_last_5_days }}</strong></td>
              <td>{{ product.days_ago_1 }}</td>
              <td>{{ product.days_ago_2 }}</td>
              <td>{{ product.days_ago_3 }}</td>
              <td>{{ product.days_ago_4 }}</td>
              <td>{{ product.days_ago_5 }}</td>
              <td>{{ formatDateTime(product.update_time) }}</td>
            </tr>
            <tr v-if="paginatedProducts.length === 0">
              <td colspan="11" style="text-align: center; padding: 20px;">暂无数据</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页 -->
      <div class="paginator" v-if="totalPages > 1">
        <span class="step-links">
          <a href="#" @click.prevent="goToPage(1)" v-if="currentPage > 1">首页</a>
          <a href="#" @click.prevent="goToPage(currentPage - 1)" v-if="currentPage > 1">上一页</a>
          
          <span class="current">
            第 {{ currentPage }} 页，共 {{ totalPages }} 页
          </span>
          
          <a href="#" @click.prevent="goToPage(currentPage + 1)" v-if="currentPage < totalPages">下一页</a>
          <a href="#" @click.prevent="goToPage(totalPages)" v-if="currentPage < totalPages">末页</a>
        </span>
        
        <span class="page-info">
          共 {{ filteredProducts.length }} 条记录
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { djangoRequest } from '@utils/request.ts'
import { useRouter } from 'vue-router'

const router = useRouter()

// 数据状态
const loading = ref(false)
const products = ref([])
const searchQuery = ref('')
const sortField = ref('sum_last_5_days')
const sortOrder = ref('desc')
const currentPage = ref(1)
const pageSize = ref(100)

// 计算属性
const filteredProducts = computed(() => {
  let filtered = products.value
  
  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(product => 
      product.product_id.toLowerCase().includes(query) ||
      (product.vendor_item_name && product.vendor_item_name.toLowerCase().includes(query))
    )
  }
  
  // 排序
  filtered.sort((a, b) => {
    let aVal = a[sortField.value]
    let bVal = b[sortField.value]
    
    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase()
      bVal = bVal.toLowerCase()
    }
    
    if (sortOrder.value === 'asc') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })
  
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

// 方法
const fetchProductsData = async () => {
  loading.value = true
  try {
    console.log('Fetching products data...')
    
    const response = await djangoRequest.get('/sales/api/products-list/')
    console.log('Products API Response:', response.data)
    
    if (response.data.code === 200) {
      products.value = response.data.data || []
    } else {
      ElMessage.error(response.data.message || '获取产品数据失败')
    }
  } catch (error) {
    console.error('Error fetching products data:', error)
    ElMessage.error('网络请求失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const clearSearch = () => {
  searchQuery.value = ''
  currentPage.value = 1
}

const sortBy = (field) => {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'desc'
  }
  currentPage.value = 1
}

const goToPage = (page) => {
  currentPage.value = page
}

const showAnalysisReport = () => {
  // 跳转到销量分析报告页面
  router.push('/dj-modules/sales')
}

const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

// 组件挂载时获取数据
onMounted(() => {
  fetchProductsData()
})
</script>

<style scoped>
/* Django admin 样式 */
.product-sales-list {
  padding: 20px;
}

.content-title h1 {
  margin: 0 0 10px 0;
  font-size: 24px;
  color: #333;
}

.module {
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
}

#toolbar {
  background: #f8f9fa;
  border-bottom: 1px solid #ddd;
  padding: 10px;
}

#toolbar form {
  margin: 0;
}

#toolbar input[type="text"] {
  padding: 5px;
  border: 1px solid #ccc;
  border-radius: 3px;
  margin: 0 5px;
}

#toolbar input[type="submit"], #toolbar button {
  padding: 5px 10px;
  background: #417690;
  color: white;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  margin: 0 2px;
}

#toolbar button {
  background: #6c757d;
}

.results {
  overflow-x: auto;
}

#result_list {
  width: 100%;
  border-collapse: collapse;
}

#result_list th {
  background: #f8f9fa;
  border-bottom: 1px solid #ddd;
  padding: 8px;
  text-align: left;
  font-weight: bold;
}

#result_list th a {
  color: #333;
  text-decoration: none;
}

#result_list th a:hover {
  color: #417690;
}

#result_list td {
  padding: 8px;
  border-bottom: 1px solid #eee;
}

.row1 {
  background: #fff;
}

.row2 {
  background: #f9f9f9;
}

.paginator {
  background: #f8f9fa;
  border-top: 1px solid #ddd;
  padding: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.step-links a {
  color: #417690;
  text-decoration: none;
  margin: 0 5px;
  padding: 5px 8px;
  border: 1px solid #ddd;
  border-radius: 3px;
}

.step-links a:hover {
  background: #f0f0f0;
}

.current {
  margin: 0 10px;
  font-weight: bold;
}

.page-info {
  color: #666;
}
</style>