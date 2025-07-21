<template>
  <div class="rubbish-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>垃圾数据管理</span>
          <div style="display: flex; align-items: center; gap: 16px;">
            <el-input v-model="searchKeyword" placeholder="关键词筛选" style="width:200px" />
            <el-input v-model="searchProductId" placeholder="产品ID筛选" style="width:200px; margin-left:8px;" />
            <el-date-picker
              v-model="searchDateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              style="width: 260px; margin-left:8px;"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
            <div class="action-buttons">
              <el-button type="primary" @click="fetchData">搜索</el-button>
            </div>
          </div>
        </div>
      </template>
      <el-table :data="tableData" style="width:100%;margin-top:16px;">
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
        <el-table-column prop="productName" label="产品名称" min-width="120"/>
        <el-table-column prop="productId" label="产品ID" min-width="180"/>
        <el-table-column prop="keyword" label="关键词" min-width="180"/>
        <el-table-column prop="createTime" label="创建时间" min-width="180"/>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button type="danger" size="small" @click="remove(scope.row)">回滚</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pageNum"
            v-model:page-size="pageSize"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="fetchData"
            @current-change="fetchData"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import {ref, onMounted} from 'vue'
import {ElMessage} from 'element-plus'
import request from '@/api/request'
import '@/components/common/CommonStyle.css'

const tableData = ref([])
const searchKeyword = ref('')
const searchProductId = ref('')
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchDateRange = ref([])

const fetchData = async () => {
  const res = await request.get('/api/v1/wing/rubbish/listWithImage', {
    params: {
      keyword: searchKeyword.value,
      productId: searchProductId?.value || '',
      startTime: searchDateRange.value?.[0] || '',
      endTime: searchDateRange.value?.[1] || '',
      pageNum: pageNum.value,
      pageSize: pageSize.value
    }
  })
  if (res.data.code === 200) {
    tableData.value = res.data.data
    total.value = res.data.data.length
  }
}

const remove = async (row) => {
  await request.delete(`/api/v1/wing/rubbish/delete/${row.id}`)
  ElMessage.success('回滚成功')
  fetchData()
}

onMounted(fetchData)
</script>

<style scoped>
/* 如有页面独有样式可在此补充 */
</style>