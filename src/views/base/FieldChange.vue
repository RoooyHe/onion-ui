<template>
  <div class="field-change-history">

    <!-- 数据表格区域 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <span>字段变更历史</span>
        </div>
      </template>

      <el-form :model="searchForm" :inline="true" @submit.prevent="handleSearch">
        <el-form-item label="变更类型">
          <el-select v-model="searchForm.changeType" clearable placeholder="请选择变更类型" style="width: 120px">
            <el-option label="搜索标签" value="search_tags"></el-option>
            <el-option label="详情页内容" value="product_content"></el-option>
            <el-option label="显示产品名称" value="display_product_name"></el-option>
            <el-option label="主图" value="representation_image"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="店铺">
          <el-select v-model="searchForm.vendorId" clearable placeholder="请选择店铺" style="width: 120px">
            <el-option label="A" value="A01165005"></el-option>
            <el-option label="haofangC" value="C00484556"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="注册商品ID">
          <el-input v-model="searchForm.sellerProductId" placeholder="请输入注册商品ID" clearable
                    style="width: 150px"></el-input>
        </el-form-item>

        <el-form-item label="注册商品名">
          <el-input v-model="searchForm.productName" placeholder="请输入商品名称" clearable
                    style="width: 150px"></el-input>
        </el-form-item>

        <el-form-item label="选项名称">
          <el-input v-model="searchForm.itemName" placeholder="请输入选项名称" clearable
                    style="width: 150px"></el-input>
        </el-form-item>

        <el-form-item label="变更时间">
          <el-date-picker
              v-model="searchForm.changeTimeRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 350px">
          </el-date-picker>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>


      <!-- 数据统计 -->
      <div class="data-stats">
        <el-alert
            :title="`共找到 ${pagination.total} 条数据，当前显示第 ${pagination.currentPage} 页，共 ${Math.ceil(pagination.total / pagination.pageSize)} 页`"
            type="info"
            show-icon
            :closable="false"
            class="stats-alert"
        />
      </div>

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          height="450"
          style="width: 100%; margin-top: 16px;"
          v-loading="loading"
          row-key="id"
          :default-sort="{prop: 'id', order: 'descending'}"
          border
          stripe
          :highlight-current-row="true"
      >
        <el-table-column
            prop="changeTime"
            label="变更时间"
            width="180"
            sortable="custom"
        >
          <template #default="scope">
            {{ formatDateTime(scope.row.changeTime) }}
          </template>
        </el-table-column>

        <el-table-column
            prop="changeType"
            label="变更类型"
            width="130"
        >
          <template #default="scope">
            {{ scope.row.changeType }}
          </template>
        </el-table-column>

        <el-table-column
            prop="fieldName"
            label="字段名称"
            width="120">
          <template #default="scope">
            {{ scope.row.fieldName }}
          </template>
        </el-table-column>

        <el-table-column prop="productName" label="商品名称" min-width="120">
          <template #default="scope">
            <el-popover
                placement="top-start"
                title="商品信息"
                :width="300"
                trigger="hover">
              <template #reference>
                <div class="product-name-cell">
                  {{ scope.row.productName + '-' + scope.row.itemName || '-' }}
                </div>
              </template>
              <div class="product-info-popover">
                <p><strong>注册产品ID:</strong> {{ scope.row.sellerProductId }}</p>
                <p><strong>注册选项ID:</strong> {{ scope.row.sellerProductItemId || '-' }}</p>
                <p><strong>CID:</strong> {{ scope.row.vendorId }}</p>
                <p><strong>VID:</strong> {{ scope.row.vendorItemId }}</p>
              </div>
            </el-popover>
          </template>
        </el-table-column>

        <el-table-column
            prop="storeName"
            label="店铺名称"
            width="120">
          <template #default="scope">
            <span v-if="scope.row.storeName">
              {{ scope.row.storeName }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>

        <el-table-column label="变更详情" min-width="300">
          <template #default="scope">
            <div class="change-detail">
              <div class="old-value">
                <strong>变更前:</strong>
                <el-tag size="small" type="info">{{ scope.row.oldValue }}</el-tag>
              </div>
              <div class="arrow">→</div>
              <div class="new-value">
                <strong>变更后:</strong>
                <el-tag size="small" type="success">{{ scope.row.newValue }}</el-tag>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="记录时间" width="180" sortable="custom">
          <template #default="scope">
            {{ formatDateTime(scope.row.createdAt) }}
          </template>
        </el-table-column>

        <!-- 新增的操作列 -->
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button
                type="primary"
                link
                @click="showDetailDialog(scope.row)"
                :icon="View"
            >
              详情对比
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空数据状态 -->
      <div class="empty-container" v-if="tableData.length === 0 && !loading">
        <el-empty description="暂无变更记录">
          <el-button type="primary" @click="loadData">刷新数据</el-button>
        </el-empty>
      </div>

      <!-- 分页组件 -->
      <div class="pagination-container" v-if="pagination.total > 0">
        <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            background>
        </el-pagination>
      </div>
    </el-card>

    <!-- 详情对比弹窗 -->
    <el-dialog
        v-model="detailDialog.visible"
        :title="'字段变更详情对比'"
        width="900px"
        :before-close="handleDetailDialogClose"
        class="detail-dialog"
    >
      <div class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="变更时间" :span="1">
            {{ formatDateTime(detailDialog.data.changeTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="记录时间" :span="1">
            {{ formatDateTime(detailDialog.data.createdAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="变更类型" :span="1">
            {{ getChangeTypeLabel(detailDialog.data.changeType) }}
          </el-descriptions-item>
          <el-descriptions-item label="字段名称" :span="1">
            {{ detailDialog.data.fieldName }}
          </el-descriptions-item>
          <el-descriptions-item label="商品名称" :span="2">
            {{ detailDialog.data.productName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="店铺名称" :span="2">
            {{ detailDialog.data.storeName || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 富文本差异对比展示 -->
        <div class="diff-container">
          <h4>变更详情对比</h4>
          <el-divider />

          <div class="diff-content-wrapper">
            <el-row :gutter="20" style="height: 100%;">
              <el-col :span="12" style="height: 100%;">
                <div class="diff-section">
                  <div class="diff-header">
                    <h5>变更前</h5>
                  </div>
                  <div class="diff-content-container">
                    <div
                        class="rich-content"
                        v-html="renderRichContent(detailDialog.data.oldValue, detailDialog.data.changeType)"
                    ></div>
                  </div>
                </div>
              </el-col>
              <el-col :span="12" style="height: 100%;">
                <div class="diff-section">
                  <div class="diff-header">
                    <h5>变更后</h5>
                  </div>
                  <div class="diff-content-container">
                    <div
                        class="rich-content"
                        v-html="renderRichContent(detailDialog.data.newValue, detailDialog.data.changeType)"
                    ></div>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleDetailDialogClose">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {getPage} from "@api/base/fieldChange"
import {Refresh, Search, View} from '@element-plus/icons-vue'
import type {FieldChange} from "@/types/base/fieldChange.ts";
import {formatDateTime} from "@/utils"

// 数据状态
const loading = ref(false)
const tableData = ref<FieldChange[]>([])

// 搜索表单
const searchForm = reactive({
  changeType: '',
  vendorId: '',
  sellerProductId: '',
  productName: '',
  itemName: '',
  changeTimeRange: [] as [string, string] | []
})

// 分页配置
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 排序配置
const sortParams = reactive({
  field: 'changeTime',
  order: 'desc'
})

// 详情弹窗配置
const detailDialog = reactive({
  visible: false,
  data: {} as FieldChange
})

// 变更类型映射
const changeTypeMap: Record<string, string> = {
  'search_tags': '搜索标签',
  'product_content': '详情页内容',
  'display_product_name': '显示产品名称',
  'representation_image': '主图'
}

// CDN基础URL
const CDN_BASE_URL = 'https://image1.coupangcdn.com/image/'

// 组件挂载时加载数据
onMounted(() => {
  loadData()
})

// 加载表格数据
const loadData = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize,
      sortBy: sortParams.field,
      order: sortParams.order === 'ascending' ? 'ASC' : 'DESC'
    }

    // 添加搜索参数
    const searchParams = buildSearchParams()
    Object.assign(params, searchParams)

    console.log('搜索参数:', params)
    const response = await getPage(params)
    console.log('API响应:', response)

    if (response && response.code === 200) {
      tableData.value = response.data?.content || []
      pagination.total = response.data?.totalElements || 0
    } else {
      throw new Error(response?.message || '获取数据失败')
    }
  } catch (error: any) {
    ElMessage.error('加载数据失败: ' + (error.message || '未知错误'))
    console.error('加载数据失败:', error)
    tableData.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

// 构建搜索参数
const buildSearchParams = () => {
  const params: Record<string, any> = {}
  if (searchForm.changeType) params.changeType = searchForm.changeType
  if (searchForm.vendorId) params.vendorId = searchForm.vendorId
  if (searchForm.sellerProductId) params.sellerProductId = searchForm.sellerProductId
  if (searchForm.changeTimeRange && searchForm.changeTimeRange.length === 2) {
    params.startTime = searchForm.changeTimeRange[0]
    params.endTime = searchForm.changeTimeRange[1]
  }
  return params
}

// 搜索处理
const handleSearch = () => {
  pagination.currentPage = 1
  loadData()
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    changeType: '',
    fieldName: '',
    vendorId: '',
    sellerProductId: '',
    changeTimeRange: [] as [string, string] | []
  })
  pagination.currentPage = 1
  loadData()
}

// 分页处理
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  pagination.currentPage = 1
  loadData()
}

const handleCurrentChange = (val: number) => {
  pagination.currentPage = val
  loadData()
}

// 显示详情弹窗
const showDetailDialog = (row: FieldChange) => {
  detailDialog.data = row
  detailDialog.visible = true
}

// 关闭详情弹窗
const handleDetailDialogClose = () => {
  detailDialog.visible = false
  detailDialog.data = {} as FieldChange
}

// 获取变更类型标签
const getChangeTypeLabel = (value: string) => {
  return changeTypeMap[value] || value
}

// 渲染富文本内容 - 改进版
const renderRichContent = (content: string, changeType: string) => {
  if (!content) return '<div class="empty-content">-</div>'

  // 特殊处理主图变更类型
  if (changeType === 'representation_image') {
    const imageUrl = CDN_BASE_URL + content
    return `
      <div class="image-content">
        <img src="${imageUrl}" alt="商品主图" style="max-width: 100%; height: auto; border-radius: 4px;" />
        <p style="margin-top: 8px; font-size: 12px; color: #666;">图片路径: ${content}</p>
      </div>
    `
  }

  // 如果是纯文本，进行基本的HTML转义和格式化
  if (!/<[a-z][\s\S]*>/i.test(content)) {
    // 转义HTML特殊字符
    let escapedContent = content
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')

    // 处理换行符
    escapedContent = escapedContent.replace(/\n/g, '<br>')

    // 处理多个空格
    escapedContent = escapedContent.replace(/ {2,}/g, (match) => '&nbsp;'.repeat(match.length))

    return `<div class="text-content">${escapedContent}</div>`
  }

  // 如果已经是HTML内容，直接返回
  return content
}
</script>
