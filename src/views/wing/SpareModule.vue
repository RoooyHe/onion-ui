<template>
  <div class="spare-module">
    <el-card>
      <!-- 卡片头部 -->
      <template #header>
        <div class="card-header">
          <span>选品数据管理</span>
          <div class="action-buttons">
          </div>
        </div>
      </template>
      <!-- 搜索条件表单 -->
      <div class="search-form">
        <el-form :inline="true">
          <el-form-item label="关键词">
            <el-input v-model="searchKeyword" placeholder="关键词筛选" clearable style="width:200px"/>
          </el-form-item>
          <el-form-item label="产品ID">
            <el-input v-model="searchProductId" placeholder="产品ID筛选" clearable style="width:200px"/>
          </el-form-item>
          <el-form-item label="创建时间">
            <el-date-picker
                v-model="searchDateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                style="width: 260px;"
                value-format="YYYY-MM-DD HH:mm:ss"
                clearable
            />
          </el-form-item>
          <el-button type="primary" @click="fetchData">搜索</el-button>
        </el-form>
      </div>
      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          height="500px"
          style="width: 100%; margin-top: 20px;"
          v-loading="loading"
          @sort-change="handleSortChange"
          row-key="id"
          :default-sort="{prop: 'id', order: 'descending'}"
          border
          stripe
      >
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
        <el-table-column prop="productId" label="产品ID" width="120" sortable="custom"/>
        <el-table-column prop="createTime" label="创建时间" width="160" sortable="custom">
          <template #default="scope">
            <span>{{ formatDateTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="keyword" label="关键词" width="120" />
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button type="danger" size="small" @click="remove(scope.row)">回滚</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pageNum"
            v-model:page-size="pageSize"
            :total="total"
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
import {onMounted, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {deleteRubbish, rubbishListWithImage} from "@api/wing/rubbish";
import {formatDateTime, formatNumber, formatPercent, formatPresentColor} from "@/utils";

const loading = ref(false)
const tableData = ref([])
const searchKeyword = ref('')
const searchProductId = ref('')
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchDateRange = ref([])

const fetchData = async () => {
  const res = await rubbishListWithImage({

    keyword: searchKeyword.value,
    productId: searchProductId?.value || '',
    startTime: searchDateRange.value?.[0] || '',
    endTime: searchDateRange.value?.[1] || '',
    type: 2,
    pageNum: pageNum.value - 1, // 通常后端分页从0开始
    pageSize: pageSize.value

  })
  if (res.code === 200) {
    const data = res.data
    tableData.value = data.content || []
    total.value = data.totalElements || 0
  }
}

const remove = async (row) => {
  await deleteRubbish(row.id)
  ElMessage.success('回滚成功')
  fetchData()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  pageNum.value = 1
  fetchData()
}
const handleCurrentChange = (num) => {
  pageNum.value = num
  fetchData()
}

const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  sortBy.value = prop || undefined
  sortOrder.value = order === 'ascending' ? 'ASC' : order === 'descending' ? 'DESC' : undefined
  pagination.value.pageNum = 1
  searchData()
}

onMounted(fetchData)
</script>