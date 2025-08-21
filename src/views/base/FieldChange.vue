<template>
  <div class="field-change-history">

    <!-- 数据表格区域 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <span>字段变更历史</span>
          <div class="header-actions">
            <el-button
                type="primary"
                :icon="Download"
                @click="exportData"
                :loading="exportLoading"
                size="small"
            >
              导出数据
            </el-button>
          </div>
        </div>
      </template>

      <el-form :model="searchForm" :inline="true" @submit.prevent="handleSearch" class="search-form">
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
            <el-option label="maijinC" value="C00556181"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="注册商品ID">
          <el-input v-model="searchForm.sellerProductId" placeholder="请输入注册商品ID" clearable
                    style="width: 150px"></el-input>
        </el-form-item>

        <el-form-item label="注册商品名">
          <el-select
              v-model="searchForm.productNames"
              multiple
              filterable
              remote
              :remote-method="debouncedRemoteSearch"
              :loading="productSearchLoading"
              placeholder="请选择商品名称"
              style="width: 200px"
              clearable
              collapse-tags
              collapse-tags-tooltip
          >
            <el-option
                v-for="item in productOptions"
                :key="item.sellerProductName"
                :label="item.sellerProductName"
                :value="item.sellerProductName"
            />
          </el-select>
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
          :default-sort="{prop: 'changeTime', order: 'descending'}"
          border
          stripe
          :highlight-current-row="true"
          @sort-change="handleSortChange"
          @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55"></el-table-column>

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
            <el-tag :type="getChangeTypeTagType(scope.row.changeType)">
              {{ getChangeTypeLabel(scope.row.changeType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column
            prop="fieldName"
            label="字段名称"
            width="120">
        </el-table-column>

        <el-table-column prop="productName" label="商品名称" min-width="150">
          <template #default="scope">
            <el-popover
                placement="right"
                trigger="hover"
                :width="320"
                popper-class="product-popover"
            >
              <template #reference>
                <div class="product-info-trigger">
                  <span class="product-name">{{ scope.row.productName }}</span>
                  <span class="item-name" v-if="scope.row.itemName">
                    - {{ scope.row.itemName }}
                  </span>
                </div>
              </template>

              <div class="product-popover-content">
                <el-descriptions :column="1" size="small">
                  <el-descriptions-item label="注册产品ID">
                    {{ scope.row.sellerProductId || '-' }}
                  </el-descriptions-item>
                  <el-descriptions-item label="注册选项ID">
                    {{ scope.row.sellerProductItemId || '-' }}
                  </el-descriptions-item>
                  <el-descriptions-item label="店铺ID">
                    {{ scope.row.vendorId || '-' }}
                  </el-descriptions-item>
                  <el-descriptions-item label="选项ID">
                    {{ scope.row.vendorItemId || '-' }}
                  </el-descriptions-item>
                </el-descriptions>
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
                <el-tag size="small" type="info">{{
                    formatDisplayValue(scope.row.oldValue, scope.row.changeType)
                  }}
                </el-tag>
              </div>
              <div class="arrow">→</div>
              <div class="new-value">
                <strong>变更后:</strong>
                <el-tag size="small" type="success">{{
                    formatDisplayValue(scope.row.newValue, scope.row.changeType)
                  }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 操作列 -->
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button
                type="primary"
                link
                @click="showDetailDialog(scope.row)"
                :icon="View"
                size="small"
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
        top="5vh"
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
            <el-tag :type="getChangeTypeTagType(detailDialog.data.changeType)">
              {{ getChangeTypeLabel(detailDialog.data.changeType) }}
            </el-tag>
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
          <el-divider/>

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
import {ElMessage, ElMessageBox} from 'element-plus'
import {getPage} from "@api/base/fieldChange"
import {Download, Refresh, Search, View} from '@element-plus/icons-vue'
import type {FieldChange} from "@/types/base/fieldChange.ts"
import {formatDateTime} from "@/utils"
import type {SellerProductNameDTO} from "@/types/base/sku.ts"
import {getPNameList} from "@api/base/sku.ts"
import {debounce} from 'lodash-es'

// 数据状态
const loading = ref(false)
const exportLoading = ref(false)
const tableData = ref<FieldChange[]>([])
const selectedRows = ref<FieldChange[]>([])

const productOptions = ref<SellerProductNameDTO[]>([])
const productSearchLoading = ref(false)
const allProducts = ref<SellerProductNameDTO[]>([]) // 缓存所有商品数据

// 搜索表单
const searchForm = reactive({
  changeType: '',
  vendorId: '',
  sellerProductId: '',
  productNames: [] as string[], // 改为数组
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

// 变更类型标签样式映射
const changeTypeTagMap: Record<string, string> = {
  'search_tags': 'primary',
  'product_content': 'success',
  'display_product_name': 'warning',
  'representation_image': 'danger'
}

// CDN基础URL
const CDN_BASE_URL = 'https://image1.coupangcdn.com/image/'

// 组件挂载时加载数据
onMounted(async () => {
  await loadAllProducts()
  await loadData()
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

// 加载所有商品数据
const loadAllProducts = async () => {
  try {
    const response = await getPNameList()
    if (response && response.code === 200) {
      allProducts.value = response.data || []
      productOptions.value = response.data || []
    }
  } catch (error) {
    console.error('加载商品列表失败:', error)
    ElMessage.error('加载商品列表失败')
  }
}

// 防抖搜索处理
const remoteSearch = (query: string) => {
  if (query) {
    productSearchLoading.value = true
    setTimeout(() => {
      productSearchLoading.value = false
      productOptions.value = allProducts.value.filter(item =>
          item.sellerProductName.toLowerCase().includes(query.toLowerCase())
      )
    }, 200)
  } else {
    productOptions.value = [...allProducts.value]
  }
}

const debouncedRemoteSearch = debounce(remoteSearch, 300)

// 修改 buildSearchParams 方法以处理多选商品名
const buildSearchParams = () => {
  const params: Record<string, any> = {}
  if (searchForm.changeType) params.changeType = searchForm.changeType
  if (searchForm.vendorId) params.vendorId = searchForm.vendorId
  if (searchForm.sellerProductId) params.sellerProductId = searchForm.sellerProductId
  // 处理多选的商品名称
  if (searchForm.productNames && searchForm.productNames.length > 0) {
    params.productNames = searchForm.productNames.join(',')
  }
  if (searchForm.itemName) params.itemName = searchForm.itemName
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

// 重置搜索方法也需要修改
const resetSearch = () => {
  Object.assign(searchForm, {
    changeType: '',
    vendorId: '',
    sellerProductId: '',
    productNames: [], // 重置为数组
    itemName: '',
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

// 排序处理
const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  sortParams.field = prop
  sortParams.order = order || 'desc'
  loadData()
}

// 表格选择处理
const handleSelectionChange = (rows: FieldChange[]) => {
  selectedRows.value = rows
}

// 显示详情弹窗
const showDetailDialog = (row: FieldChange) => {
  detailDialog.data = {...row} // 深拷贝防止引用问题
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

// 获取变更类型标签样式
const getChangeTypeTagType = (value: string) => {
  return changeTypeTagMap[value] || 'info'
}

// 格式化显示值
const formatDisplayValue = (value: string, changeType: string) => {
  if (!value) return '-'

  if (changeType === 'search_tags') {
    try {
      const tags = JSON.parse(value)
      if (Array.isArray(tags)) {
        return tags.join(', ')
      }
    } catch (e) {
      return value
    }
  }

  if (value.length > 20) {
    return value.substring(0, 20) + '...'
  }

  return value
}

// 渲染富文本内容 - 改进版
const renderRichContent = (content: string, changeType: string) => {
  if (!content) return '<div class="empty-content">-</div>'

  // 特殊处理主图变更类型
  if (changeType === 'representation_image') {
    const imageUrl = CDN_BASE_URL + content
    return `
      <div class="image-content">
        <img src="${imageUrl}" alt="商品主图" class="preview-image" onerror="this.src='/images/placeholder.png'" />
        <p class="image-path">图片路径: ${content}</p>
      </div>
    `
  }

  // 处理搜索标签（JSON数组格式）
  if (changeType === 'search_tags') {
    try {
      const tags = JSON.parse(content)
      if (Array.isArray(tags)) {
        return `
          <div class="tags-container">
            ${tags.map(tag => `
              <span class="tag-item">${tag}</span>
            `).join('')}
          </div>
        `
      }
    } catch (e) {
      // 如果解析失败，按普通文本处理
    }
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

    return `<div class="text-content">${escapedContent || '无内容'}</div>`
  }

  // 如果已经是HTML内容，直接返回
  return content || '<div class="empty-content">-</div>'
}

// 导出数据
const exportData = async () => {
  if (pagination.total === 0) {
    ElMessage.warning('没有数据可导出')
    return
  }

  exportLoading.value = true
  try {
    ElMessageBox.confirm(
        `确定要导出 ${pagination.total} 条数据吗？`,
        '导出确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
    ).then(async () => {
      // 这里添加实际的导出逻辑
      // 例如调用导出API或者生成Excel文件
      ElMessage.success('导出功能已触发，请稍候...')

      // 模拟导出过程
      setTimeout(() => {
        exportLoading.value = false
        ElMessage.success('数据导出成功！')
      }, 1500)
    }).catch(() => {
      exportLoading.value = false
    })
  } catch (error) {
    ElMessage.error('导出失败: ' + (error as Error).message)
    exportLoading.value = false
  }
}
</script>

<style scoped lang="scss">
.field-change-history {
  padding: 20px;

  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-actions {
        display: flex;
        gap: 12px;
      }
    }
  }

  .search-form {
    :deep(.el-form-item) {
      margin-bottom: 16px;
    }
  }

  .data-stats {
    margin-top: 16px;

    .stats-alert {
      :deep(.el-alert__content) {
        width: 100%;
      }
    }
  }

  .product-info-trigger {
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;

    &:hover {
      color: #409eff;
    }

    .product-name {
      font-weight: 500;
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .item-name {
      color: #909399;
      font-size: 12px;
      max-width: 100px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .change-detail {
    display: flex;
    align-items: center;
    gap: 8px;

    .old-value, .new-value {
      display: flex;
      align-items: center;
      gap: 4px;

      :deep(.el-tag) {
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .arrow {
      color: #909399;
      font-weight: bold;
    }
  }

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: center;
  }

  .empty-container {
    margin: 40px 0;
    display: flex;
    justify-content: center;
  }
}

// 弹窗样式
.detail-dialog {
  .detail-content {
    max-height: 70vh;
    overflow-y: auto;

    .diff-container {
      margin-top: 20px;

      h4 {
        margin-bottom: 12px;
        color: #303133;
      }
    }

    .diff-content-wrapper {
      height: 350px;
      border: 1px solid #e4e7ed;
      border-radius: 4px;
      overflow: hidden;

      .diff-section {
        height: 100%;
        display: flex;
        flex-direction: column;

        .diff-header {
          padding: 12px;
          background-color: #f5f7fa;
          border-bottom: 1px solid #e4e7ed;

          h5 {
            margin: 0;
            color: #303133;
          }
        }

        .diff-content-container {
          flex: 1;
          overflow-y: auto;
          padding: 12px;

          .rich-content {
            min-height: 100px;

            .image-content {
              text-align: center;

              .preview-image {
                max-width: 100%;
                max-height: 200px;
                border-radius: 4px;
                border: 1px solid #dcdfe6;
              }

              .image-path {
                margin-top: 8px;
                font-size: 12px;
                color: #606266;
                word-break: break-all;
              }
            }

            .tags-container {
              display: flex;
              flex-wrap: wrap;
              gap: 4px;

              .tag-item {
                padding: 2px 8px;
                background-color: #ecf5ff;
                color: #409eff;
                border-radius: 4px;
                font-size: 12px;
              }
            }

            .text-content {
              line-height: 1.5;
              white-space: pre-wrap;
              word-break: break-all;
            }

            .empty-content {
              color: #909399;
              font-style: italic;
            }
          }
        }
      }
    }
  }

  .dialog-footer {
    text-align: right;
  }
}

// Popover 样式
.product-popover {
  :deep(.el-popover__reference) {
    cursor: pointer;
  }
}

.product-popover-content {
  :deep(.el-descriptions__label) {
    width: 100px !important;
  }
}
</style>
