<template>
  <div class="ad-performance-stat-view">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">广告性能统计数据</span>
          </div>
          <div class="header-right">
            <el-button type="primary" @click="refreshData" :loading="loading">刷新数据</el-button>
          </div>
        </div>
      </template>

      <!-- 查询条件 -->
      <el-form :inline="true" class="stat-filter" @submit.prevent="fetchData">
        <el-form-item label="起始日期">
          <el-date-picker
              v-model="filters.startDate"
              type="date"
              placeholder="选择起始日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker
              v-model="filters.endDate"
              type="date"
              placeholder="选择结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 150px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData" :icon="Search">查询</el-button>
          <el-button @click="resetFilters" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据统计提示 -->
      <div class="data-stats" v-if="pagination.total > 0">
        <el-alert
            :title="`共找到 ${pagination.total} 条广告性能数据，当前显示第 ${pagination.pageNum} 页，共 ${Math.ceil(pagination.total / pagination.pageSize)} 页`"
            type="info"
            show-icon
            :closable="false"
            class="stats-alert"
        />
      </div>

      <!-- 数据表格 -->
      <el-table
          :data="stats"
          border
          style="width: 100%; margin-top: 16px;"
          v-loading="loading"
          :default-sort="{prop: 'statDate', order: 'descending'}"
          @sort-change="handleSortChange"
          row-key="id"
      >
        <el-table-column prop="adGroup" label="广告组" min-width="120" sortable="custom"></el-table-column>
        <el-table-column prop="statDate" label="统计日期" width="120" sortable="custom">
          <template #default="scope">
            {{ formatDate(scope.row.statDate) }}
          </template>
        </el-table-column>

        <el-table-column label="曝光量" width="120" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatNumber(scope.row.impressions) }}</div>
              <div v-if="scope.row.impressionsDiff !== null" :class="getDiffClass(scope.row.impressionsDiff)">
                ({{ formatDiff(scope.row.impressionsDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="点击量" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatNumber(scope.row.clicks) }}</div>
              <div v-if="scope.row.clicksDiff !== null" :class="getDiffClass(scope.row.clicksDiff)">
                ({{ formatDiff(scope.row.clicksDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="订单量" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatNumber(scope.row.orders) }}</div>
              <div v-if="scope.row.ordersDiff !== null" :class="getDiffClass(scope.row.ordersDiff)">
                ({{ formatDiff(scope.row.ordersDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="CTR (%)" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatPercentage(scope.row.CTR) }}</div>
              <div v-if="scope.row.ctrDiff !== null" :class="getDiffClass(scope.row.ctrDiff)">
                ({{ formatDiff(scope.row.ctrDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="CVR (%)" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatPercentage(scope.row.CVR) }}</div>
              <div v-if="scope.row.cvrDiff !== null" :class="getDiffClass(scope.row.cvrDiff)">
                ({{ formatDiff(scope.row.cvrDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="CPC" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatCurrency(scope.row.CPC) }}</div>
              <div v-if="scope.row.cpcDiff !== null" :class="getDiffClass(scope.row.cpcDiff)">
                ({{ formatDiff(scope.row.cpcDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="ACOS (%)" width="110" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatPercentage(scope.row.ACOS) }}</div>
              <div v-if="scope.row.acosDiff !== null" :class="getDiffClass(scope.row.acosDiff, true)">
                ({{ formatDiff(scope.row.acosDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="ROAS" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatNumber(scope.row.ROAS, 2) }}</div>
              <div v-if="scope.row.roasDiff !== null" :class="getDiffClass(scope.row.roasDiff)">
                ({{ formatDiff(scope.row.roasDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="zeroOrderGroups" label="零订单广告组" width="120" sortable="custom">
          <template #default="scope">
            <el-tag :type="scope.row.zeroOrderGroups > 0 ? 'warning' : 'success'">
              {{ scope.row.zeroOrderGroups }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空数据状态 -->
      <div class="empty-container" v-if="stats.length === 0 && !loading">
        <el-empty description="暂无广告性能统计数据">
          <el-button type="primary" @click="refreshData">刷新数据</el-button>
        </el-empty>
      </div>

      <!-- 分页 -->
      <div class="pagination-container" v-if="pagination.total > 0">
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
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import type { AdvertisingPerformanceStat } from "@/types/ad/AdPerformanceStat.ts";
import { getPage } from "@api/ad/stats.ts";
import { DataLine, Search, Refresh } from "@element-plus/icons-vue";
import type { TableSort } from 'element-plus';
import { ElMessage } from "element-plus";

interface Pagination {
  pageNum: number
  pageSize: number
  total: number
}

interface Filters {
  startDate: string
  endDate: string
}

const stats = ref<AdvertisingPerformanceStat[]>([]);
const loading = ref(false);

// 分页信息
const pagination = reactive<Pagination>({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 排序信息
const sortParams = reactive({
  field: 'statDate',
  order: 'desc'
})

const filters = reactive<Filters>({
  startDate: '',
  endDate: ''
});

// 格式化工具函数
const formatDate = (dateString: string | undefined): string => {
  if (!dateString) return '-';
  return dateString;
};

const formatNumber = (value: number | undefined, decimals: number = 0): string => {
  if (value === undefined || value === null) return '-';
  return value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};

const formatPercentage = (value: number | undefined): string => {
  if (value === undefined || value === null) return '-';
  return value.toFixed(2) + '%';
};

const formatCurrency = (value: number | undefined): string => {
  if (value === undefined || value === null) return '-';
  return '¥' + value.toFixed(2);
};

const formatDiff = (value: number | undefined): string => {
  if (value === undefined || value === null) return '';
  return (value >= 0 ? '+' : '') + value.toFixed(2);
};

const getDiffClass = (value: number | undefined, isAcos: boolean = false): string => {
  if (value === undefined || value === null) return '';

  // ACOS 指标特殊处理：值越小越好
  if (isAcos) {
    return value > 0 ? 'diff-down' : value < 0 ? 'diff-up' : '';
  }

  return value > 0 ? 'diff-up' : value < 0 ? 'diff-down' : '';
};

// 数据获取函数
const fetchData = async () => {
  loading.value = true;
  try {
    const params: Record<string, any> = {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      sortBy: sortParams.field,
      sortOrder: sortParams.order === 'ascending' ? 'ASC' : 'DESC'
    };

    // 添加日期筛选条件
    if (filters.startDate) {
      params.startDate = filters.startDate;
    }
    if (filters.endDate) {
      params.endDate = filters.endDate;
    }

    console.log('请求参数:', params);
    const response = await getPage(params);
    console.log('响应数据:', response);

    if (response && response.code === 200) {
      stats.value = response.data?.content || [];
      pagination.total = response.data?.totalElements || 0;
    } else {
      throw new Error(response?.message || '获取数据失败');
    }
  } catch (error: any) {
    ElMessage.error('获取广告性能数据失败: ' + (error.message || '未知错误'));
    console.error('获取广告性能数据失败:', error);
    stats.value = [];
    pagination.total = 0;
  } finally {
    loading.value = false;
  }
};

const refreshData = () => {
  fetchData();
};

const resetFilters = () => {
  filters.startDate = '';
  filters.endDate = '';
  pagination.pageNum = 1;
  sortParams.field = 'statDate';
  sortParams.order = 'desc';
  fetchData();
};

const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  pagination.pageNum = 1;
  fetchData();
};

const handleCurrentChange = (page: number) => {
  pagination.pageNum = page;
  fetchData();
};

const handleSortChange = ({ prop, order }: TableSort) => {
  console.log('排序变化:', prop, order);
  if (prop && order) {
    sortParams.field = prop;
    sortParams.order = order;
  } else {
    // 重置为默认排序
    sortParams.field = 'statDate';
    sortParams.order = 'desc';
  }
  pagination.pageNum = 1;
  fetchData();
};

onMounted(() => {
  fetchData();
});
</script>