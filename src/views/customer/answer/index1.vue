<template>
  <div class="app-container">
    <!-- 搜索表单 -->
    <el-form
        ref="queryFormRef"
        :model="queryParams"
        :inline="true"
        size="small"
        v-show="showSearch"
        label-width="90px"
    >
      <el-row :gutter="20">
        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="显示商品ID" prop="productId">
            <el-input
                v-model="queryParams.productId"
                placeholder="请输入显示商品ID"
                clearable
                @keyup.enter="handleQuery"
            />
          </el-form-item>
        </el-col>

        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="注册商品ID" prop="sellerProductId">
            <el-input
                v-model="queryParams.sellerProductId"
                placeholder="请输入注册商品ID"
                clearable
                @keyup.enter="handleQuery"
            />
          </el-form-item>
        </el-col>

        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="属性ID" prop="vendorItemId">
            <el-input
                v-model="queryParams.vendorItemId"
                placeholder="请输入属性ID"
                clearable
                @keyup.enter="handleQuery"
            />
          </el-form-item>
        </el-col>

        <el-col :span="6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item label="查询时间" prop="inquiryAt">
            <el-date-picker
                clearable
                v-model="queryParams.inquiryAt"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择查询时间"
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
            size="small"
            @click="handleAdd"
            v-hasPermi="['customerSys:QA:add']"
        >新增
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            type="success"
            plain
            icon="Edit"
            size="small"
            :disabled="single"
            @click="handleUpdate"
            v-hasPermi="['customerSys:QA:edit']"
        >修改
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            type="danger"
            plain
            icon="Delete"
            size="small"
            :disabled="multiple"
            @click="handleDelete"
            v-hasPermi="['customerSys:QA:remove']"
        >删除
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            type="warning"
            plain
            icon="Download"
            size="small"
            @click="handleExport"
            v-hasPermi="['customerSys:QA:export']"
        >导出
        </el-button>
      </el-col>
      <right-toolbar :showSearch="showSearch" @update:showSearch="showSearch = $event" @queryTable="getList"/>
    </el-row>

    <!-- 主表格 -->
    <el-table
        v-loading="loading"
        :data="qaList"
        @selection-change="handleSelectionChange"
        border
    >
      <el-table-column type="selection" width="55" align="center"/>
      <el-table-column label="问题ID" align="center" prop="inquiryId" min-width="120"/>
      <el-table-column label="显示商品ID" align="center" prop="productId" min-width="120"/>
      <el-table-column label="注册商品ID" align="center" prop="sellerProductId" min-width="120"/>
      <el-table-column label="属性ID" align="center" prop="vendorItemId" min-width="120"/>
      <el-table-column label="问题内容" align="center" prop="content" min-width="200" show-overflow-tooltip/>
      <el-table-column label="查询时间" align="center" prop="inquiryAt" width="120">
        <template #default="{ row }">
          <span>{{ formatDate(row.inquiryAt, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单号" align="center" prop="orderIds" min-width="150"/>
      <el-table-column label="店铺名" align="center" prop="shopName" min-width="120"/>
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button
              size="small"
              type="primary"
              link
              icon="Edit"
              @click="handleUpdate(row)"
              v-hasPermi="['customerSys:QA:edit']"
          >修改
          </el-button>
          <el-button
              size="small"
              type="danger"
              link
              icon="Delete"
              @click="handleDelete(row)"
              v-hasPermi="['customerSys:QA:remove']"
          >删除
          </el-button>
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
        width="800px"
        :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="问题ID" prop="inquiryId">
              <el-input v-model="form.inquiryId" placeholder="请输入问题ID"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="显示商品ID" prop="productId">
              <el-input v-model="form.productId" placeholder="请输入显示商品ID"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="注册商品ID" prop="sellerProductId">
              <el-input v-model="form.sellerProductId" placeholder="请输入注册商品ID"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="属性ID" prop="vendorItemId">
              <el-input v-model="form.vendorItemId" placeholder="请输入属性ID"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="查询时间" prop="inquiryAt">
              <el-date-picker
                  clearable
                  v-model="form.inquiryAt"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="请选择查询时间"
                  style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="订单号" prop="orderIds">
              <el-input v-model="form.orderIds" type="textarea" placeholder="请输入订单号"/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="问题内容" prop="content">
              <el-input
                  v-model="form.content"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入问题内容"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center">商品咨询回复信息</el-divider>

        <!-- 回复表格 -->
        <div class="mb-3">
          <el-button type="primary" icon="Plus" size="small" @click="handleAddReply">添加回复</el-button>
          <el-button type="danger" icon="Delete" size="small" @click="handleDeleteReply"
                     :disabled="checkedReplyIds.length === 0">删除回复
          </el-button>
        </div>

        <el-table
            :data="replyList"
            :row-class-name="rowReplyIndex"
            @selection-change="handleReplySelectionChange"
            ref="replyTableRef"
            max-height="300"
        >
          <el-table-column type="selection" width="50" align="center"/>
          <el-table-column label="序号" align="center" width="60">
            <template #default="{ $index }">
              {{ $index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="回复内容" prop="content">
            <template #default="{ row }">
              <el-input
                  v-model="row.content"
                  placeholder="请输入回复内容"
                  type="textarea"
                  :rows="2"
              />
            </template>
          </el-table-column>
        </el-table>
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
import {addQA, delQA, getQA, listQA, updateQA} from '@api/customer/answer.ts'
import type {QAItem, QueryParams, ReplyItem} from '@/types/customer/answer.ts'

// 类型定义
interface TableInstance extends InstanceType<typeof ElTable> {
}

interface FormInstance extends InstanceType<typeof ElForm> {
}

// 全局属性
const {proxy} = getCurrentInstance() as any

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const showSearch = ref(true)
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const open = ref(false)
const title = ref('')
const ids = ref<number[]>([])
const checkedReplyIds = ref<number[]>([])
const qaList = ref<QAItem[]>([])
const replyList = ref<ReplyItem[]>([])
const queryFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()
const replyTableRef = ref<TableInstance>()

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
  inquiryAt: undefined,
  orderIds: undefined,
  buyerEmail: undefined,
  shopName: undefined,
  dataSource: undefined,
  entryTime: undefined
})

// 表单数据
const form = reactive<QAItem>({
  maijinCustomerServiceId: undefined,
  customerServiceUniqueKey: undefined,
  inquiryId: undefined,
  productId: undefined,
  sellerProductId: undefined,
  sellerItemId: undefined,
  vendorItemId: undefined,
  content: undefined,
  inquiryAt: undefined,
  orderIds: undefined,
  buyerEmail: undefined,
  shopName: undefined,
  dataSource: undefined,
  entryTime: undefined,
  updateTime: undefined,
  proCustomerService2CommentDtoList: []
})

// 表单校验规则
const rules = {
  inquiryId: [{required: true, message: '问题ID不能为空', trigger: 'blur'}],
  productId: [{required: true, message: '显示商品ID不能为空', trigger: 'blur'}],
  vendorItemId: [{required: true, message: '属性ID不能为空', trigger: 'blur'}],
  content: [{required: true, message: '问题内容不能为空', trigger: 'blur'}]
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

// 获取列表数据
const getList = async () => {
  loading.value = true
  try {
    const response = await listQA(queryParams)
    qaList.value = response.rows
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
    inquiryAt: undefined,
    orderIds: undefined,
    buyerEmail: undefined,
    shopName: undefined,
    dataSource: undefined,
    entryTime: undefined,
    updateTime: undefined,
    proCustomerService2CommentDtoList: []
  })
  replyList.value = []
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
const handleSelectionChange = (selection: QAItem[]) => {
  ids.value = selection.map(item => item.maijinCustomerServiceId!)
  single.value = selection.length !== 1
  multiple.value = selection.length === 0
}

// 新增
const handleAdd = () => {
  reset()
  open.value = true
  title.value = '添加商品咨询'
}

// 修改
const handleUpdate = async (row?: QAItem) => {
  reset()
  const id = row?.maijinCustomerServiceId || ids.value[0]
  if (!id) return

  try {
    const response = await getQA(id)
    Object.assign(form, response.data)
    // 处理回复列表
    replyList.value = response.data.proCustomerService2CommentDtoList || []
    open.value = true
    title.value = '修改商品咨询'
  } catch (error) {
    ElMessage.error('获取数据失败')
  }
}

// 提交表单
const submitForm = () => {
  if (!form.inquiryId || !form.productId || !form.vendorItemId || !form.content) {
    ElMessage.warning('请填写必填字段')
    return
  }

  formRef.value?.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        // 设置回复列表
        form.proCustomerService2CommentDtoList = replyList.value

        if (form.maijinCustomerServiceId) {
          await updateQA(form)
          ElMessage.success('修改成功')
        } else {
          await addQA(form)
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
const handleDelete = (row?: QAItem) => {
  const idsToDelete = row?.maijinCustomerServiceId ? [row.maijinCustomerServiceId] : ids.value

  if (idsToDelete.length === 0) {
    ElMessage.warning('请先选择要删除的数据')
    return
  }

  ElMessageBox.confirm(
      `是否确认删除商品咨询编号为"${idsToDelete.join(', ')}"的数据项？`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
  ).then(async () => {
    try {
      await delQA(idsToDelete)
      ElMessage.success('删除成功')
      getList()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 回复表格序号
const rowReplyIndex = ({row, $index}: { row: ReplyItem; $index: number }) => {
  row.index = $index
  return ''
}

// 回复表格选择处理
const handleReplySelectionChange = (selection: ReplyItem[]) => {
  checkedReplyIds.value = selection.map(item => item.index!)
}

// 添加回复
const handleAddReply = () => {
  const newReply: ReplyItem = {
    index: replyList.value.length,
    customerServiceUniqueKey: '',
    inquiryCommentId: '',
    inquiryId: form.inquiryId || '',
    inquiryCommentAt: '',
    content: '',
    dataSource: '',
    entryTime: ''
  }
  replyList.value.push(newReply)
}

// 删除回复
const handleDeleteReply = () => {
  if (checkedReplyIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的回复数据')
    return
  }

  replyList.value = replyList.value.filter(
      (_, index) => !checkedReplyIds.value.includes(index)
  )
  checkedReplyIds.value = []
}

// 导出
const handleExport = () => {
  proxy?.download('customerSys/QA/export', {
    ...queryParams
  }, `QA_${new Date().getTime()}.xlsx`)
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

.mb-3 {
  margin-bottom: 12px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}
</style>
