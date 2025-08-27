<template>
  <div class="app-container">
    <!-- 搜索表单 -->
    <el-form
        ref="queryFormRef"
        :model="queryParams"
        :inline="true"
        size="small"
        v-show="showSearch"
        label-width="68px"
    >
      <el-row :gutter="20">
        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="问题ID" prop="inquiryId">
            <el-input
                v-model="queryParams.inquiryId"
                placeholder="请输入问题ID"
                clearable
                @keyup.enter="handleQuery"
            />
          </el-form-item>
        </el-col>

        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="商品ID" prop="productId">
            <el-input
                v-model="queryParams.productId"
                placeholder="请输入商品ID"
                clearable
                @keyup.enter="handleQuery"
            />
          </el-form-item>
        </el-col>

        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="选项ID" prop="vendorItemId">
            <el-input
                v-model="queryParams.vendorItemId"
                placeholder="请输入属性ID"
                clearable
                @keyup.enter="handleQuery"
            />
          </el-form-item>
        </el-col>

        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="询问时间" prop="inquiryAt">
            <el-date-picker
                clearable
                v-model="queryParams.inquiryAt"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择询问时间"
                style="width: 100%"
            />
          </el-form-item>
        </el-col>

        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="店铺名" prop="shopName">
            <el-input
                v-model="queryParams.shopName"
                placeholder="请输入店铺名"
                clearable
                @keyup.enter="handleQuery"
            />
          </el-form-item>
        </el-col>

        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="录入时间" prop="entryTime">
            <el-date-picker
                clearable
                v-model="queryParams.entryTime"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择录入时间"
                style="width: 100%"
            />
          </el-form-item>
        </el-col>

        <el-col :span="12" :xs="24" :sm="24" :md="16" :lg="12">
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <!-- 工具栏 -->
    <el-row :gutter="10" class="mb-4">
      <el-col :span="1.5">
        <el-button
            type="primary"
            plain
            icon="Plus"
            @click="handleAdd"
            v-hasPermi="['customerSys:CustomerService:add']"
        >新增
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            type="success"
            plain
            icon="Edit"
            :disabled="single"
            @click="handleUpdate"
            v-hasPermi="['customerSys:CustomerService:edit']"
        >修改
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            type="danger"
            plain
            icon="Delete"
            :disabled="multiple"
            @click="handleDelete"
            v-hasPermi="['customerSys:CustomerService:remove']"
        >删除
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            type="warning"
            plain
            icon="Download"
            @click="handleExport"
            v-hasPermi="['customerSys:CustomerService:export']"
        >导出
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            type="info"
            plain
            icon="ArrowDown"
            @click="expandAllRows"
        >展开全部
        </el-button>
        <el-button
            type="info"
            plain
            icon="ArrowUp"
            style="margin-left: 8px"
            @click="collapseAllRows"
        >收起全部
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            type="info"
            plain
            icon="Refresh"
            @click="handleRefresh"
        >刷新
        </el-button>
      </el-col>
      <right-toolbar :showSearch="showSearch" @update:showSearch="showSearch = $event" @queryTable="getList"/>
    </el-row>

    <!-- 主表格 -->
    <el-table
        v-loading="loading"
        :data="customerServiceList"
        @selection-change="handleSelectionChange"
        :row-class-name="rowClassName"
        @expand-change="handleExpandChange"
        :expand-row-keys="expandedRows.map(row => row.inquiryId)"
        row-key="inquiryId"
        border
    >
      <el-table-column type="selection" width="55" align="center"/>

      <el-table-column label="问题ID" align="center" prop="inquiryId" min-width="120"/>

      <el-table-column label="商品名" align="center" min-width="200">
        <template #default="{ row }">
          <a
              :href="`https://www.coupang.com/vp/products/${row.productId}?vendorItemId=${row.vendorItemId}`"
              target="_blank"
              :style="(row.generalProductName || row.itemName)
              ? 'color: #409EFF; text-decoration: none;'
              : 'color: #F56C6C; text-decoration: none;'"
          >
            {{
              (row.generalProductName || '') + (row.itemName || '') || '无法获取'
            }}
          </a>
        </template>
      </el-table-column>

      <el-table-column label="订单号" align="center" prop="orderIds" min-width="150">
        <template #default="{ row }">
          <div v-html="formatOrderIds(row.orderIds)"></div>
        </template>
      </el-table-column>

      <el-table-column label="询问时间" align="center" prop="inquiryAt" width="120">
        <template #default="{ row }">
          <div>
            <span>{{ formatDate(row.inquiryAt, '{y}-{m}-{d}') }}</span>
            <span style="display: block; font-size: 12px; color: #909399">
              {{ formatDate(row.inquiryAt, '{h}:{i}:{s}') }}
            </span>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="图片" align="center" prop="imageUrls" width="180">
        <template #default="{ row }">
          <div v-if="row.imageUrls && row.imageUrls.length > 0">
            <el-image
                v-for="(img, index) in row.imageUrls.slice(0, 3)"
                :key="index"
                :src="img"
                :preview-src-list="row.imageUrls"
                :initial-index="index"
                fit="cover"
                style="width: 60px; height: 60px; margin: 0 4px; border-radius: 6px; cursor: pointer"
                lazy
            >
              <template #error>
                <div class="image-slot">
                  <el-icon>
                    <Picture/>
                  </el-icon>
                </div>
              </template>
            </el-image>
          </div>
          <span v-else>无图片</span>
        </template>
      </el-table-column>

      <el-table-column label="店铺名" align="center" prop="shopName" width="120"/>
      <el-table-column label="平台" align="center" prop="platform" width="100"/>

      <el-table-column label="操作" align="center" width="100" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button
              size="small"
              type="primary"
              link
              icon="Edit"
              @click="handleUpdate(row)"
              v-hasPermi="['customerSys:CustomerService:edit']"
          >回复
          </el-button>
        </template>
      </el-table-column>

      <!-- 展开行 -->
      <el-table-column type="expand">
        <template #default="{ row }">
          <el-form label-position="top" class="expand-form">
            <el-row :gutter="20">
              <el-col :span="14">
                <el-form-item label="问题内容">
                  <el-input
                      type="textarea"
                      v-model="row.content"
                      readonly
                      :autosize="{ minRows: 3 }"
                  />
                </el-form-item>
                <el-form-item label="AI推荐回复">
                  <el-input
                      type="textarea"
                      v-model="row.aiReply"
                      readonly
                      :autosize="{ minRows: 3 }"
                  />
                </el-form-item>
                <el-form-item label="回复历史">
                  <el-input
                      type="textarea"
                      v-model="row.replyHistory"
                      readonly
                      :autosize="{ minRows: 3 }"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="10">
                <el-form-item label="*回复">
                  <el-input
                      type="textarea"
                      v-model="row.reply"
                      placeholder="请输入回复"
                      :autosize="{ minRows: 4 }"
                  />
                </el-form-item>
                <el-button
                    type="primary"
                    size="small"
                    @click="confirmSubmitReply(row)"
                    :loading="submittingReply"
                >
                  提交回复
                </el-button>
              </el-col>
            </el-row>
          </el-form>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
    />

    <!-- 对话框 -->
    <el-dialog
        :title="title"
        v-model="open"
        width="1000px"
        :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="14">
            <el-form-item label="问题内容">
              <el-input
                  type="textarea"
                  v-model="form.content"
                  readonly
                  :autosize="{ minRows: 10 }"
                  class="readonly-textarea"
                  placeholder="无内容"
              />
            </el-form-item>

            <el-form-item label="AI推荐回复">
              <el-input
                  type="textarea"
                  v-model="form.aiReply"
                  readonly
                  class="readonly-textarea"
                  placeholder="无内容"
                  :autosize="{ minRows: 4 }"
              />
            </el-form-item>

            <el-form-item label="回复历史">
              <el-input
                  type="textarea"
                  v-model="form.replyHistory"
                  readonly
                  :autosize="{ minRows: 4 }"
                  class="readonly-textarea"
                  placeholder="无内容"
              />
            </el-form-item>
          </el-col>

          <el-col :span="10">
            <el-form-item label="问题ID" prop="inquiryId">
              <el-input v-model="form.inquiryId" placeholder="请输入问题ID"/>
            </el-form-item>

            <el-form-item label="订单号" prop="orderIds">
              <el-input
                  v-model="form.orderIds"
                  type="textarea"
                  placeholder="请输入订单号"
                  :autosize="{ minRows: 2, maxRows: 4 }"
              />
            </el-form-item>

            <el-form-item label="属性ID" prop="vendorItemId">
              <el-input v-model="form.vendorItemId" placeholder="请输入属性ID"/>
            </el-form-item>

            <el-form-item label="*回复" prop="reply">
              <el-input
                  type="textarea"
                  v-model="form.reply"
                  placeholder="请输入回复"
                  :autosize="{ minRows: 6 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitting">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {getCurrentInstance, onMounted, reactive, ref} from 'vue'
import {ElForm, ElMessage, ElMessageBox, ElTable} from 'element-plus'
import {
  addCustomerService,
  delCustomerService,
  getCustomerService,
  listCustomerService,
  manualRefresh,
  updateCustomerService
} from '@api/customer/custom.ts'
import type {CustomerServiceItem, QueryParams} from '@/types/customer/customer.ts'
import {Picture} from "@element-plus/icons-vue";

// 类型定义
interface FormInstance extends InstanceType<typeof ElForm> {
}

// 全局属性
const {proxy} = getCurrentInstance() as any

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const submittingReply = ref(false)
const showSearch = ref(true)
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const open = ref(false)
const title = ref('')
const ids = ref<number[]>([])
const customerServiceList = ref<CustomerServiceItem[]>([])
const expandedRows = ref<CustomerServiceItem[]>([])
const queryFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()

// 查询参数
const queryParams = reactive<QueryParams>({
  pageNum: 1,
  pageSize: 10,
  customerServiceUniqueKey: undefined,
  inquiryId: undefined,
  productId: undefined,
  sellerProductId: undefined,
  sellerItemId: undefined,
  vendorItemId: undefined,
  content: undefined,
  reply: undefined,
  aiReply: undefined,
  replyHistory: undefined,
  inquiryAt: undefined,
  orderIds: undefined,
  buyerEmail: undefined,
  shopName: undefined,
  entryTime: undefined,
  imageUrl: undefined,
  itemName: undefined,
  platform: undefined,
  generalProductName: undefined
})

// 表单数据
const form = reactive<CustomerServiceItem>({
  maijinCustomerServiceId: undefined,
  customerServiceUniqueKey: undefined,
  inquiryId: undefined,
  productId: undefined,
  sellerProductId: undefined,
  sellerItemId: undefined,
  vendorItemId: undefined,
  content: undefined,
  reply: undefined,
  aiReply: undefined,
  replyHistory: undefined,
  inquiryAt: undefined,
  orderIds: undefined,
  buyerEmail: undefined,
  shopName: undefined,
  entryTime: undefined,
  updateTime: undefined
})

// 表单校验规则
const rules = {
  inquiryId: [{required: true, message: '问题ID不能为空', trigger: 'blur'}],
  reply: [{required: true, message: '回复内容不能为空', trigger: 'blur'}]
}

// 格式化订单号
const formatOrderIds = (orderIds?: string): string => {
  if (!orderIds) return ''
  return orderIds
      .toString()
      .split(',')
      .map(id => id.trim())
      .join('<br />')
}

// 格式化日期
const formatDate = (date: string | Date | undefined, format: string): string => {
  if (!date) return ''
  const formatMethods = {
    '{y}': 'getFullYear',
    '{m}': 'getMonth',
    '{d}': 'getDate',
    '{h}': 'getHours',
    '{i}': 'getMinutes',
    '{s}': 'getSeconds'
  } as const

  const dateObj = new Date(date)
  return format.replace(/{y}|{m}|{d}|{h}|{i}|{s}/g, (match) => {
    const method = formatMethods[match as keyof typeof formatMethods]
    if (method === 'getMonth') {
      return String(dateObj[method]() + 1).padStart(2, '0')
    }
    return String(dateObj[method]()).padStart(2, '0')
  })
}

// 表格展开处理
const handleExpandChange = (row: CustomerServiceItem, rows: CustomerServiceItem[]) => {
  expandedRows.value = rows
}

// 行样式类名
const rowClassName = ({row}: { row: CustomerServiceItem }) => {
  return expandedRows.value.includes(row) ? 'expanded-row-highlight' : ''
}

// 展开全部行
const expandAllRows = () => {
  expandedRows.value = [...customerServiceList.value]
}

// 收起全部行
const collapseAllRows = () => {
  expandedRows.value = []
}

// 获取列表数据
const getList = async () => {
  loading.value = true
  try {
    const response = await listCustomerService(queryParams)
    customerServiceList.value = response.rows
    total.value = response.total
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 取消操作
const cancel = () => {
  open.value = false
  reset()
}

// 重置表单
const reset = () => {
  Object.assign(form, {
    maijinCustomerServiceId: undefined,
    customerServiceUniqueKey: undefined,
    inquiryId: undefined,
    productId: undefined,
    sellerProductId: undefined,
    sellerItemId: undefined,
    vendorItemId: undefined,
    content: undefined,
    reply: undefined,
    aiReply: undefined,
    replyHistory: undefined,
    inquiryAt: undefined,
    orderIds: undefined,
    buyerEmail: undefined,
    shopName: undefined,
    entryTime: undefined,
    updateTime: undefined
  })
  formRef.value?.resetFields()
}

// 搜索
const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

// 重置查询
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

// 多选处理
const handleSelectionChange = (selection: CustomerServiceItem[]) => {
  ids.value = selection.map(item => item.maijinCustomerServiceId!)
  single.value = selection.length !== 1
  multiple.value = selection.length === 0
}

// 新增
const handleAdd = () => {
  reset()
  open.value = true
  title.value = '添加客服服务'
}

// 修改
const handleUpdate = async (row?: CustomerServiceItem) => {
  reset()
  const id = row?.maijinCustomerServiceId || ids.value[0]
  if (!id) return

  try {
    const response = await getCustomerService(id)
    Object.assign(form, response.data)
    open.value = true
    title.value = '修改客服服务'
  } catch (error) {
    ElMessage.error('获取数据失败')
  }
}

// 刷新数据
const handleRefresh = () => {
  ElMessageBox.confirm('确认要手动刷新数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await manualRefresh()
      if (response && response.code === 200) {
        ElMessage.success('手动刷新完成')
        getList()
      } else {
        ElMessage.error(response.msg || '刷新失败')
      }
    } catch (error) {
      console.error('刷新失败:', error)
      ElMessage.error('刷新失败，请检查网络或服务状态')
    }
  }).catch(() => {
    ElMessage.info('已取消手动刷新')
  })
}

// 提交回复 - 确认
const confirmSubmitReply = (row: CustomerServiceItem) => {
  if (!row.reply || row.reply.trim() === '') {
    ElMessage.warning('请输入回复内容')
    return
  }

  ElMessageBox.confirm('确认提交这条回复吗？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    submitReply(row)
  }).catch(() => {
    ElMessage.info('已取消回复')
  })
}

// 提交回复
const submitReply = async (row: CustomerServiceItem) => {
  if (!row.reply || row.reply.trim() === '') {
    ElMessage.warning('请输入回复内容')
    return
  }

  submittingReply.value = true
  try {
    if (row.maijinCustomerServiceId) {
      await updateCustomerService(row)
      ElMessage.success('回复成功')
      // 关闭当前行的展开状态
      expandedRows.value = expandedRows.value.filter(r => r.inquiryId !== row.inquiryId)
    } else {
      await addCustomerService(row)
      ElMessage.success('新增成功')
    }
    getList()
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    submittingReply.value = false
  }
}

// 提交表单
const submitForm = () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        if (form.maijinCustomerServiceId) {
          await updateCustomerService(form)
          ElMessage.success('回复成功')
        } else {
          await addCustomerService(form)
          ElMessage.success('新增成功')
        }
        open.value = false
        getList()
      } catch (error) {
        ElMessage.error('操作失败')
      } finally {
        submitting.value = false
      }
    }
  })
}

// 删除
const handleDelete = (row?: CustomerServiceItem) => {
  const idsToDelete = row?.maijinCustomerServiceId ? [row.maijinCustomerServiceId] : ids.value

  if (idsToDelete.length === 0) {
    ElMessage.warning('请先选择要删除的数据')
    return
  }

  ElMessageBox.confirm(
      `是否确认删除客服服务编号为"${idsToDelete.join(', ')}"的数据项？`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
  ).then(async () => {
    try {
      await delCustomerService(idsToDelete)
      ElMessage.success('删除成功')
      getList()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 导出
const handleExport = () => {
  proxy?.download('customerSys/CustomerService/export', {
    ...queryParams
  }, `CustomerService_${new Date().getTime()}.xlsx`)
}

// 初始化
onMounted(() => {
  getList()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 1rem;
}

.readonly-textarea :deep(.el-textarea__inner) {
  cursor: not-allowed;
  background-color: #f5f7fa;
  color: #606266;
}

.expand-form {
  background-color: #f5f7fa;
  padding: 20px;
  border-radius: 4px;
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
  font-size: 12px;
}

:deep(.expanded-row-highlight) {
  background-color: #f5f7fa !important;
}
</style>
