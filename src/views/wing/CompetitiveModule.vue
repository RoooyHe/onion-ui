<template>
  <div class="competitive-module">
    <el-card class="main-card">
      <!-- 卡片头部 -->
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">竞品数据管理</span>
          </div>
          <div class="header-right">
            <el-button
                type="success"
                @click="exportExcel"
                :icon="Download"
                :disabled="selectedRows.length === 0"
            >
              导出Excel
            </el-button>
            <el-button
                type="warning"
                @click="tagRubbishRow"
                :icon="Delete"
                :disabled="selectedRows.length === 0"
            >
              标记垃圾数据
            </el-button>
            <el-button
                type="primary"
                @click="tagSpareRow"
                :icon="Star"
                :disabled="selectedRows.length === 0"
            >
              标记选品
            </el-button>
            <el-button
                type="info"
                @click="goToReport"
                :icon="DataAnalysis"
                :disabled="selectedRows.length === 0"
            >
              查看报表
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 - 保持原有结构，优化样式 -->
      <div class="search-wrapper">
        <el-form :model="searchForm" @submit.prevent="searchData" :inline="true" label-width="100px">
          <el-form-item label="产品ID">
            <el-input
                v-model="searchForm.productId"
                placeholder="请输入产品ID"
                clearable
                @keyup.enter="searchData"
            />
          </el-form-item>
          <el-form-item label="产品名称">
            <div class="product-name-search">
              <el-select
                  v-model="productNameQueryType"
              >
                <el-option label="包含全部" value="and"/>
                <el-option label="包含任一" value="or"/>
                <el-option label="不包含" value="not"/>
              </el-select>
              <el-input
                  v-model="searchForm.productName"
                  placeholder="多个关键词用逗号分隔"
                  clearable
                  @keyup.enter="searchData"
              />
            </div>
          </el-form-item>

          <el-form-item label="品牌名称">
            <el-input
                v-model="searchForm.brandName"
                placeholder="请输入品牌名称"
                clearable
                @keyup.enter="searchData"
            />
          </el-form-item>

          <el-form-item label="关键词">
            <el-select
                v-model="searchForm.keyword"
                placeholder="请选择关键词"
                filterable
                remote
                :remote-method="fetchKeywordOptions"
                :loading="keywordLoading"
                clearable
                @focus="fetchKeywordOptions('')"
                @keyup.enter="searchData"
            >
              <el-option
                  v-for="item in keywordOptions"
                  :key="item.id"
                  :label="item.keyword"
                  :value="item.keyword"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="最小销量">
            <el-input-number
                v-model="searchForm.salesLast28d"
                :min="0"
                :step="1"
                placeholder="0"
                controls-position="right"
            />
          </el-form-item>

          <el-form-item label="最小访问量">
            <el-input-number
                v-model="searchForm.pvLast28Day"
                :min="0"
                :step="1"
                placeholder="0"
                controls-position="right"
            />
          </el-form-item>

          <el-form-item label="售价区间">
            <div class="price-range">
              <el-input
                  v-model.number="searchForm.minSalePrice"
                  type="number"
                  placeholder="最低"
                  clearable
              />
            </div>
          </el-form-item>
          <el-form-item>
            <div class="price-range">
              <el-input
                  v-model.number="searchForm.maxSalePrice"
                  type="number"
                  placeholder="最高"
                  clearable
              />
            </div>
          </el-form-item>

          <el-form-item label="时间范围">
            <div class="date-range">
              <el-date-picker
                  v-model="dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
              />
            </div>
          </el-form-item>
          <el-form-item label=" ">
            <el-checkbox v-model="onlyLatest">只看最晚数据</el-checkbox>
          </el-form-item>

          <el-form-item label=" " class="search-actions-item">
            <div class="search-actions">
              <el-button
                  type="primary"
                  @click="searchData"
                  :icon="Search"
                  :loading="loading"
              >
                搜索
              </el-button>
              <el-button
                  @click="resetSearch"
                  :icon="Refresh"
              >
                重置
              </el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据统计 -->
      <div class="data-statistics">
        <el-alert
            :title="`共找到 ${pagination.total} 条数据，已选择 ${selectedRows.length} 条`"
            type="info"
            show-icon
            :closable="false"
            class="data-alert"
        />
      </div>

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          height="500px"
          style="width: 100%; margin-top: 20px;"
          v-loading="loading"
          @sort-change="handleSortChange"
          @selection-change="handleSelectionChange"
          row-key="id"
          :default-sort="{prop: 'id', order: 'descending'}"
          border
          stripe
      >
        <!-- 表格列保持不变 -->
        <el-table-column type="selection" width="55"/>
        <el-table-column label="图片" width="80" align="center">
          <template #default="scope">
            <el-image
                :src="scope.row.imagePath"
                fit="cover"
                style="width: 50px; height: 50px; border-radius: 4px"
                :preview-src-list="[scope.row.imagePath]"
                :preview-teleported="true"
                lazy
            />
          </template>
        </el-table-column>
        <el-table-column prop="productName" label="产品名称" min-width="200" show-overflow-tooltip sortable="custom">
          <template #default="scope">
            <a
                :href="scope.row.url"
                class="product-link"
                target="_blank"
                rel="noopener noreferrer"
            >
              {{ scope.row.productName }}
            </a>
          </template>
        </el-table-column>
        <el-table-column prop="salesLast28d" label="最近28天销量" width="140" sortable="custom" align="right">
          <template #default="scope">
            <span class="number-text">{{ formatNumber(scope.row.salesLast28d) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="pvLast28Day" label="最近28天访问量" width="150" sortable="custom" align="right">
          <template #default="scope">
            <span class="number-text">{{ formatNumber(scope.row.pvLast28Day) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="conversionRate" label="转化率" width="100" sortable="custom" align="right">
          <template #default="scope">
            <el-tag :type="getConversionRateType(scope.row.conversionRate)" size="small">
              {{ formatPercentage(scope.row.conversionRate) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="salePrice" label="售价" width="100" sortable="custom" align="right"/>
        <el-table-column prop="rating" label="评分" width="100" sortable="custom" align="center"/>
        <el-table-column prop="ratingCount" label="评分数量" width="120" sortable="custom" align="center"/>
        <el-table-column prop="ratingAdd" label="评分增量" width="120" sortable="custom" align="center"/>
        <el-table-column prop="brandName" label="品牌名称" width="120" sortable="custom"/>
        <el-table-column prop="vendorName" label="厂商" width="120"/>
        <el-table-column prop="productId" label="产品ID" width="120" sortable="custom"/>
        <el-table-column prop="deliveryMethod" label="配送方式" width="100"/>
        <el-table-column prop="createTime" label="抓取时间" width="160" sortable="custom">
          <template #default="scope">
            <span>{{ formatDateTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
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

    <!-- 导出loading弹窗 -->
    <el-dialog
        v-model="exportLoading"
        title="导出中"
        width="300px"
        :close-on-click-modal="false"
        :show-close="false"
    >
      <div class="export-loading">
        <el-icon class="is-loading" size="24px">
          <Loading/>
        </el-icon>
        <div class="export-text">正在导出，请稍候...</div>
        <div class="export-progress">{{ exportProgress }}%</div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {DataAnalysis, DataLine, Delete, Download, Loading, Refresh, Search, Star} from '@element-plus/icons-vue'
import {useRouter} from 'vue-router'
import {keywordList} from '@/api/wing/keyword'
import {exportCompetitiveWithImg, getCompetitivePage} from '@/api/wing/competitive'
import {tagRubbishBatch, tagSpareBatch} from '@/api/wing/rubbish'
import type {Keyword} from "@/types/wing/keyword.ts"
import type {Competitive, CompetitivePageQuery} from "@/types/wing/competitive.ts";
import {formatDateTime} from "@/utils";

// ========== 类型定义 ==========
interface SearchForm {
  productId: string
  productName: string
  brandName: string
  keyword: string
  salesLast28d: number | null
  pvLast28Day: number | null
  minSalePrice: number | null
  maxSalePrice: number | null
}

// ========== 响应式数据 ==========
const searchForm = ref<SearchForm>({
  productId: '',
  productName: '',
  brandName: '',
  keyword: '',
  salesLast28d: null,
  pvLast28Day: null,
  minSalePrice: null,
  maxSalePrice: null
})

const dateRange = ref<string[]>([])
const pagination = ref({
  pageNum: 1,
  pageSize: 20,
  total: 0
})

const tableData = ref<Competitive[]>([])
const loading = ref(false)
const keywordOptions = ref<Keyword[]>([])
const keywordLoading = ref(false)
const productNameQueryType = ref('and')
const onlyLatest = ref(false)
const selectedRows = ref<Competitive[]>([])
const sortBy = ref<string | undefined>(undefined)
const sortOrder = ref<string | undefined>(undefined)
const exportLoading = ref(false)
const exportProgress = ref(0)
const defaultSort = {prop: 'createTime', order: 'descending'}

const router = useRouter()

// ========== 计算属性 ==========
const hasSelectedRows = computed(() => selectedRows.value.length > 0)

// ========== 工具函数 ==========
const formatNumber = (num: number | null | undefined): string => {
  if (num === null || num === undefined || isNaN(num)) return '-'
  return num.toLocaleString()
}

const formatPercentage = (val: number | null | undefined): string => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  return (val * 100).toFixed(2) + '%'
}

const getConversionRateType = (val: number | null | undefined): 'danger' | 'warning' | 'success' | '' => {
  if (val === null || val === undefined || isNaN(val)) return ''
  if (val < 0.02) return 'danger'
  if (val < 0.05) return 'warning'
  return 'success'
}

// ========== 关键词相关方法 ==========
const fetchKeywordOptions = async (query: string) => {
  keywordLoading.value = true
  try {
    const params: Record<string, any> = {type: 1}
    if (query) {
      params.keyword = query
    }
    const response = await keywordList(params)
    if (response.success) {
      keywordOptions.value = response.data || []
    } else {
      ElMessage.error(response.msg || '获取关键词失败')
    }
  } catch (error) {
    ElMessage.error('获取关键词失败')
    console.error('获取关键词失败:', error)
  } finally {
    keywordLoading.value = false
  }
}

const getKeywordOptions = async () => {
  try {
    const response = await keywordList({type: 1})
    if (response.success) {
      keywordOptions.value = response.data || []
    } else {
      ElMessage.error(response.msg || '初始化关键词失败')
    }
  } catch (error) {
    ElMessage.error('初始化关键词失败')
    console.error('获取关键词失败:', error)
  }
}

// ========== 数据查询相关方法 ==========
const searchData = async () => {
  loading.value = true
  try {
    const params: CompetitivePageQuery = {
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      productNameQueryType: productNameQueryType.value,
      onlyLatest: !!onlyLatest.value
    }

    // 处理搜索条件
    Object.keys(searchForm.value).forEach(key => {
      const value = (searchForm.value as any)[key]
      if (value !== '' && value !== null && value !== undefined) {
        // 处理数字类型
        if (typeof value === 'number' && !isNaN(value)) {
          params[key] = value
        } else if (typeof value === 'string' && value.trim() !== '') {
          params[key] = value.trim()
        }
      }
    })

    // 处理日期范围
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }

    // 处理排序
    if (sortBy.value) {
      params.sortBy = sortBy.value
      params.order = sortOrder.value
    }

    console.log('请求参数:', params) // 调试用

    const response = await getCompetitivePage(params)
    console.log('响应数据:', response) // 调试用

    if (response.success) {
      const pageData = response.data
      console.log('响应数据:', pageData) // 调试用
      tableData.value = pageData.content || []
      pagination.value.total = pageData.totalElements || 0
      pagination.value.pageNum = pageData.pageable.pageNumber || pagination.value.pageNum
      pagination.value.pageSize = pageData.pageable.pageSize || pagination.value.pageSize
    } else {
      ElMessage.error(response.message || '获取数据失败')
      tableData.value = []
      pagination.value.total = 0
    }
  } catch (error: any) {
    ElMessage.error('搜索失败: ' + (error.message || '未知错误'))
    console.error('搜索失败:', error)
    tableData.value = []
    pagination.value.total = 0
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.value = {
    productId: '',
    productName: '',
    brandName: '',
    keyword: '',
    salesLast28d: null,
    pvLast28Day: null,
    minSalePrice: null,
    maxSalePrice: null
  }
  dateRange.value = []
  pagination.value.pageNum = 1
  productNameQueryType.value = 'and'
  onlyLatest.value = false
  sortBy.value = undefined
  sortOrder.value = undefined
  searchData()
}

// ========== 表格相关方法 ==========
const handleSelectionChange = (selection: Competitive[]) => {
  selectedRows.value = selection
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.pageNum = 1
  searchData()
}

const handleCurrentChange = (page: number) => {
  pagination.value.pageNum = page
  searchData()
}

const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  sortBy.value = prop || undefined
  sortOrder.value = order === 'ascending' ? 'ASC' : order === 'descending' ? 'DESC' : undefined
  pagination.value.pageNum = 1
  searchData()
}

// ========== 操作方法 ==========
const exportExcel = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据导出')
    return
  }

  try {
    exportLoading.value = true
    exportProgress.value = 0

    const ids = selectedRows.value.map(row => row.id)

    // 模拟进度
    const progressInterval = setInterval(() => {
      if (exportProgress.value < 90) {
        exportProgress.value += 10
      }
    }, 200)

    // 直接调用API，文件会自动下载
    await exportCompetitiveWithImg(ids)

    clearInterval(progressInterval)
    exportProgress.value = 100
    ElMessage.success('导出成功')
  } catch (error: any) {
    ElMessage.error('导出失败：' + (error.message || '未知错误'))
    console.error('导出失败:', error)
  } finally {
    setTimeout(() => {
      exportLoading.value = false
      exportProgress.value = 0
    }, 500)
  }
}

const tagRubbishRow = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据标记')
    return
  }

  try {
    await ElMessageBox.confirm(
        `确定要将选中的 ${selectedRows.value.length} 条数据标记为垃圾数据吗？`,
        '确认标记',
        {
          type: 'warning',
          confirmButtonText: '确定',
          cancelButtonText: '取消'
        }
    )

    const rubbishList = selectedRows.value.map(row => ({
      productId: row.productId,
      keyword: row.keyword,
      type: 1
    }))

    const response = await tagRubbishBatch(rubbishList)
    if (response.success) {
      ElMessage.success(`成功标记${selectedRows.value.length}条为垃圾数据`)
      searchData()
    } else {
      throw new Error(response.message || '标记失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('标记失败：' + (error.message || '未知错误'))
    }
  }
}

const tagSpareRow = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据标记')
    return
  }

  try {
    await ElMessageBox.confirm(
        `确定要将选中的 ${selectedRows.value.length} 条数据标记为选品吗？`,
        '确认标记',
        {
          type: 'warning',
          confirmButtonText: '确定',
          cancelButtonText: '取消'
        }
    )

    const spareList = selectedRows.value.map(row => ({
      productId: row.productId,
      keyword: row.keyword,
      type: 2
    }))

    const response = await tagSpareBatch(spareList)
    if (response.success) {
      ElMessage.success(`成功标记${selectedRows.value.length}条为选品`)
      searchData()
    } else {
      throw new Error(response.message || '标记失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('标记失败：' + (error.message || '未知错误'))
    }
  }
}

const goToReport = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据查看报表')
    return
  }
  const ids = selectedRows.value.map(row => row.productId).join(',')
  router.push({path: '/wing/report', query: {productIds: ids}})
}

// ========== 生命周期 ==========
onMounted(() => {
  getKeywordOptions()
  searchData()
})
</script>