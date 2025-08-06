<template>
  <div class="category-product-module">
    <!-- 查询条件 -->
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">分类产品管理</span>
          </div>
          <div class="header-right">
            <el-button
                type="primary"
                icon="Plus"
                @click="handleAdd"
                v-permission="['categories:product:add']"
            >
              新增
            </el-button>
            <el-button
                type="success"
                icon="Upload"
                @click="handleImport"
                v-permission="['categories:product:add']"
            >
              导入
            </el-button>
            <el-button
                type="warning"
                icon="Download"
                @click="handleExport"
                v-permission="['categories:product:export']"
            >
              导出
            </el-button>
            <el-button
                type="danger"
                icon="Delete"
                @click="handleBatchDelete"
                v-permission="['categories:product:delete']"
                :disabled="selectedIds.length === 0"
            >
              删除
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 - 保持原有结构，优化样式 -->
      <div class="search-wrapper">
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="100px">
          <el-form-item label="分类ID">
            <el-input
                v-model="queryParams.categoryId"
                placeholder="请输入分类ID"
                clearable
            />
          </el-form-item>
          <el-form-item label="产品名称">
            <el-input
                v-model="queryParams.productName"
                placeholder="请输入产品名称"
                clearable
            />
          </el-form-item>
          <el-form-item label="品牌名称">
            <el-input
                v-model="queryParams.brandName"
                placeholder="请输入品牌名称"
                clearable
            />
          </el-form-item>
          <el-form-item label="最小销量">
            <el-input-number
                v-model="queryParams.minSales"
                :min="0"
                placeholder="最小销量"
                controls-position="right"
            />
          </el-form-item>
          <el-form-item label="最小访问量">
            <el-input-number
                v-model="queryParams.minPv"
                :min="0"
                placeholder="最小访问量"
                controls-position="right"
            />
          </el-form-item>
          <el-form-item label="最小转化率">
            <el-input-number
                v-model="queryParams.minConversionRate"
                :min="0"
                :step="0.01"
                placeholder="最小转化率"
                controls-position="right"
            />
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
                v-model="dateRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 350px;"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>


      <!-- 数据统计 -->
      <div class="data-statistics">
        <el-alert
            :title="`共找到 ${total} 条数据，已选择 ${selectedIds.length} 条`"
            type="info"
            show-icon
            :closable="false"
            class="data-alert"
        />
      </div>

      <el-table
          v-loading="loading"
          :data="productList"
          height="500px"
          style="width: 100%; margin-top: 20px;"
          @selection-change="handleSelectionChange"
          border
          stripe
          highlight-current-row
          :default-sort="{prop: 'id', order: 'descending'}"
      >
        <el-table-column type="selection" width="55"/>
        <el-table-column label="图片" width="100">
          <template #default="scope">
            <el-image
                :src="scope.row.imageUrl"
                :preview-src-list="[scope.row.imageUrl]"
                :preview-teleported="true"
                style="width: 50px; height: 50px; border-radius: 4px"
                fit="cover"
                lazy
            />
          </template>
        </el-table-column>
        <el-table-column label="产品名称" prop="productName" min-width="200" show-overflow-tooltip/>
        <el-table-column label="排名" prop="rankPosition" width="80" sortable/>
        <el-table-column label="产品id" prop="id" width="100" sortable/>
        <el-table-column label="分类ID" prop="categoryId" width="120"/>


        <el-table-column label="价格" prop="finalPrice" width="100" align="right" sortable/>
        <el-table-column label="折扣" prop="discountRate" width="80" align="right"/>


        <el-table-column label="评分" prop="starRating" width="80"/>
        <el-table-column label="评论数" prop="reviewCount" width="100" align="right"/>
        <el-table-column label="销量(28天)" prop="salesLast28d" width="120" align="right"/>
        <el-table-column label="访问量(28天)" prop="pvLast28Day" width="130" align="right"/>
        <el-table-column label="转化率" prop="conversionRate" width="100" align="right">
          <template #default="scope">
            <span v-if="scope.row.conversionRate">{{ (Number(scope.row.conversionRate) * 100).toFixed(2) }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="品牌" prop="brandName" width="120"/>
        <el-table-column label="厂商" prop="vendorName" width="120"/>
        <el-table-column label="抓取时间" prop="crawlTime" width="160"/>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button
                type="primary"
                link
                icon="View"
                @click="handleView(scope.row)"
                v-permission="['categories:product:info']"
                size="small"
            >
              查看
            </el-button>
            <el-button
                type="primary"
                link
                icon="Edit"
                @click="handleUpdate(scope.row)"
                v-permission="['categories:product:update']"
                size="small"
            >
              编辑
            </el-button>
            <el-button
                type="primary"
                link
                icon="Delete"
                @click="handleDelete(scope.row)"
                v-permission="['categories:product:delete']"
                size="small"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-show="total > 0"
            :total="total"
            v-model:current-page="queryParams.pageNum"
            v-model:page-size="queryParams.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            background
        />
      </div>
    </el-card>

    <!-- 编辑/新增对话框 -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="700px" @close="cancel" destroy-on-close>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分类ID" prop="categoryId">
              <el-input v-model="form.categoryId" placeholder="请输入分类ID"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排名" prop="rankPosition">
              <el-input-number v-model="form.rankPosition" :min="1" controls-position="right" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="产品名称" prop="productName">
              <el-input v-model="form.productName" placeholder="请输入产品名称"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品ID" prop="productId">
              <el-input v-model="form.productId" placeholder="请输入产品ID"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="价格" prop="finalPrice">
              <el-input-number v-model="form.finalPrice" :min="0" controls-position="right" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="折扣率" prop="discountRate">
              <el-input-number v-model="form.discountRate" :min="0" :max="1" :step="0.01" controls-position="right"
                               style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评分" prop="starRating">
              <el-input-number v-model="form.starRating" :min="0" :max="5" :step="0.1" controls-position="right"
                               style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评论数" prop="reviewCount">
              <el-input-number v-model="form.reviewCount" :min="0" controls-position="right" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销量(28天)" prop="salesLast28d">
              <el-input-number v-model="form.salesLast28d" :min="0" controls-position="right" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="访问量(28天)" prop="pvLast28Day">
              <el-input-number v-model="form.pvLast28Day" :min="0" controls-position="right" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="转化率" prop="conversionRate">
              <el-input-number v-model="form.conversionRate" :min="0" :max="1" :step="0.01" controls-position="right"
                               style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌名称" prop="brandName">
              <el-input v-model="form.brandName" placeholder="请输入品牌名称"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="厂商" prop="vendorName">
              <el-input v-model="form.vendorName" placeholder="请输入厂商"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配送方式" prop="deliveryMethod">
              <el-input v-model="form.deliveryMethod" placeholder="请输入配送方式"/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="产品链接" prop="productUrl">
              <el-input v-model="form.productUrl" placeholder="请输入产品链接"/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="图片链接" prop="imageUrl">
              <el-input v-model="form.imageUrl" placeholder="请输入图片链接"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm" :loading="submitLoading">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog title="产品详情" v-model="detailVisible" width="800px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="分类ID">{{ detailData.categoryId }}</el-descriptions-item>
        <el-descriptions-item label="排名">{{ detailData.rankPosition }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ detailData.productName }}</el-descriptions-item>
        <el-descriptions-item label="产品ID">{{ detailData.productId }}</el-descriptions-item>
        <el-descriptions-item label="价格">
          {{ detailData.finalPrice ? '¥' + Number(detailData.finalPrice).toFixed(2) : '' }}
        </el-descriptions-item>
        <el-descriptions-item label="折扣率">
          {{ detailData.discountRate ? (Number(detailData.discountRate) * 100).toFixed(0) + '%' : '' }}
        </el-descriptions-item>
        <el-descriptions-item label="评分">{{ detailData.starRating }}</el-descriptions-item>
        <el-descriptions-item label="评论数">{{ detailData.reviewCount }}</el-descriptions-item>
        <el-descriptions-item label="销量(28天)">{{ detailData.salesLast28d }}</el-descriptions-item>
        <el-descriptions-item label="访问量(28天)">{{ detailData.pvLast28Day }}</el-descriptions-item>
        <el-descriptions-item label="转化率">
          {{ detailData.conversionRate ? (Number(detailData.conversionRate) * 100).toFixed(2) + '%' : '' }}
        </el-descriptions-item>
        <el-descriptions-item label="品牌">{{ detailData.brandName }}</el-descriptions-item>
        <el-descriptions-item label="厂商">{{ detailData.vendorName }}</el-descriptions-item>
        <el-descriptions-item label="配送方式">{{ detailData.deliveryMethod }}</el-descriptions-item>
        <el-descriptions-item label="抓取时间">{{ detailData.crawlTime }}</el-descriptions-item>
        <el-descriptions-item label="产品链接" :span="2">
          <el-link :href="detailData.productUrl" target="_blank" v-if="detailData.productUrl">
            {{ detailData.productUrl }}
          </el-link>
        </el-descriptions-item>
        <el-descriptions-item label="图片" :span="2">
          <el-image
              v-if="detailData.imageUrl"
              :src="detailData.imageUrl"
              :preview-src-list="[detailData.imageUrl]"
              preview-teleported
              style="width: 200px; height: 200px"
              fit="cover"
              lazy
          />
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailVisible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {DataLine} from '@element-plus/icons-vue'
import type {CategoriesProduct} from "@/types/cargo/categoryProduct.ts"
import {
  createProduct,
  deleteBatchProducts,
  deleteProduct,
  exportProducts,
  getPageList,
  getProductById,
  type QueryParams,
  updateProduct
} from "@api/cargo/categoryProduct.ts"
import type {PageParams} from "@/types/global";

// 定义变量
const loading = ref(false)
const submitLoading = ref(false)
const productList = ref<CategoriesProduct[]>([])
const total = ref(0)
const selectedIds = ref<number[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('')
const dateRange = ref<[string, string] | []>([])

const queryParams = reactive<PageParams & {
  categoryId: string
  productName: string
  brandName: string
  minSales: number | undefined
  minPv: number | undefined
  minConversionRate: number | undefined
  startTime: string
  endTime: string
}>({
  categoryId: '',
  productName: '',
  brandName: '',
  minSales: undefined,
  minPv: undefined,
  minConversionRate: undefined,
  startTime: '',
  endTime: '',
  pageNum: 1,
  pageSize: 10,
  sortBy: 'id',
  order: 'desc'
})

const form = ref<CategoriesProduct>({
  categoryId: '',
  rankPosition: 1,
  productName: '',
  productId: '',
  finalPrice: '',
  discountRate: '',
  starRating: '',
  reviewCount: '',
  salesLast28d: 0,
  pvLast28Day: 0,
  conversionRate: 0,
  brandName: '',
  vendorName: '',
  deliveryMethod: '',
  productUrl: '',
  imageUrl: '',
  crawlTime: ''
})

const detailData = ref<CategoriesProduct>({} as CategoriesProduct)

const rules = {
  categoryId: [{required: true, message: '分类ID不能为空', trigger: 'blur'}],
  rankPosition: [{required: true, message: '排名不能为空', trigger: 'blur'}],
  productName: [{required: true, message: '产品名称不能为空', trigger: 'blur'}],
  productId: [{required: true, message: '产品ID不能为空', trigger: 'blur'}],
  finalPrice: [{required: true, message: '价格不能为空', trigger: 'blur'}]
}

// 表单引用
const queryFormRef = ref()
const formRef = ref()

// 生命周期
onMounted(() => {
  getList()
})

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    // 处理日期范围
    if (dateRange.value && dateRange.value.length === 2) {
      queryParams.startTime = dateRange.value[0]
      queryParams.endTime = dateRange.value[1]
    } else {
      queryParams.startTime = ''
      queryParams.endTime = ''
    }

    // 过滤空值参数
    const filteredParams: QueryParams = {}
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        filteredParams[key] = value
      }
    })

    const response = await getPageList(filteredParams)

    if (response && response.success) {
      productList.value = response.data.content
      total.value = response.data.totalElements || 0
    } else {
      productList.value = []
      total.value = 0
    }
  } catch (error: any) {
    ElMessage.error('获取数据失败: ' + (error.message || '未知错误'))
    console.error('获取数据失败:', error)
    productList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 搜索
const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

// 重置查询
const resetQuery = () => {
  queryParams.categoryId = ''
  queryParams.productName = ''
  queryParams.brandName = ''
  queryParams.minSales = undefined
  queryParams.minPv = undefined
  queryParams.minConversionRate = undefined
  dateRange.value = []
  queryParams.startTime = ''
  queryParams.endTime = ''
  queryParams.pageNum = 1
  getList()
}

// 多选操作
const handleSelectionChange = (selection: CategoriesProduct[]) => {
  selectedIds.value = selection.map(item => item.id as number)
}

// 分页相关
const handleSizeChange = (size: number) => {
  queryParams.pageSize = size
  queryParams.pageNum = 1
  getList()
}

const handleCurrentChange = (page: number) => {
  queryParams.pageNum = page
  getList()
}

// 新增
const handleAdd = () => {
  dialogTitle.value = '添加产品'
  form.value = {
    categoryId: '',
    rankPosition: 1,
    productName: '',
    productId: '',
    finalPrice: 0,
    discountRate: 0,
    starRating: 0,
    reviewCount: 0,
    salesLast28d: 0,
    pvLast28Day: 0,
    conversionRate: 0,
    brandName: '',
    vendorName: '',
    deliveryMethod: '',
    productUrl: '',
    imageUrl: '',
    crawlTime: ''
  }
  dialogVisible.value = true
}

// 编辑
const handleUpdate = async (row: CategoriesProduct) => {
  try {
    loading.value = true
    const response = await getProductById(row.id as number)
    dialogTitle.value = '修改产品'
    form.value = response
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取产品信息失败')
  } finally {
    loading.value = false
  }
}

// 查看详情
const handleView = async (row: CategoriesProduct) => {
  try {
    loading.value = true
    const response = await getProductById(row.id as number)
    detailData.value = response.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取详情失败')
  } finally {
    loading.value = false
  }
}

// 提交表单
const submitForm = () => {
  if (!formRef.value) return

  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        submitLoading.value = true
        if (form.value.id) {
          await updateProduct(form.value.id, form.value)
          ElMessage.success('修改成功')
        } else {
          await createProduct(form.value)
          ElMessage.success('新增成功')
        }
        dialogVisible.value = false
        getList()
      } catch (error: any) {
        ElMessage.error('操作失败: ' + (error.message || '未知错误'))
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 取消操作
const cancel = () => {
  dialogVisible.value = false
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// 删除
const handleDelete = (row: CategoriesProduct) => {
  ElMessageBox.confirm('确认删除该产品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteProduct(row.id as number)
      ElMessage.success('删除成功')
      getList()
    } catch (error: any) {
      ElMessage.error('删除失败: ' + (error.message || '未知错误'))
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// 批量删除
const handleBatchDelete = () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请至少选择一条数据')
    return
  }

  ElMessageBox.confirm(`确认删除选中的${selectedIds.value.length}条数据吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteBatchProducts(selectedIds.value)
      ElMessage.success('删除成功')
      getList()
    } catch (error: any) {
      ElMessage.error('删除失败: ' + (error.message || '未知错误'))
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// 导出
const handleExport = async () => {
  try {
    loading.value = true
    const ids = selectedIds.value.length > 0 ? selectedIds.value : undefined
    const response = await exportProducts(ids)

    // 处理下载
    const blob = new Blob([response])
    const link = document.createElement('a')
    const fileName = `分类产品数据_${new Date().toISOString().slice(0, 10)}.xlsx`
    link.href = URL.createObjectURL(blob)
    link.download = fileName
    link.click()
    URL.revokeObjectURL(link.href)
    ElMessage.success('导出成功')
  } catch (error: any) {
    ElMessage.error('导出失败: ' + (error.message || '未知错误'))
  } finally {
    loading.value = false
  }
}

// 导入功能（示例）
const handleImport = () => {
  ElMessage.info('导入功能待实现')
}
</script>
