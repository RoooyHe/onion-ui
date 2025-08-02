<template>
  <div class="rubbish-module">
    <el-card>
      <!-- 卡片头部 -->
      <template #header>
        <div class="card-header">
          <span>垃圾数据管理</span>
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
      <el-table :data="tableData" style="width:100%;margin-top:16px;"
                :header-cell-style="{background:'#f5f7fa',fontWeight:500,color:'#606266',fontSize:'13px'}">
        <el-table-column label="图片" width="80">
          <template #default="scope">
            <el-image
                :src="scope.row.imagePath"
                fit="cover"
                style="width: 50px; height: 50px; border-radius: 4px"
                :preview-src-list="[scope.row.imagePath]"
                :preview-teleported="true"
                :lazy="true"
            />
          </template>
        </el-table-column>
        <el-table-column prop="productName" label="产品名称" min-width="120" show-overflow-tooltip/>
        <el-table-column prop="productId" label="产品ID" min-width="180"/>
        <el-table-column prop="keyword" label="关键词" min-width="180"/>
        <el-table-column prop="createTime" label="创建时间" min-width="180"/>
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

<script setup>
import {onMounted, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {deleteRubbish, rubbishListWithImage} from "@api/wing/rubbish";

const tableData = ref([])
const searchKeyword = ref('')
const searchProductId = ref('')
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchDateRange = ref([])

const fetchData = async () => {
  const res = await rubbishListWithImage(
      {
        keyword: searchKeyword.value,
        productId: searchProductId?.value || '',
        startTime: searchDateRange.value?.[0] || '',
        endTime: searchDateRange.value?.[1] || '',
        type: 1,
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

onMounted(fetchData)
</script>