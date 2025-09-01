<!-- views/ad/AdPerformanceStats.vue -->
<template>
  <div class="page-container">
    <div class="content-card">
      <div class="flex-between page-title">
        <div class="flex gap-sm">
          <el-icon class="text-primary" :size="20">
            <DataLine/>
          </el-icon>
          <span>{{ currentView === 'performance' ? '广告性能统计数据' : '新客广告统计数据' }}</span>
        </div>
        <div class="flex gap-sm">
          <el-button-group>
            <el-button
                :type="currentView === 'performance' ? 'primary' : 'default'"
                @click="switchView('performance')"
            >
              性能统计
            </el-button>
            <el-button
                :type="currentView === 'newCustomer' ? 'primary' : 'default'"
                @click="switchView('newCustomer')"
            >
              新客统计
            </el-button>
          </el-button-group>
          <el-button type="primary" @click="refreshData" :loading="loading" class="btn-primary">
            <el-icon class="mr-1">
              <Refresh/>
            </el-icon>
            刷新数据
          </el-button>
        </div>
      </div>

      <!-- 性能统计视图 -->
      <template v-if="currentView === 'performance'">
        <!-- 查询条件 -->
        <el-card class="mb-4" shadow="hover">
          <el-form :inline="true" class="flex-between" @submit.prevent="fetchPerformanceData">
            <div class="flex gap-md flex-wrap">
              <el-form-item label="店铺">
                <el-select v-model="performanceFilters.shopName" placeholder="请选择店铺" clearable
                           style="width: 150px">
                  <el-option label="MAIJIN" value="MAIJIN"/>
                  <el-option label="haofang" value="C00484556"/>
                  <el-option label="AOZE" value="C01080988"/>
                  <el-option label="A" value="AA01165005"/>
                </el-select>
              </el-form-item>
              <el-form-item label="广告组">
                <el-input v-model="performanceFilters.campaignName" placeholder="请输入广告组名称" clearable
                          style="width: 150px"/>
              </el-form-item>
              <el-form-item label="问题类型">
                <el-select v-model="performanceFilters.metricType" placeholder="请选择问题类型" clearable
                           style="width: 150px">
                  <el-option label="CTR异常下降" value="CTR_MIN"/>
                  <el-option label="CVR异常下降" value="CVR_MIN"/>
                  <el-option label="CPC异常上升" value="CPC_MAX"/>
                  <el-option label="ACOS异常上升" value="ACOS_MAX"/>
                  <el-option label="曝光量异常下降" value="IMPRESSIONS_MIN"/>
                </el-select>
              </el-form-item>
              <el-form-item label="起始日期">
                <el-date-picker
                    v-model="performanceFilters.startDate"
                    type="date"
                    placeholder="选择起始日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    style="width: 150px"
                />
              </el-form-item>
              <el-form-item label="结束日期">
                <el-date-picker
                    v-model="performanceFilters.endDate"
                    type="date"
                    placeholder="选择结束日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    style="width: 150px"
                />
              </el-form-item>
            </div>
            <div class="flex gap-sm">
              <el-button type="primary" @click="fetchPerformanceData">
                <el-icon class="mr-1">
                  <Search/>
                </el-icon>
                查询
              </el-button>
              <el-button @click="resetPerformanceFilters">
                <el-icon class="mr-1">
                  <Refresh/>
                </el-icon>
                重置
              </el-button>
            </div>
          </el-form>
        </el-card>

        <!-- 数据统计提示 -->
        <div v-if="performancePagination.total > 0" class="mb-4">
          <el-alert
              :title="`共找到 ${performancePagination.total} 条广告性能数据，当前显示第 ${performancePagination.pageNum} 页，共 ${Math.ceil(performancePagination.total / performancePagination.pageSize)} 页`"
              type="info"
              show-icon
              :closable="false"
              effect="light"
          />
        </div>

        <!-- 数据表格 -->
        <el-table
            :data="performanceStats"
            border
            stripe
            highlight-current-row
            style="width: 100%"
            v-loading="loading"
            :default-sort="{prop: 'statDate', order: 'descending'}"
            @sort-change="handlePerformanceSortChange"
            row-key="id"
            class="mb-4"
        >
          <el-table-column prop="campaignName"
                           label="广告组"
                           min-width="120"
                           sortable="custom"
                           show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="statDate" label="统计日期" width="120" sortable="custom">
            <template #default="scope">
              <span class="text-primary">{{ formatDate(scope.row.statDate) }}</span>
            </template>
          </el-table-column>

          <el-table-column label="曝光量" width="120" sortable="custom">
            <template #default="scope">
              <div class="flex-column">
                <span class="font-bold">{{ formatNumber(scope.row.impressions) }}</span>
                <span v-if="scope.row.impressionsDiff !== null"
                      :class="scope.row.impressionsDiff >= 0 ? 'text-success' : 'text-error'">
                  ({{ formatDiff(scope.row.impressionsDiff) }}%)
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="CTR (%)" width="100" sortable="custom">
            <template #default="scope">
              <div class="flex-column">
                <span class="font-bold">{{ formatNumber(scope.row.ctr) }}%</span>
                <span v-if="scope.row.ctrDiff !== null"
                      :class="scope.row.ctrDiff >= 0 ? 'text-success' : 'text-error'">
                  ({{ formatDiff(scope.row.ctrDiff) }}%)
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="CVR (%)" width="120" sortable="custom">
            <template #default="scope">
              <div class="flex-column">
                <span class="font-bold">{{ formatNumber(scope.row.cvr) }}%</span>
                <span v-if="scope.row.cvrDiff !== null"
                      :class="scope.row.cvrDiff >= 0 ? 'text-success' : 'text-error'">
                  ({{ formatDiff(scope.row.cvrDiff) }}%)
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="CPC" width="100" sortable="custom">
            <template #default="scope">
              <div class="flex-column">
                <span class="font-bold">{{ formatNumber(scope.row.cpc) }}</span>
                <span v-if="scope.row.cpcDiff !== null"
                      :class="scope.row.cpcDiff >= 0 ? 'text-error' : 'text-success'">
                  ({{ formatDiff(scope.row.cpcDiff) }}%)
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="ACOS (%)" width="110" sortable="custom">
            <template #default="scope">
              <div class="flex-column">
                <span class="font-bold">{{ scope.row.acos }}%</span>
                <span v-if="scope.row.acosDiff !== null"
                      :class="scope.row.acosDiff >= 0 ? 'text-error' : 'text-success'">
                  ({{ formatDiff(scope.row.acosDiff) }}%)
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="ROAS" width="100" sortable="custom">
            <template #default="scope">
              <div class="flex-column">
                <span class="font-bold">{{ formatNumber(scope.row.roas) }}</span>
                <span v-if="scope.row.roasDiff !== null"
                      :class="scope.row.roasDiff >= 0 ? 'text-success' : 'text-error'">
                  ({{ formatDiff(scope.row.roasDiff) }}%)
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TACoS" width="100" sortable="custom">
            <template #default="scope">
              <div class="flex-column">
                <span class="font-bold">{{ formatNumber(scope.row.tacos) }}</span>
                <span v-if="scope.row.tacosDiff !== null"
                      :class="scope.row.tacosDiff >= 0 ? 'text-error' : 'text-success'">
                  ({{ formatDiff(scope.row.tacosDiff) }}%)
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="zeroOrderGroups" label="零订单广告组" width="120" sortable="custom" align="center">
            <template #default="scope">
              <el-tag :type="scope.row.zeroOrderGroups > 0 ? 'warning' : 'success'" effect="light">
                {{ scope.row.zeroOrderGroups }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="metricType" label="告警信息" min-width="30" align="center"/>
        </el-table>

        <!-- 空数据状态 -->
        <div class="empty-state" v-if="performanceStats.length === 0 && !loading">
          <el-empty description="暂无广告性能统计数据">
            <template #image>
              <el-icon :size="48" class="empty-icon">
                <DataLine/>
              </el-icon>
            </template>
            <el-button type="primary" @click="refreshData" class="empty-action">刷新数据</el-button>
          </el-empty>
        </div>

        <!-- 分页 -->
        <div class="flex-between" v-if="performancePagination.total > 0">
          <span class="text-disabled">共 {{ performancePagination.total }} 条记录</span>
          <el-pagination
              v-model:current-page="performancePagination.pageNum"
              v-model:page-size="performancePagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="performancePagination.total"
              layout="sizes, prev, pager, next, jumper"
              @size-change="handlePerformanceSizeChange"
              @current-change="handlePerformanceCurrentChange"
              background
          />
        </div>
      </template>

      <!-- 新客统计视图 -->
      <template v-else>
        <!-- 查询条件 -->
        <el-card class="mb-4" shadow="hover">
          <el-form :inline="true" class="flex-between" @submit.prevent="fetchNewCustomerData">
            <div class="flex gap-md flex-wrap">
              <el-form-item label="起始日期">
                <el-date-picker
                    v-model="newCustomerFilters.startDate"
                    type="date"
                    placeholder="选择起始日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    style="width: 150px"
                />
              </el-form-item>
              <el-form-item label="结束日期">
                <el-date-picker
                    v-model="newCustomerFilters.endDate"
                    type="date"
                    placeholder="选择结束日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    style="width: 150px"
                />
              </el-form-item>
            </div>
            <div class="flex gap-sm">
              <el-button type="primary" @click="fetchNewCustomerData">
                <el-icon class="mr-1">
                  <Search/>
                </el-icon>
                查询
              </el-button>
              <el-button @click="resetNewCustomerFilters">
                <el-icon class="mr-1">
                  <Refresh/>
                </el-icon>
                重置
              </el-button>
            </div>
          </el-form>
        </el-card>

        <!-- 数据统计提示 -->
        <div v-if="newCustomerPagination.total > 0" class="mb-4">
          <el-alert
              :title="`共找到 ${newCustomerPagination.total} 条新客广告数据，当前显示第 ${newCustomerPagination.pageNum} 页，共 ${Math.ceil(newCustomerPagination.total / newCustomerPagination.pageSize)} 页`"
              type="info"
              show-icon
              :closable="false"
              effect="light"
          />
        </div>

        <!-- 数据表格 -->
        <el-table
            :data="newCustomerStats"
            border
            stripe
            highlight-current-row
            style="width: 100%"
            v-loading="loading"
            :default-sort="{prop: 'createdAd', order: 'descending'}"
            @sort-change="handleNewCustomerSortChange"
            row-key="id"
            class="mb-4"
        >
          <el-table-column prop="adGroupId" label="广告组ID" width="120" sortable="custom"></el-table-column>
          <el-table-column prop="statDate" label="统计日期" width="120" sortable="custom">
            <template #default="scope">
              <span class="text-primary">{{ formatDate(scope.row.statDate) }}</span>
            </template>
          </el-table-column>

          <el-table-column label="CNPC" width="120" sortable="custom">
            <template #default="scope">
              <div class="flex-column">
                <span class="font-bold">{{ formatNumber(scope.row.cnpc) }}</span>
                <span v-if="scope.row.cpncDiff !== null"
                      :class="scope.row.cpncDiff >= 0 ? 'text-error' : 'text-success'">
                  ({{ formatDiff(scope.row.cpncDiff) }}%)
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="NC-ACOS (%)" width="120" sortable="custom">
            <template #default="scope">
              <div class="flex-column">
                <span class="font-bold">{{ scope.row.ncAcos }}%</span>
                <span v-if="scope.row.ncAcosDiff !== null"
                      :class="scope.row.ncAcosDiff >= 0 ? 'text-error' : 'text-success'">
                  ({{ formatDiff(scope.row.ncAcosDiff) }}%)
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="createdAd" label="创建时间" width="180" sortable="custom">
            <template #default="scope">
              <span class="text-disabled">{{ formatDate(scope.row.createdAd) }}</span>
            </template>
          </el-table-column>
        </el-table>

        <!-- 空数据状态 -->
        <div class="empty-state" v-if="newCustomerStats.length === 0 && !loading">
          <el-empty description="暂无新客广告统计数据">
            <template #image>
              <el-icon :size="48" class="empty-icon">
                <DataLine/>
              </el-icon>
            </template>
            <el-button type="primary" @click="refreshData" class="empty-action">刷新数据</el-button>
          </el-empty>
        </div>

        <!-- 分页 -->
        <div class="flex-between" v-if="newCustomerPagination.total > 0">
          <span class="text-disabled">共 {{ newCustomerPagination.total }} 条记录</span>
          <el-pagination
              v-model:current-page="newCustomerPagination.pageNum"
              v-model:page-size="newCustomerPagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="newCustomerPagination.total"
              layout="sizes, prev, pager, next, jumper"
              @size-change="handleNewCustomerSizeChange"
              @current-change="handleNewCustomerCurrentChange"
              background
          />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue';
import type {AdvertisingPerformanceStat} from "@/types/ad/AdPerformanceStat.ts";
import {getPage as getPerformancePage} from "@api/ad/stats.ts";
import {DataLine, Refresh, Search} from "@element-plus/icons-vue";
import {ElMessage} from "element-plus";
import {formatDate, formatNumber} from "@/utils";
import type {AdNewCustomerStat} from "@/types/ad/AdNewCustomer.ts";
import {getPage} from "@api/ad/newCustomer.ts";

// 视图状态
const currentView = ref<'performance' | 'newCustomer'>('performance');

// 性能统计数据状态
const performanceStats = ref<AdvertisingPerformanceStat[]>([]);
const performanceFilters = reactive({
  startDate: '',
  endDate: '',
  shopName: '',
  campaignName: '',
  metricType: ''
});
const performancePagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
});
const performanceSortParams = reactive({
  sortBy: 'statDate',
  order: 'desc'
});

// 新客统计数据状态
const newCustomerStats = ref<AdNewCustomerStat[]>([]);
const newCustomerFilters = reactive({
  startDate: '',
  endDate: ''
});
const newCustomerPagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
});
const newCustomerSortParams = reactive({
  sortBy: 'createdAd',
  order: 'desc'
});

const loading = ref(false);

const formatDiff = (value: number | undefined): string => {
  if (value === undefined || value === null) return '';
  return (value >= 0 ? '+' : '') + value.toFixed(0);
};

// 切换视图
const switchView = (view: 'performance' | 'newCustomer') => {
  currentView.value = view;
  if (view === 'performance' && performanceStats.value.length === 0) {
    fetchPerformanceData();
  } else if (view === 'newCustomer' && newCustomerStats.value.length === 0) {
    fetchNewCustomerData();
  }
};

// 性能统计相关方法
const fetchPerformanceData = async () => {
  loading.value = true;
  try {
    const params: any = {
      pageNum: performancePagination.pageNum - 1,
      pageSize: performancePagination.pageSize,
      sortBy: performanceSortParams.sortBy,
      order: performanceSortParams.order === 'ascending' ? 'ASC' : 'DESC'
    };

    // 添加所有过滤条件
    if (performanceFilters.startDate) {
      params.startDate = performanceFilters.startDate;
    }
    if (performanceFilters.endDate) {
      params.endDate = performanceFilters.endDate;
    }
    if (performanceFilters.shopName) {
      params.shopName = performanceFilters.shopName;
    }
    if (performanceFilters.campaignName) {
      params.campaignName = performanceFilters.campaignName;
    }
    if (performanceFilters.metricType) {
      params.metricType = performanceFilters.metricType;
    }

    const response = await getPerformancePage(params);

    if (response && response.code === 200) {
      performanceStats.value = response.data?.content || [];
      performancePagination.total = response.data?.totalElements || 0;
    } else {
      throw new Error(response?.message || '获取数据失败');
    }
  } catch (error: any) {
    ElMessage.error('获取广告性能数据失败: ' + (error.message || '未知错误'));
    console.error('获取广告性能数据失败:', error);
    performanceStats.value = [];
    performancePagination.total = 0;
  } finally {
    loading.value = false;
  }
};

const resetPerformanceFilters = () => {
  performanceFilters.startDate = '';
  performanceFilters.endDate = '';
  performanceFilters.shopName = '';
  performanceFilters.campaignName = '';
  performanceFilters.metricType = '';
  performancePagination.pageNum = 1;
  performanceSortParams.sortBy = 'statDate';
  performanceSortParams.order = 'desc';
  fetchPerformanceData();
};

const handlePerformanceSizeChange = (size: number) => {
  performancePagination.pageSize = size;
  performancePagination.pageNum = 1;
  fetchPerformanceData();
};

const handlePerformanceCurrentChange = (page: number) => {
  performancePagination.pageNum = page;
  fetchPerformanceData();
};

const handlePerformanceSortChange = ({prop, order}: { prop: string; order: string }) => {
  if (prop && order) {
    performanceSortParams.sortBy = prop;
    performanceSortParams.order = order;
  } else {
    performanceSortParams.sortBy = 'statDate';
    performanceSortParams.order = 'desc';
  }
  performancePagination.pageNum = 1;
  fetchPerformanceData();
};

// 新客统计相关方法
const fetchNewCustomerData = async () => {
  loading.value = true;
  try {
    const params: any = {
      pageNum: newCustomerPagination.pageNum - 1,
      pageSize: newCustomerPagination.pageSize,
      sortBy: newCustomerSortParams.sortBy,
      order: newCustomerSortParams.order === 'ascending' ? 'ASC' : 'DESC'
    };

    if (newCustomerFilters.startDate) {
      params.startDate = newCustomerFilters.startDate;
    }
    if (newCustomerFilters.endDate) {
      params.endDate = newCustomerFilters.endDate;
    }

    const response = await getPage(params);

    if (response && response.code === 200) {
      newCustomerStats.value = response.data?.content || [];
      newCustomerPagination.total = response.data?.totalElements || 0;
    } else {
      throw new Error(response?.message || '获取数据失败');
    }
  } catch (error: any) {
    ElMessage.error('获取新客广告数据失败: ' + (error.message || '未知错误'));
    console.error('获取新客广告数据失败:', error);
    newCustomerStats.value = [];
    newCustomerPagination.total = 0;
  } finally {
    loading.value = false;
  }
};

const resetNewCustomerFilters = () => {
  newCustomerFilters.startDate = '';
  newCustomerFilters.endDate = '';
  newCustomerPagination.pageNum = 1;
  newCustomerSortParams.sortBy = 'createdAd';
  newCustomerSortParams.order = 'desc';
  fetchNewCustomerData();
};

const handleNewCustomerSizeChange = (size: number) => {
  newCustomerPagination.pageSize = size;
  newCustomerPagination.pageNum = 1;
  fetchNewCustomerData();
};

const handleNewCustomerCurrentChange = (page: number) => {
  newCustomerPagination.pageNum = page;
  fetchNewCustomerData();
};

const handleNewCustomerSortChange = ({prop, order}: { prop: string; order: string }) => {
  if (prop && order) {
    newCustomerSortParams.sortBy = prop;
    newCustomerSortParams.order = order;
  } else {
    newCustomerSortParams.sortBy = 'createdAd';
    newCustomerSortParams.order = 'desc';
  }
  newCustomerPagination.pageNum = 1;
  fetchNewCustomerData();
};

const refreshData = () => {
  if (currentView.value === 'performance') {
    fetchPerformanceData();
  } else {
    fetchNewCustomerData();
  }
};

onMounted(() => {
  fetchPerformanceData();
});
</script>

<style scoped lang="scss">
.flex-wrap {
  flex-wrap: wrap;
}

.flex-column {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.text-success {
  color: #67c23a;
}

.text-error {
  color: #f56c6c;
}
</style>
