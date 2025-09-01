<!-- view/base/SellerProduct.vue -->
<template>
  <div class="seller-product-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>注册商品管理</span>
        </div>
      </template>

      <!-- 搜索条件 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="店铺名称">
            <el-input v-model="searchForm.storeName" placeholder="请输入店铺名称" clearable/>
          </el-form-item>
          <el-form-item label="商品名称">
            <el-input v-model="searchForm.sellerProductName" placeholder="请输入商品名称" clearable/>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据统计 -->
      <div class="data-stats">
        <el-alert
            :title="`共找到 ${pagination.total} 条数据，当前显示第 ${pagination.pageNum} 页，共 ${Math.ceil(pagination.total / pagination.pageSize)} 页`"
            type="info"
            show-icon
            :closable="false"
            class="stats-alert"
        />
      </div>

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          height="500px"
          style="width: 100%; margin-top: 20px;"
          v-loading="loading"
          @sort-change="handleSortChange">
        <el-table-column prop="storeName" label="店铺名称" min-width="120"/>
        <el-table-column prop="sellerProductId" label="注册商品ID" min-width="120"/>
        <el-table-column prop="displayCategoryCode" label="类目代码" min-width="100"/>
        <el-table-column prop="sellerProductName" label="商品名称" min-width="150"/>
        <el-table-column prop="brand" label="品牌" min-width="100"/>
        <el-table-column prop="statusName" label="状态" min-width="100"/>
        <el-table-column prop="monitorStatus" label="监控状态" min-width="100">
          <template #default="scope">
            <el-tag :type="getMonitorStatusType(scope.row.monitorStatus)">
              {{ getMonitorStatusText(scope.row.monitorStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="saleStartAt" label="销售开始时间" width="160" sortable>
          <template #default="scope">
            {{ formatDate(scope.row.saleStartedAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="saleEndAt" label="销售结束时间" width="160" sortable>
          <template #default="scope">
            {{ formatDate(scope.row.saleEndedAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160" sortable>
          <template #default="scope">
            {{ formatDate(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="dataUpdateAt" label="数据更新时间" width="160" sortable>
          <template #default="scope">
            {{ formatDate(scope.row.dataUpdatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button
                type="primary"
                size="small"
                @click="openMonitorDialog(scope.row)">
              修改监控
            </el-button>
          </template>
        </el-table-column>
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
        />
      </div>
    </el-card>

    <!-- 修改监控状态弹窗 -->
    <el-dialog v-model="monitorDialogVisible" title="修改监控状态" width="500px">
      <el-form :model="monitorForm" label-width="100px">
        <el-form-item label="商品名称">
          <el-input v-model="monitorForm.sellerProductName" disabled/>
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="getMonitorStatusType(monitorForm.monitorStatus)">
            {{ getMonitorStatusText(monitorForm.monitorStatus) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="监控状态">
          <el-select v-model="monitorForm.monitorStatus" placeholder="请选择监控状态">
            <el-option label="监控" :value="1"/>
            <el-option label="暂停" :value="2"/>
            <el-option label="禁止" :value="3"/>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="monitorDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="updateMonitorStatus">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {getPage, update} from '@/api/base/sellerProduct'
import {formatDate} from "@/utils";

// 搜索表单
const searchForm = ref({
  storeName: '',
  sellerProductName: ''
})

// 分页信息
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 排序参数
const sortParams = ref({
  sortBy: 'id',
  order: 'desc'
})

// 表格数据
const tableData = ref([])
const loading = ref(false)

// 监控状态弹窗
const monitorDialogVisible = ref(false)
const monitorForm = ref({
  id: 0,
  sellerProductName: '',
  monitorStatus: 1
})

// 搜索数据
const searchData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm.value,
      pageNum: pagination.value.pageNum - 1,
      pageSize: pagination.value.pageSize,
      sortBy: sortParams.value.sortBy,
      order: sortParams.value.order
    }

    const response = await getPage(params)
    if (response.code === 200) {
      tableData.value = response.data.content
      pagination.value.total = response.data.totalElements
    }
  } catch (error) {
    ElMessage.error('搜索失败')
    console.error('搜索失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.value = {
    storeName: '',
    sellerProductName: ''
  }
  pagination.value.pageNum = 1
  searchData()
}

// 分页处理
const handleSizeChange = (size: any) => {
  pagination.value.pageSize = size
  pagination.value.pageNum = 1
  searchData()
}

const handleCurrentChange = (page: any) => {
  pagination.value.pageNum = page
  searchData()
}

// 处理排序变化
const handleSortChange = (sort: any) => {
  // 将 Element Plus 的排序属性映射到后端需要的参数
  const sortBy = sort.prop || 'id'
  const order = sort.order === 'ascending' ? 'asc' : 'desc'

  // 更新排序参数
  sortParams.value = {
    sortBy,
    order
  }

  // 重新加载数据
  searchData()
}

// 获取监控状态文本
const getMonitorStatusText = (status: number) => {
  switch (status) {
    case 1:
      return '监控';
    case 2:
      return '暂停';
    case 3:
      return '禁止';
    default:
      return '未知';
  }
}

// 获取监控状态标签类型
const getMonitorStatusType = (status: number) => {
  switch (status) {
    case 1:
      return 'success';  // 监控 - 绿色
    case 2:
      return 'warning';  // 暂停 - 黄色
    case 3:
      return 'danger';   // 禁止 - 红色
    default:
      return 'info';    // 未知 - 灰色
  }
}

// 打开监控状态弹窗
const openMonitorDialog = (row: any) => {
  monitorForm.value = {
    id: row.id,
    sellerProductName: row.sellerProductName,
    monitorStatus: row.monitorStatus
  }
  monitorDialogVisible.value = true
}

// 更新监控状态
const updateMonitorStatus = async () => {
  try {
    // 更新状态
    const updateData = {
      id: monitorForm.value.id,
      monitorStatus: monitorForm.value.monitorStatus
    }

    const response = await update(updateData)

    if (response.code === 200) {
      ElMessage.success('更新监控状态成功')
      monitorDialogVisible.value = false
      // 更新本地数据
      const index = tableData.value.findIndex(item => item.id === monitorForm.value.id)
      if (index !== -1) {
        tableData.value[index].monitorStatus = monitorForm.value.monitorStatus
      }
    } else {
      ElMessage.error(`更新监控状态失败: ${response.msg}`)
    }
  } catch (error) {
    ElMessage.error('更新监控状态失败')
    console.error('更新监控状态失败:', error)
  }
}

onMounted(() => {
  searchData()
})
</script>