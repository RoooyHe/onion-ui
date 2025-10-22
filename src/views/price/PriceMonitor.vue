<template>
  <div class="price-monitor">
    <el-card class="el-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="ui-icon" :size="20">
              <DataLine/>
            </el-icon>
            <span class="page-title">价格监控数据</span>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 -->
      <div class="search-wrapper">
        <el-form
            :model="searchForm"
            @submit.prevent="priceAnalyze"
            :inline="true"
            label-width="90px"
            class="search-form"
        >
          <el-form-item label="VID">
            <el-input
                v-model="searchForm.vendorItemId"
                placeholder="请输入VID"
                clearable
                style="width: 200px"
                @keyup.enter="priceAnalyze"
            />
          </el-form-item>
          <el-form-item label="开启状态">
            <el-select
                v-model="searchForm.latest"
                placeholder="请选择状态"
                clearable
                style="width: 120px"
            >
              <el-option label="开启" :value="true"/>
              <el-option label="关闭" :value="false"/>
            </el-select>
          </el-form-item>
          <el-form-item label-width="0">
            <el-button
                type="primary"
                @click="priceAnalyze"
                :icon="Search"
                :loading="loading"
            >
              搜索
            </el-button>
            <el-button @click="resetSearch" :icon="Refresh">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <div class="table-container">
        <el-table
            :data="tableData"
            height="calc(100vh - 360px)"
            style="width: 100%"
            v-loading="loading"
            @sort-change="handleSortChange"
            row-key="id"
            :default-sort="{prop: 'priceDate', order: 'descending'}"
            border
            stripe
            :header-cell-style="{background: '#f5f7fa', color: '#606266', fontWeight: 'bold'}"
        >
          <el-table-column
              prop="sellerProductId"
              label="注册商品ID"
              width="130"
              align="center"
              fixed
              show-overflow-tooltip
          />
          <el-table-column
              prop="vendorItemId"
              label="选项ID"
              width="120"
              align="center"
              fixed
              show-overflow-tooltip
          />
          <el-table-column
              prop="vendorId"
              label="商铺ID"
              width="120"
              align="center"
              show-overflow-tooltip
          />
          <el-table-column
              prop="sellerProductName"
              label="注册商品名"
              min-width="180"
              align="left"
              show-overflow-tooltip
          />
          <el-table-column
              prop="itemName"
              label="选项名称"
              min-width="150"
              align="left"
              show-overflow-tooltip
          />
          <el-table-column
              prop="msrp"
              label="MSRP"
              width="100"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="asp"
              label="ASP"
              width="100"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="lowestPrice"
              label="最低到手价"
              width="110"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="instantDiscountedPrice"
              label="立减后到手价"
              width="120"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="currentPrice"
              label="当前到手价"
              width="110"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="historyLowestPrice"
              label="历史最低价"
              width="110"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="discountRateTag"
              label="折扣率标记"
              width="100"
              align="center"
          />
          <el-table-column
              prop="reductionConditions"
              label="立减满减条件"
              width="120"
              align="center"
              show-overflow-tooltip
          />
          <el-table-column
              prop="immediateReductionPresent"
              label="立减折扣率"
              width="110"
              align="center"
         />
          <el-table-column
              prop="immediateReductionPrice"
              label="立减最大折扣金额"
              width="140"
              align="right"
          />
          <el-table-column
              prop="downloadConditions"
              label="下载满减条件"
              width="120"
              align="center"
              show-overflow-tooltip
          />
          <el-table-column
              prop="downloadReductionRates"
              label="下载折扣率"
              width="110"
              align="center"
          />
          <el-table-column
              prop="downloadReductionPrice"
              label="下载最大折扣金额"
              width="140"
              align="right"
          />
          <el-table-column
              prop="downloadMinUsePrice"
              label="下载最低使用金额"
              width="140"
              align="right"
         />
          <el-table-column
              prop="sku"
              label="SKU"
              width="150"
              align="center"
              show-overflow-tooltip
          />
        </el-table>
      </div>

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
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import {DataLine, Refresh, Search} from "@element-plus/icons-vue";
import type {PriceMonitor, PriceMonitorPageQuery} from "@/types/price/priceMonitor.ts";
import {onMounted, ref, reactive} from "vue";
import {priceAnalyzeData} from "@api/price/priceMonitor.ts";
import type {Pagination} from "@/types/global";
import {ElMessage} from 'element-plus';

const tableData = ref<PriceMonitor[]>([]);
const loading = ref(false)
const sortBy = ref<string | undefined>(undefined)
const sortOrder = ref<string | undefined>(undefined)

// 搜索表单
const searchForm = reactive<PriceMonitorPageQuery>({
  vendorItemId: undefined,
  priceDate: '',
  latest: false,
  pageNum: 1,
  pageSize: 10,
  sortBy: "",
  order: ""
})

// 分页信息
const pagination = reactive<Pagination>({
  pageNum: 1,
  pageSize: 10,
  total: 0,
})

const priceAnalyze = async () => {
  loading.value = true
  try {
    searchForm.pageNum = pagination.pageNum
    searchForm.pageSize = pagination.pageSize
    searchForm.sortBy = sortBy.value || ''
    searchForm.order = sortOrder.value || ''

    const response = await priceAnalyzeData(searchForm);
    if (response && response.code === 200) {
      tableData.value = response.data?.content || [];
      pagination.total = response.data?.totalElements || 0
    } else {
      ElMessage.error(response.msg || '获取价格监控数据失败')
    }
  } catch (err: any) {
    ElMessage.error('获取价格监控数据失败');
  } finally {
    loading.value = false
  }
}

/**
 * 重置搜索
 */
const resetSearch = () => {
  searchForm.vendorItemId = undefined
  searchForm.latest = false
  pagination.pageNum = 1
  sortBy.value = undefined
  sortOrder.value = undefined
  priceAnalyze()
}

/**
 * 分页事件
 */
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.pageNum = 1
  priceAnalyze()
}

const handleCurrentChange = (page: number) => {
  pagination.pageNum = page
  priceAnalyze()
}

const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  sortBy.value = prop || undefined
  sortOrder.value = order === 'ascending' ? 'ASC' : order === 'descending' ? 'DESC' : undefined
  pagination.pageNum = 1
  priceAnalyze()
}

onMounted(() => {
  priceAnalyze()
})
</script>