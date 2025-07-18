<template>
  <div class="age-details">
    <div class="container-fluid mt-4">
      <div class="row">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h2>{{ pageTitle }}</h2>
            <button @click="goBack" class="btn btn-secondary">
              <i class="fas fa-arrow-left"></i> 返回仪表盘
            </button>
          </div>
          
          <div class="card shadow">
            <div class="card-header bg-white">
              <div class="d-flex justify-content-between align-items-center">
                <h5 class="card-title mb-0">SKU库存排行</h5>
                <div class="text-muted">{{ dataInfo }}</div>
              </div>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <el-table
                  :data="tableData"
                  v-loading="loading"
                  stripe
                  style="width: 100%"
                  :default-sort="{prop: 'bracket_inventory', order: 'descending'}"
                >
                  <el-table-column prop="sku" label="SKU编码" width="180" />
                  <el-table-column prop="product_name" label="产品名称" min-width="200" />
                  <el-table-column prop="warehouse" label="仓库" width="120" />
                  <el-table-column 
                    prop="bracket_inventory" 
                    label="该区间库存数" 
                    width="150"
                    sortable
                  >
                    <template #default="scope">
                      <strong class="text-primary">{{ scope.row.bracket_inventory }}</strong>
                    </template>
                  </el-table-column>
                  <el-table-column prop="total_inventory" label="总库存数" width="120" sortable />
                </el-table>
              </div>
              
              <!-- 分页 -->
              <div class="d-flex justify-content-center mt-4" v-if="total > 0">
                <el-pagination
                  v-model:current-page="currentPage"
                  v-model:page-size="pageSize"
                  :page-sizes="[25, 50, 100, 200]"
                  :total="total"
                  layout="total, sizes, prev, pager, next, jumper"
                  @size-change="handleSizeChange"
                  @current-change="handleCurrentChange"
                />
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
import { ElMessage } from 'element-plus'
import { djangoRequest } from '@/api/request'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const tableData = ref([])
const pageTitle = ref('库存库龄明细')
const dataInfo = ref('数据加载中...')
const currentPage = ref(1)
const pageSize = ref(25)
const total = ref(0)

// 库龄区间名称映射
const bracketNames = {
  '0-30': '0-30天',
  '30-60': '31-60天',
  '60-90': '61-90天',
  '90-365': '91-365天',
  'over-365': '365天以上'
}

// 返回仪表盘
const goBack = () => {
  router.push('/dj-modules/MabangInventoryAgeDashboard')
}

// 加载明细数据
const loadDetailsData = async (bracket) => {
  loading.value = true
  try {
    const response = await djangoRequest.get('/inventory/api/mabang-age/details/', {
      params: { bracket }
    })
    
    if (response.data.success) {
      tableData.value = response.data.data
      total.value = response.data.total_count
      dataInfo.value = `数据截止：${response.data.latest_date} | 共 ${response.data.total_count} 条记录`
    } else {
      ElMessage.error(response.data.message || '加载数据失败')
    }
  } catch (error) {
    console.error('Error:', error)
    ElMessage.error('网络请求失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
  // 这里可以添加重新加载数据的逻辑
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  // 这里可以添加重新加载数据的逻辑
}

onMounted(() => {
  const bracket = route.query.bracket
  if (!bracket) {
    ElMessage.error('缺少库龄区间参数')
    router.push('/dj-modules/MabangInventoryAgeDashboard')
    return
  }
  
  // 更新页面标题
  const bracketName = bracketNames[bracket] || bracket
  pageTitle.value = `'${bracketName}'库龄区间的SKU库存排行`
  
  // 加载数据
  loadDetailsData(bracket)
})
</script>

<style scoped>
.age-details {
  padding: 20px;
}

.container-fluid {
  max-width: 1400px;
}
</style>