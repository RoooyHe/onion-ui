<!-- views/ad/AdNewCustomerStats.vue -->
<template>
  <div class="page-container">
    <div class="content-card">
      <div class="flex-between page-title">
        <div class="flex gap-sm">
          <el-icon class="text-primary" :size="20">
            <DataLine/>
          </el-icon>
          <span>新客广告统计数据</span>
        </div>
        <div>
          <el-button type="primary" @click="refreshData" :loading="loading" class="btn-primary">
            <el-icon class="mr-1">
              <Refresh/>
            </el-icon>
            刷新数据
          </el-button>
        </div>
      </div>

      <!-- 查询条件 -->
      <el-card class="mb-4" shadow="hover">
        <el-form :inline="true" class="flex-between" @submit.prevent="fetchData">
          <div class="flex gap-md flex-wrap">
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
          </div>
          <div class="flex gap-sm">
            <el-button type="primary" @click="fetchData">
              <el-icon class="mr-1">
                <Search/>
              </el-icon>
              查询
            </el-button>
            <el-button @click="resetFilters">
              <el-icon class="mr-1">
                <Refresh/>
              </el-icon>
              重置
            </el-button>
          </div>
        </el-form>
      </el-card>

      <!-- 数据统计提示 -->
      <div v-if="pagination.total > 0" class="mb-4">
        <el-alert
            :title="`共找到 ${pagination.total} 条新客广告数据，当前显示第 ${pagination.pageNum} 页，共 ${Math.ceil(pagination.total / pagination.pageSize)} 页`"
            type="info"
            show-icon
            :closable="false"
            effect="light"
        />
      </div>

      <!-- 数据表格 -->
      <el-table
          :data="stats"
          border
          stripe
          highlight-current-row
          style="width: 100%"
          v-loading="loading"
          :default-sort="{prop: 'createdAd', order: 'descending'}"
          @sort-change="handleSortChange"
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
                ({{ formatDiff(scope.row.cpncDiff) }})
              </span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="NC-ACOS (%)" width="120" sortable="custom">
          <template #default="scope">
            <div class="flex-column">
              <span class="font-bold">{{ formatPercent(scope.row.ncAcos) }}</span>
              <span v-if="scope.row.ncAcosDiff !== null"
                    :class="scope.row.ncAcosDiff >= 0 ? 'text-error' : 'text-success'">
                ({{ formatDiff(scope.row.ncAcosDiff) }})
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
      <div class="empty-state" v-if="stats.length === 0 && !loading">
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
      <div class="flex-between" v-if="pagination.total > 0">
        <span class="text-disabled">共 {{ pagination.total }} 条记录</span>
        <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            background
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue';
import {DataLine, Refresh, Search} from "@element-plus/icons-vue";
import {ElMessage} from "element-plus";
import {formatDate, formatNumber, formatPercent} from "@/utils";
import {getPage} from "@api/ad/newCustomer.ts";
import type {AdNewCustomerStat} from "@/types/ad/AdNewCustomer.ts";
import type {PageParams} from "@/types/global";

interface Pagination {
  pageNum: number
  pageSize: number
  total: number
}

interface Filters {
  startDate: string
  endDate: string
}

const stats = ref<AdNewCustomerStat[]>([]);
const loading = ref(false);

// 分页信息
const pagination = reactive<Pagination>({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 排序信息
const sortParams = reactive({
  sortBy: 'createdAd',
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
    const params: PageParams = {
      pageNum: pagination.pageNum - 1,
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

    const response = await getPage(params);

    if (response && response.code === 200) {
      stats.value = response.data?.content || [];
      pagination.total = response.data?.totalElements || 0;
    } else {
      throw new Error(response?.message || '获取数据失败');
    }
  } catch (error: any) {
    ElMessage.error('获取新客广告数据失败: ' + (error.message || '未知错误'));
    console.error('获取新客广告数据失败:', error);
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
  sortParams.sortBy = 'createdAd';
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
    sortParams.sortBy = 'createdAd';
    sortParams.order = 'desc';
  }
  pagination.pageNum = 1;
  fetchData();
};

onMounted(() => {
  fetchData();
});
</script>
