<template>
  <div class="sales-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>销售分析</span>
          <div class="action-buttons">
            <el-button type="primary" @click="refreshData">刷新数据</el-button>
          </div>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" style="margin-bottom: 20px;">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ salesStats.totalProducts }}</div>
              <div class="stat-label">总产品数</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ salesStats.risingProducts }}</div>
              <div class="stat-label">销量上升产品</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ salesStats.fallingProducts }}</div>
              <div class="stat-label">销量下降产品</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ salesStats.stableProducts }}</div>
              <div class="stat-label">销量稳定产品</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 销量排行榜 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>销量上升排行榜</span>
            </template>
            <el-table :data="risingRanking" height="300px">
              <el-table-column prop="sku" label="SKU" width="120" />
              <el-table-column prop="sales_difference" label="销量增长" width="100">
                <template #default="scope">
                  <span style="color: #67C23A;">+{{ scope.row.sales_difference }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="yesterday_sales" label="昨日销量" width="100" />
            </el-table>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>销量下降排行榜</span>
            </template>
            <el-table :data="fallingRanking" height="300px">
              <el-table-column prop="sku" label="SKU" width="120" />
              <el-table-column prop="sales_difference" label="销量下降" width="100">
                <template #default="scope">
                  <span style="color: #F56C6C;">{{ scope.row.sales_difference }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="yesterday_sales" label="昨日销量" width="100" />
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@utils/request.ts'
import '@/components/common/CommonStyle.css'

// 销售统计数据
const salesStats = ref({
  totalProducts: 0,
  risingProducts: 0,
  fallingProducts: 0,
  stableProducts: 0
})

// 排行榜数据
const risingRanking = ref([])
const fallingRanking = ref([])

// 获取销售分析数据
const fetchSalesData = async () => {
  try {
    const response = await request.get('/sales/api/sales-analysis/')
    if (response.data.code === 200) {
      const data = response.data.data
      salesStats.value = data.stats
      risingRanking.value = data.rising_ranking
      fallingRanking.value = data.falling_ranking
    }
  } catch (error) {
    ElMessage.error('获取销售数据失败')
    console.error('获取销售数据失败:', error)
  }
}

// 刷新数据
const refreshData = () => {
  fetchSalesData()
}

onMounted(() => {
  fetchSalesData()
})
</script>

<style scoped>
.sales-module {
  padding: 20px;
}

.stat-card {
  text-align: center;
}

.stat-content {
  padding: 20px;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}
</style>