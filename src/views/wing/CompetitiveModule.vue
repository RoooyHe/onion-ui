<template>
  <div class="competitive-module">
    <el-card>
      <!-- 卡片头部 -->
      <template #header>
        <div class="card-header">
          <span>竞品数据管理</span>
          <div class="action-buttons">
            <el-button type="success" @click="exportExcel">导出Excel</el-button>
            <el-button type="primary" @click="tagRubbishRow">标记垃圾数据</el-button>
            <el-button type="primary" @click="tagSpareRow">标记选品</el-button>
            <el-button type="primary" @click="goToReport">查看报表</el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 -->
      <div class="search-form">
        <div class="search-form-left">
          <el-form :model="searchForm" inline>
            <!-- 产品ID -->
            <el-form-item label="产品ID">
              <el-input v-model="searchForm.productId" placeholder="请输入产品ID" clearable/>
            </el-form-item>
            <!-- 产品名称 -->
            <el-form-item label="产品名称">
              <el-select v-model="productNameQueryType" style="width: 120px; margin-right: 8px;">
                <el-option label="包含全部" value="and" />
                <el-option label="包含任一" value="or" />
                <el-option label="不包含" value="not" />
              </el-select>
              <el-input v-model="searchForm.productName" placeholder="多个关键词用逗号分隔" style="width: 220px;" clearable />
            </el-form-item>
            <!-- 品牌名称 -->
            <el-form-item label="品牌名称">
              <el-input v-model="searchForm.brandName" placeholder="请输入品牌名称" clearable/>
            </el-form-item>
            <!-- 关键词 -->
            <el-form-item label="关键词">
              <el-select
                  v-model="searchForm.keyword"
                  placeholder="请选择关键词"
                  filterable
                  remote
                  :remote-method="fetchKeywordOptions"
                  :loading="keywordLoading"
                  style="width: 200px"
                  clearable
                  @focus="fetchKeywordOptions('')"
              >
                <el-option v-for="item in keywordOptions" :key="item.id" :label="item.keyword" :value="item.keyword"/>
              </el-select>
            </el-form-item>
            <!-- 最小销量 -->
            <el-form-item label="最小销量">
              <el-input-number v-model="searchForm.salesLast28d" :min="0" :step="1" placeholder="0"
                               style="width: 120px;"/>
            </el-form-item>
            <!-- 最小访问量 -->
            <el-form-item label="最小访问量">
              <el-input-number v-model="searchForm.pvLast28Day" :min="0" :step="1" placeholder="0"
                               style="width: 120px;"/>
            </el-form-item>
            <!-- 售价区间 -->
            <el-form-item label="售价区间">
              <el-input v-model.number="searchForm.minSalePrice" type="number" placeholder="最低" style="width: 100px;" clearable />
              <span style="margin: 0 8px;">~</span>
              <el-input v-model.number="searchForm.maxSalePrice" type="number" placeholder="最高" style="width: 100px;" clearable />
            </el-form-item>
            <!-- 开始周 -->
            <el-form-item label="开始周">
              <el-date-picker
                v-model="startWeek"
                type="week"
                format="第 WW 周"
                value-format="YYYY-MM-DD"
                placeholder="选择开始周"
                first-day-of-week=1
                style="width: 160px"
                @change="handleStartWeekChange"
              />
            </el-form-item>
            <!-- 结束周 -->
            <el-form-item label="结束周">
              <el-date-picker
                v-model="endWeek"
                type="week"
                format="第 WW 周"
                value-format="YYYY-MM-DD"
                :first-day-of-week="1"
                placeholder="选择结束周"
                style="width: 160px"
                @change="handleEndWeekChange"
                :disabled-date="disableEndWeek"
              />
            </el-form-item>
            <!-- 只看最晚数据 -->
            <el-form-item>
              <el-checkbox v-model="onlyLatest">只看最晚数据</el-checkbox>
            </el-form-item>
            <!-- 搜索/重置按钮 -->
            <el-form-item>
              <el-button type="primary" @click="searchData">搜索</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-form>
        </div>
        <div class="search-form-right action-buttons">
          <!-- 右侧按钮组如有可放这里 -->
        </div>
      </div>

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          height="500px"
          style="width: 100%; margin-top: 20px;"
          v-loading="loading"
          @sort-change="handleSortChange"
          @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55"/>
        <el-table-column label="图片" width="80">
          <template #default="scope">
            <el-image
                :src="scope.row.imagePath"
                fit="cover"
                style="width: 50px; height: 50px; border-radius: 4px"
                :preview-src-list="[scope.row.imagePath]"
                :preview-teleported="true"
            />
          </template>
        </el-table-column>
        <el-table-column prop="productName" label="产品名称" min-width="200" show-overflow-tooltip sortable="custom">
          <template #default="scope">
            <a :href="scope.row.url" style="color: #409EFF; text-decoration: underline;" target="_blank"
               rel="noopener noreferrer">
              {{ scope.row.productName }}
            </a>
          </template>
        </el-table-column>
        <el-table-column prop="salesLast28d" label="最近28天销量" width="140" sortable="custom"/>
        <el-table-column prop="pvLast28Day" label="最近28天访问量" width="150" sortable="custom"/>
        <el-table-column prop="conversionRate" label="转化率" width="100" sortable="custom">
          <template #default="scope">
            {{ formatPercentage(scope.row.conversionRate) }}
          </template>
        </el-table-column>
        <el-table-column prop="salePrice" label="售价" width="100" sortable="custom">
          <template #default="scope">
            {{ scope.row.salePrice }}
          </template>
        </el-table-column>
        <el-table-column prop="rating" label="评分" width="80" sortable="custom"/>
        <el-table-column prop="ratingCount" label="评分数量" width="120" sortable="custom"/>
        <el-table-column prop="ratingAdd" label="评分增量" width="120" sortable="custom"/>
        <el-table-column prop="brandName" label="品牌名称" width="120" sortable="custom"/>
        <el-table-column prop="vendorName" label="厂商" width="120"/>
        <el-table-column prop="productId" label="产品ID" width="120" sortable="custom"/>
        <el-table-column prop="deliveryMethod" label="配送方式" width="100"/>
        <el-table-column prop="createTime" label="抓取时间" width="160" sortable="custom"/>
        <el-table-column prop="keyword" label="关键词" width="120" fixed="right"/>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            background
            style="width: 100%;"
        />
      </div>
    </el-card>

    <!-- 获取数据对话框 -->
    <el-dialog v-model="showDataDialog" title="获取竞品数据" width="500px">
      <el-form :model="dataForm" label-width="100px">
        <el-form-item label="关键词">
          <el-select v-model="dataForm.keyword" placeholder="请选择关键词" style="width: 100%">
            <el-option v-for="item in keywordOptions" :key="item.id" :label="item.keyword" :value="item.keyword"/>
          </el-select>
        </el-form-item>
        <el-form-item label="搜索页数">
          <el-input-number v-model="dataForm.searchPage" :min="0" :max="100" style="width: 100%"/>
        </el-form-item>
        <el-form-item label="排序方式">
          <el-select v-model="dataForm.searchOrder" placeholder="请选择排序方式" style="width: 100%">
            <el-option label="销量排序" value="BEST_SELLING"/>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showDataDialog = false">取消</el-button>
          <el-button type="primary" @click="getData" :loading="dataLoading">开始获取</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 导出loading弹窗 -->
    <el-dialog v-model="exportLoading" title="导出中" width="300px" :close-on-click-modal="false" :show-close="false">
      <div style="text-align:center;">
        <el-icon style="font-size:32px;">
          <Loading/>
        </el-icon>
        <div style="margin-top:12px;">正在导出，请稍候...</div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import request from '@utils/request.ts'
import '@/components/common/CommonStyle.css'
import { useRouter } from 'vue-router'

// ===================== 响应式数据 =====================
// 搜索表单
const searchForm = ref({
  productId: '',
  productName: '',
  brandName: '',
  keyword: '',
  salesLast28d: null,
  pvLast28Day: null,
  minSalePrice: null,
  maxSalePrice: null,
  startTime: null,
  endTime: null
})
// 分页信息
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0
})
// 表格数据
const tableData = ref([])
const loading = ref(false)
// 关键词选项
const keywordOptions = ref([])
const keywordLoading = ref(false)
const productNameQueryType = ref('and')
const onlyLatest = ref(false)
// 多选相关
const selectedRows = ref([])
// 排序参数
const sortBy = ref(undefined)
const sortOrder = ref(undefined)
// 导出/数据获取 loading
const dataLoading = ref(false)
const exportLoading = ref(false)
// 路由
const router = useRouter()

// 开始周和结束周
const startWeek = ref(null)
const endWeek = ref(null)

// ===================== 方法 =====================
// 获取关键词选项（远程搜索/下拉）
const fetchKeywordOptions = async (query) => {
  keywordLoading.value = true
  try {
    const params = { type: 1 }
    if (query) {
      params.keyword = query
    }
    const response = await request.get('/api/v1/wing/dict/list', { params })
    if (response.data.code === 200) {
      keywordOptions.value = response.data.data
    }
  } finally {
    keywordLoading.value = false
  }
}
// 获取关键词列表（初始化）
const getKeywordOptions = async () => {
  try {
    const response = await request.get('/api/v1/wing/dict/list?type=1')
    if (response.data.code === 200) {
      keywordOptions.value = response.data.data
    }
  } catch (error) {
    console.error('获取关键词列表失败:', error)
  }
}
// 搜索数据
const searchData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm.value,
      productNameQueryType: productNameQueryType.value,
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      sortBy: sortBy.value,
      order: sortOrder.value,
      onlyLatest: onlyLatest.value
    }
    const response = await request.get('/api/v1/wing/pk/page', { params })
    if (response.data.code === 200) {
      tableData.value = response.data.data.content
      pagination.value.total = response.data.data.totalElements
    }
  } catch (error) {
    ElMessage.error('搜索失败')
    console.error('搜索失败:', error)
  } finally {
    loading.value = false
  }
}
// 选择开始周
const handleStartWeekChange = (val) => {
  searchForm.value.startTime = val ? `${val}T00:00:00` : null
}
// 选择结束周
const handleEndWeekChange = (val) => {
  if (!val) {
    searchForm.value.endTime = null
    return
  }
  const monday = new Date(val)
  if (isNaN(monday.getTime())) {
    searchForm.value.endTime = null
    return
  }
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  // 格式化为 YYYY-MM-DD
  const yyyy = sunday.getFullYear()
  const mm = String(sunday.getMonth() + 1).padStart(2, '0')
  const dd = String(sunday.getDate()).padStart(2, '0')
  searchForm.value.endTime = `${yyyy}-${mm}-${dd}T23:59:59`
}
// 禁止选择早于开始周的结束周
const disableEndWeek = (date) => {
  if (!startWeek.value) return false
  return date < new Date(startWeek.value)
}
// 重置搜索
const resetSearch = () => {
  searchForm.value = {
    productId: '',
    productName: '',
    brandName: '',
    keyword: '',
    salesLast28d: null,
    pvLast28Day: null,
    minSalePrice: null,
    maxSalePrice: null,
    startTime: null,
    endTime: null
  }
  startWeek.value = null
  endWeek.value = null
  pagination.value.pageNum = 1
  searchData()
  productNameQueryType.value = 'and'
}
// 导出数据
const exportExcel = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据导出');
    return;
  }
  try {
    exportLoading.value = true
    const productIds = selectedRows.value.map(row => row.id);
    const params = new URLSearchParams();
    productIds.forEach(productId => params.append('ids', productId));
    await request.get(`/api/v1/wing/pk/exportWithImg?${params.toString()}`, {
      responseType: 'blob'
    })
    // 可在此处加下载逻辑
  } catch (error) {
    ElMessage.error('导出失败：' + error.message);
  } finally {
    exportLoading.value = false
  }
}
// 标记垃圾数据
const tagRubbishRow = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据标记');
    return;
  }
  try {
    const rubbishList = selectedRows.value.map(row => ({
      productId: row.productId,
      keyword: row.keyword,
      type: 1
    }));
    const response = await request.post('/api/v1/wing/rubbish/tag', rubbishList);
    if (response.data.code === 200) {
      ElMessage.success(`标记${selectedRows.value.length}条`);
      searchData();
    } else {
      ElMessage.error(response.data.message || '标记失败');
    }
  } catch (error) {
    ElMessage.error('标记失败：' + error.message);
  }
}
// 标记选品
const tagSpareRow = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据标记');
    return;
  }
  try {
    const spareList = selectedRows.value.map(row => ({
      productId: row.productId,
      keyword: row.keyword,
      type: 2
    }));
    const response = await request.post('/api/v1/wing/rubbish/tag', spareList);
    if (response.data.code === 200) {
      ElMessage.success(`标记${selectedRows.value.length}条`);
      searchData();
    } else {
      ElMessage.error(response.data.message || '标记失败');
    }
  } catch (error) {
    ElMessage.error('标记失败：' + error.message);
  }
}
// 跳转到报表页面
const goToReport = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据查看报表');
    return;
  }
  const ids = selectedRows.value.map(row => row.productId)
  router.push({ path: '/wing/report', query: { productIds: ids.join(',') } })
}
// 表格多选事件
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}
// 分页事件
const handleSizeChange = (size) => {
  pagination.value.pageSize = size
  pagination.value.pageNum = 1
  searchData()
}
const handleCurrentChange = (page) => {
  pagination.value.pageNum = page
  searchData()
}
// 排序事件
const handleSortChange = ({ prop, order }) => {
  sortBy.value = prop
  sortOrder.value = order === 'ascending' ? 'ASC' : order === 'descending' ? 'DESC' : undefined
  pagination.value.pageNum = 1
  searchData()
}
// 转化率格式化
const formatPercentage = (val) => {
  if (val === null || val === undefined || isNaN(val)) return '-';
  return (val * 100).toFixed(2) + '%';
}

// ===================== 生命周期钩子 =====================
onMounted(() => {
  getKeywordOptions()
  searchData()
})
</script>

<style scoped>
/* 表格样式优化，与主流模块保持一致 */
.el-table td {
  padding: 0 !important;
  border: none !important;
}
.el-table th {
  font-weight: 500;
  color: #606266;
  background: #f5f7fa;
  font-size: 13px;
  border: none !important;
}
.action-buttons {
  display: flex;
  gap: 8px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.search-form {
  margin-bottom: 12px;
}
.pagination-container {
  margin-top: 16px;
}
</style>