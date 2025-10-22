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
            <!-- +++ 新增【查看排名】按钮 +++ -->
            <el-button
                type="primary"
                plain
                @click="prepareRankChart"
                :icon="DataAnalysis"
                :disabled="selectedRows.length !== 1"
            >
              查看排名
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

          <el-form-item label="最低转化率">
            <el-input-number
                v-model="searchForm.minRate"
                :min="0.01"
                :step="0.01"
                placeholder="0"
                controls-position="right"
                suffix="%"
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
            <el-tag :type="formatPresentColor(scope.row.conversionRate)" size="small">
              {{ formatPercent(scope.row.conversionRate) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rank" label="最近排名" width="100" align="right"/>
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

    <!-- 替换原来的图表弹窗部分 -->
    <el-dialog
        v-model="showRankChart"
        title="产品排名趋势"
        width="80%"
        top="5vh"
        :modal="true"
        :lock-scroll="true"
        @closed="onChartDialogClosed"
    >
      <div class="chart-container">
        <v-chart
            class="rank-chart"
            :option="rankChartOption"
            autoresize
        />
      </div>
    </el-dialog>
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
import {onMounted, ref} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {DataAnalysis, DataLine, Delete, Download, Loading, Refresh, Search, Star} from '@element-plus/icons-vue'
import {keywordList} from '@/api/wing/keyword'
import {exportCompetitiveWithImg, getCompetitivePage, getFrontDataByProductId} from '@/api/wing/competitive'
import {tagRubbishBatch, tagSpareBatch} from '@/api/wing/rubbish'
import type {Keyword} from "@/types/wing/keyword.ts"
import type {Competitive, CompetitivePageQuery} from "@/types/wing/competitive.ts";
import {formatDateTime, formatNumber, formatPercent, formatPresentColor} from "@/utils";
import type {FrontData, FrontQuery} from "@/types/wing/frontData.ts";
// +++ 新增引入 ECharts +++
import {CanvasRenderer} from 'echarts/renderers';
import {LineChart} from 'echarts/charts';
import {GridComponent, LegendComponent, TitleComponent, TooltipComponent} from 'echarts/components';
import VChart from 'vue-echarts';
import {use} from 'echarts/core';

// 注册 ECharts 组件
use([
  CanvasRenderer,
  LineChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
]);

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
  minRate: number | null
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
  maxSalePrice: null,
  minRate: null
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

// +++ 新增图表相关响应式状态 +++
const showRankChart = ref(false); // 控制图表弹窗显示
const chartData = ref<FrontData[]>([]); // 存储图表数据
const rankChartOption = ref<any>({}); // ECharts 配置项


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

// ========== 数据查询相关方法 ==========
const searchData = async () => {
  loading.value = true
  try {
    const params: CompetitivePageQuery = {
      pageNum: pagination.value.pageNum -1,
      pageSize: pagination.value.pageSize,
      productNameQueryType: productNameQueryType.value,
      onlyLatest: !!onlyLatest.value
    }

    // 处理搜索条件
    Object.keys(searchForm.value).forEach(key => {
      const value = (searchForm.value as any)[key]

      // 过滤空值
      if (value === '' || value === null || value === undefined) {
        return
      }

      // 处理数字类型
      if (typeof value === 'number' && !isNaN(value)) {
        // 特殊处理百分比字段
        if (key === 'minRate' && value > 0) {
          // 将百分比转换为小数 (例如: 5% -> 0.05)
          params[key] = parseFloat((value / 100).toFixed(4))
        } else {
          params[key] = value
        }
      }
      // 处理字符串类型
      else if (typeof value === 'string' && value.trim() !== '') {
        params[key] = value.trim()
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
      pagination.value.pageNum = pageData.pageable.pageNumber + 1 || pagination.value.pageNum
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

// 在 <script setup> 中，找到这两个函数并替换

// +++ 修改后的：准备并展示图表 +++
const prepareRankChart = async () => {
  if (selectedRows.value.length !== 1) {
    ElMessage.warning('请选择一个产品来查看其排名趋势');
    return;
  }
  if (!searchForm.value.keyword) {
    ElMessage.warning('请选择关键词查看其排名趋势');
    return;
  }
  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.warning('请先选择时间范围');
    return;
  }
  loading.value = true;
  try {
    const params: FrontQuery = {
      productId: selectedRows.value[0].productId,
      startTime: dateRange.value[0],
      endTime: dateRange.value[1],
      keyword: searchForm.value.keyword || ''
    };
    const response = await getFrontDataByProductId(params);
    if (response.success) {
      // 1. 先存储数据
      chartData.value = response.data || [];

      // 2. 再配置图表选项（内部处理了数据为空的情况）
      configureChartOption();

      // 3. 最后，无论如何都打开弹窗
      showRankChart.value = true;
    } else {
      ElMessage.error(response.message || '获取排名数据失败');
    }
  } catch (error: any) {
    ElMessage.error('获取排名数据失败: ' + (error.message || '未知错误'));
    console.error('获取排名数据失败:', error);
  } finally {
    loading.value = false;
  }
};

// 在 script setup 中添加这个新方法
const onChartDialogClosed = () => {
  // 清空图表数据和配置，避免下次打开时闪烁
  chartData.value = [];
  rankChartOption.value = {};
  showRankChart.value = false;
};

const configureChartOption = () => {
  // == 关键修正1：使用正确的日期字段作为 X 轴数据 ==
  // 您之前代码中错误地使用了 item.productId，应该是 item.date
  const xData = chartData.value.map(item => item.searchTime);
  const yData = chartData.value.map(item => item.rank);

  // 如果没有数据，显示"暂无数据"提示
  console.log(chartData.value.length)
  if (chartData.value.length <= 1) {
    rankChartOption.value = {
      title: {
        text: `产品排名趋势`,
        subtext: `产品ID: ${selectedRows.value[0].productId}`,
        left: 'center'
      },
      xAxis: {show: false},
      yAxis: {show: false},
      grid: {show: false}, // 不显示网格
      graphic: {
        type: 'text',
        left: 'center',
        top: 'middle',
        style: {
          text: '所选时间范围内暂无排名数据',
          fontSize: 16,
          fill: '#999'
        }
      }
    };
    return;
  }

  // 有数据时的配置
  rankChartOption.value = {
    title: {
      text: `产品排名趋势`,
      subtext: `产品名称：${selectedRows.value[0].productName} 产品ID: ${selectedRows.value[0].productId}`,
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => `日期: ${params[0].axisValue}<br/>排名: ${params[0].data}`
    },
    // == 关键修正2：配置 grid 以实现居中和固定尺寸 ==
    grid: {
      // 使用绝对像素值（px）来确保尺寸和位置固定，不受内容影响
      left: '30px',    // 为 Y 轴名称和标签留出足够且固定的空间
      right: '30px',   // 为右侧留出空间，避免溢出
      top: '80px',     // 为标题留出空间
      bottom: '80px',  // 为 X 轴（特别是旋转后的标签）留出足够空间

      // containLabel 确保坐标轴的标签也被包含在 grid 区域内，防止标签溢出画布
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: xData,
      axisLabel: {
        rotate: 45,
        formatter: (value: string) => value.split('T')[0]
      }
    },
    yAxis: {
      type: 'value',
      inverse: true,
      name: '排名',
      // 您之前的 min 函数会导致 Y 轴范围动态变化，也可能影响图表大小。
      // 为了完全固定尺寸，可以移除或设置一个固定的最小值。
      min: (value: any) => (value.min - 1 > 0 ? value.min - 1 : 0),
    },
    series: [{
      name: '排名',
      type: 'line',
      smooth: true,
      data: yData,
      itemStyle: {color: '#409EFF'},
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            {offset: 0, color: 'rgba(64, 158, 255, 0.4)'},
            {offset: 1, color: 'rgba(64, 158, 255, 0.05)'}
          ]
        }
      }
    }]
  };
};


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

// ========== 生命周期 ==========
onMounted(() => {
  searchData()
})
</script>

<style scoped>
/* ... 其他样式保持不变 ... */

/* +++ 修复后的图表样式 +++ */
:deep(.el-dialog) {
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

:deep(.el-dialog__body) {
  flex: 1;
  overflow-y: auto;
  padding: 20px !important;
}

.chart-container {
  width: 100%;
  height: 500px;
  position: relative;
}

.rank-chart {
  width: 100% !important;
  height: 100% !important;
  min-height: 400px;
}

/* 确保图表在容器内正确显示 */
.rank-chart :deep(canvas) {
  width: 100% !important;
  height: 100% !important;
}

/* 无数据时的提示样式 */
.rank-chart :deep(.echarts-graphic-text) {
  font-size: 16px !important;
  fill: #999 !important;
}

/* 弹窗标题优化 */
:deep(.el-dialog__header) {
  padding: 20px !important;
  border-bottom: 1px solid #eee;
}

:deep(.el-dialog__title) {
  font-size: 18px;
  font-weight: 600;
}

/* 弹窗底部间距优化 */
:deep(.el-dialog__footer) {
  padding: 15px 20px !important;
  border-top: 1px solid #eee;
}

/* 响应式优化 */
@media (max-width: 768px) {
  .chart-container {
    height: 300px;
  }

  :deep(.el-dialog) {
    width: 95% !important;
    margin-top: 20px !important;
  }
}
</style>