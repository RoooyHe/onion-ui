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
              <div v-if="scope.row.impressionsDiff !== null">
                ({{ formatDiff(scope.row.impressionsDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="CTR (%)" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatPercent(scope.row.ctr) }}</div>
              <div v-if="scope.row.ctrDiff !== null">
                ({{ formatDiff(scope.row.ctrDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="CVR (%)" width="120" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatPercent(scope.row.cvr) }}</div>
              <div v-if="scope.row.cvrDiff !== null">
                ({{ formatDiff(scope.row.cvrDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="CPC" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ scope.row.cpc }}</div>
              <div v-if="scope.row.cpcDiff !== null">
                ({{ formatDiff(scope.row.cpcDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="ACOS (%)" width="110" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatPercent(scope.row.acos) }}</div>
              <div v-if="scope.row.acosDiff !== null">
                ({{ formatDiff(scope.row.acosDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="ROAS" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatNumber(scope.row.roas) }}</div>
              <div v-if="scope.row.roasDiff !== null">
                ({{ formatDiff(scope.row.roasDiff) }})
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="TACoS" width="100" sortable="custom">
          <template #default="scope">
            <div class="metric-cell">
              <div class="metric-value">{{ formatNumber(scope.row.tacos) }}</div>
              <div v-if="scope.row.tacosDiff !== null">
                ({{ formatDiff(scope.row.tacosDiff) }})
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
      <div class="empty-state" v-if="stats.length === 0 && !loading">
        <el-empty description="暂无广告性能统计数据">
          <el-button type="primary" @click="refreshData">刷新数据</el-button>
        </el-empty>
      </div>

      <!-- 分页 -->
      <div class="page-container" v-if="pagination.total > 0">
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
import {onMounted, reactive, ref} from 'vue';
import type {AdvertisingPerformanceStat} from "@/types/ad/AdPerformanceStat.ts";
import {getPage} from "@api/ad/stats.ts";
import {DataLine, Refresh, Search} from "@element-plus/icons-vue";
import {ElMessage} from "element-plus";
import {formatDate, formatNumber, formatPercent} from "@/utils";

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
  sortBy: 'statDate',
  order: 'desc'
})

const filters = reactive<Filters>({
  startDate: '',
  endDate: ''
});

const formatDiff = (value: number | undefined): string => {
  if (value === undefined || value === null) return '';
  return (value >= 0 ? '+' : '') + value.toFixed(2);
};

// 数据获取函数
const fetchData = async () => {
  loading.value = true;
  try {
    const params: Record<string, any> = {
      pageNum: pagination.pageNum -1 ,
      pageSize: pagination.pageSize,
      sortBy: sortParams.sortBy,
      order: sortParams.order === 'ascending' ? 'ASC' : 'DESC'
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
  sortParams.sortBy = 'statDate';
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

const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  console.log('排序变化:', prop, order);
  if (prop && order) {
    sortParams.sortBy = prop;
    sortParams.order = order;
  } else {
    // 重置为默认排序
    sortParams.sortBy = 'statDate';
    sortParams.order = 'desc';
  }
  pagination.pageNum = 1;
  fetchData();
};

onMounted(() => {
  fetchData();
});
</script>