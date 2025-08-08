<template>
  <div class="category-module">
    <el-card>
      <!-- 卡片头部 -->
      <template #header>
        <div class="card-header">
          <span>分类数据管理</span>
          <div class="action-buttons">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增分类</el-button>
            <el-button type="danger" :disabled="!selectedRows.length" @click="handleBatchDelete" :icon="Delete">
              批量删除
            </el-button>
            <el-button type="info" :disabled="!selectedRows.length" @click="getDataByMqHandler" :icon="DataAnalysis">
              获取指定数据
            </el-button>
            <el-button type="success" @click="getAllDataByMq" :icon="Download">
              获取全量数据
            </el-button>
            <el-button
                type="info"
                @click="goToReport"
                :icon="DataAnalysis"
                :disabled="selectedRows.length === 0"
            >
              查看报表
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 -->
      <div class="search-form">
        <el-form :model="searchForm" inline @submit.prevent="searchData">
          <el-form-item label="分类ID">
            <el-input v-model="searchForm.categoryId" placeholder="请输入分类ID" clearable @keyup.enter="searchData"/>
          </el-form-item>

          <el-form-item label="分类路径">
            <el-input v-model="searchForm.categoryPath" placeholder="请输入分类路径" clearable
                      @keyup.enter="searchData"/>
          </el-form-item>

          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="启用" :value="true"/>
              <el-option label="禁用" :value="false"/>
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="searchData" :icon="Search" :loading="loading">搜索</el-button>
            <el-button @click="resetSearch" :icon="Refresh">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据统计 -->
      <div class="data-statistics">
        <el-alert
            :title="`共找到 ${pagination.total} 条数据，已选择 ${selectedRows.length} 条`"
            type="info"
            show-icon
            :closable="false"
            class="data-alert"
        />
      </div>

      <!-- 数据表格 -->
      <el-table
          v-loading="loading"
          :data="tableData"
          height="500px"
          style="width: 100%; margin-top: 20px;"
          @selection-change="handleSelectionChange"
          @sort-change="handleSortChange"
          border
          stripe
          :default-sort="{prop: 'id', order: 'descending'}"
          row-key="id"
      >
        <el-table-column type="selection" width="55"/>
        <el-table-column prop="categoryId" label="分类ID" width="180" sortable="custom"/>
        <el-table-column prop="categoryPath" label="分类路径" min-width="250" show-overflow-tooltip sortable="custom"/>
        <el-table-column prop="keyword" label="类目名" min-width="150"/>
        <el-table-column prop="status" label="状态" width="100" sortable="custom" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status ? 'success' : 'danger'">
              {{ scope.row.status ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" sortable="custom"/>
        <el-table-column prop="updatedAt" label="更新时间" width="180" sortable="custom"/>
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleEdit(scope.row)" link>编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row)" link>删除</el-button>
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
            background
            style="width: 100%;"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
        v-model="showDialog"
        :title="dialogTitle"
        width="500px"
        :close-on-click-modal="false"
        :before-close="handleDialogClose"
        destroy-on-close
    >
      <el-form :model="formData" :rules="rules" ref="formRef" label-width="100px" @submit.prevent="submitForm">
        <el-form-item label="分类ID" prop="categoryId">
          <el-input v-model="formData.categoryId" placeholder="请输入分类ID" :disabled="isEditMode"/>
        </el-form-item>
        <el-form-item label="分类路径" prop="categoryPath">
          <el-input v-model="formData.categoryPath" placeholder="请输入分类路径"/>
        </el-form-item>
        <el-form-item label="类目名" prop="keyword">
          <el-input v-model="formData.keyword" placeholder="请输入类目名"/>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch
              v-model="formData.status"
              :active-value="true"
              :inactive-value="false"
              active-text="启用"
              inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitting">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {nextTick, onMounted, reactive, ref} from 'vue'
import {ElMessage, ElMessageBox, type FormInstance, type FormRules} from 'element-plus'
import {DataAnalysis, Delete, Download, Plus, Refresh, Search} from '@element-plus/icons-vue'
import {
  categoryPage,
  deleteBatchCategory,
  deleteCategory,
  getAllData,
  getCheckData,
  saveCategory,
  updateCategory
} from "@api/cargo/category"
import router from "@/router";

// ========== 类型定义 ==========
interface SearchForm {
  categoryId: string
  categoryPath: string
  status: boolean | null
}

interface Pagination {
  pageNum: number
  pageSize: number
  total: number
}

interface CategoryItem {
  id: number
  categoryId: string
  categoryPath: string
  keyword: string
  status: boolean
  createdAt: string
  updatedAt: string
}

interface FormData {
  id: number | null
  categoryId: string
  categoryPath: string
  keyword: string
  status: boolean
}

// ========== 响应式数据 ==========
const searchForm = reactive<SearchForm>({
  categoryId: '',
  categoryPath: '',
  status: null
})

const pagination = reactive<Pagination>({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<CategoryItem[]>([])
const loading = ref(false)
const selectedRows = ref<CategoryItem[]>([])
const showDialog = ref(false)
const dialogTitle = ref('新增分类')
const isEditMode = ref(false)
const submitting = ref(false)
const sortBy = ref<string | undefined>(undefined)
const sortOrder = ref<string | undefined>(undefined)

const formData = reactive<FormData>({
  id: null,
  categoryId: '',
  categoryPath: '',
  keyword: '',
  status: true
})

const formRef = ref<FormInstance>()

// ========== 表单验证规则 ==========
const rules = reactive<FormRules<FormData>>({
  categoryId: [
    {required: true, message: '请输入分类ID', trigger: 'blur'},
    {min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur'}
  ],
  categoryPath: [
    {required: true, message: '请输入分类路径', trigger: 'blur'},
    {min: 1, max: 200, message: '长度在 1 到 200 个字符', trigger: 'blur'}
  ],
  keyword: [
    {required: true, message: '请输入类目名', trigger: 'blur'},
    {min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur'}
  ]
})

// ========== 方法 ==========
/**
 * 搜索数据
 */
const searchData = async () => {
  loading.value = true
  try {
    // 过滤空值参数
    const params: Record<string, any> = {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize
    }

    // 添加搜索条件
    if (searchForm.categoryId) {
      params.categoryId = searchForm.categoryId
    }
    if (searchForm.categoryPath) {
      params.categoryPath = searchForm.categoryPath
    }
    if (searchForm.status !== null) {
      params.status = searchForm.status
    }

    // 添加排序条件
    if (sortBy.value) {
      params.sortBy = sortBy.value
      params.order = sortOrder.value
    }

    const res = await categoryPage(params)
    if (res.code === 200) {
      // 修正数据结构访问
      tableData.value = res.data.content || []
      pagination.total = res.data.totalElements || 0
    } else {
      throw new Error(res.message || '获取数据失败')
    }
  } catch (error: any) {
    ElMessage.error('获取数据失败: ' + (error.message || '未知错误'))
    console.error('获取数据失败:', error)
    tableData.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

/**
 * 重置搜索
 */
const resetSearch = () => {
  searchForm.categoryId = ''
  searchForm.categoryPath = ''
  searchForm.status = null
  pagination.pageNum = 1
  sortBy.value = undefined
  sortOrder.value = undefined
  searchData()
}

/**
 * 处理选择变化
 */
const handleSelectionChange = (selection: CategoryItem[]) => {
  selectedRows.value = selection
}

/**
 * 分页大小改变
 */
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.pageNum = 1
  searchData()
}

/**
 * 当前页码改变
 */
const handleCurrentChange = (page: number) => {
  pagination.pageNum = page
  searchData()
}

/**
 * 排序改变
 */
const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  sortBy.value = prop || undefined
  sortOrder.value = order === 'ascending' ? 'ASC' : order === 'descending' ? 'DESC' : undefined
  pagination.pageNum = 1
  searchData()
}

/**
 * 打开新增对话框
 */
const handleAdd = () => {
  isEditMode.value = false
  dialogTitle.value = '新增分类'
  Object.assign(formData, {
    id: null,
    categoryId: '',
    categoryPath: '',
    keyword: '',
    status: true
  })
  showDialog.value = true
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

/**
 * 打开编辑对话框
 */
const handleEdit = (row: CategoryItem) => {
  isEditMode.value = true
  dialogTitle.value = '编辑分类'
  Object.assign(formData, {
    id: row.id,
    categoryId: row.categoryId,
    categoryPath: row.categoryPath,
    keyword: row.keyword,
    status: row.status
  })
  showDialog.value = true
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

/**
 * 处理对话框关闭
 */
const handleDialogClose = () => {
  showDialog.value = false
  formRef.value?.clearValidate()
}

/**
 * 删除单条数据
 */
const handleDelete = async (row: CategoryItem) => {
  try {
    await ElMessageBox.confirm('确定删除该分类数据吗?', '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })

    const res = await deleteCategory(row.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      searchData()
    } else {
      throw new Error(res.message || '删除失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + (error.message || '未知错误'))
      console.error('删除失败:', error)
    }
  }
}

/**
 * 批量删除
 */
const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一条数据')
    return
  }

  try {
    await ElMessageBox.confirm(`确定删除选中的${selectedRows.value.length}条数据吗?`, '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })

    const ids = selectedRows.value.map(item => item.id)
    const res = await deleteBatchCategory(ids)

    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      searchData()
    } else {
      throw new Error(res.message || '批量删除失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败: ' + (error.message || '未知错误'))
      console.error('批量删除失败:', error)
    }
  }
}

/**
 * 提交表单
 */
const submitForm = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    submitting.value = true

    let res
    if (formData.id) {
      // 更新
      res = await updateCategory(formData.id, formData)
    } else {
      // 新增
      res = await saveCategory(formData)
    }

    if (res.code === 200) {
      ElMessage.success(formData.id ? '更新成功' : '新增成功')
      handleDialogClose()
      searchData()
    } else {
      throw new Error(res.message || (formData.id ? '更新失败' : '新增失败'))
    }
  } catch (error: any) {
    ElMessage.error((error.message || '提交失败'))
    console.error('提交失败:', error)
  } finally {
    submitting.value = false
  }
}

/**
 * 获取全量数据
 */
const getAllDataByMq = async () => {
  try {
    loading.value = true
    const res = await getAllData()
    if (res.code === 200) {
      ElMessage.success('发送消息成功')
    } else {
      throw new Error(res.message || '获取数据失败')
    }
  } catch (error: any) {
    ElMessage.error('获取数据失败: ' + (error.message || '未知错误'))
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

/**
 * 获取指定数据
 */
const getDataByMqHandler = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一条数据')
    return
  }

  try {
    loading.value = true
    const keywords = selectedRows.value.map(item => item.keyword)
    const res = await getCheckData(keywords)

    if (res.code === 200) {
      ElMessage.success('发送消息成功')
    } else {
      throw new Error(res.message || '获取数据失败')
    }
  } catch (error: any) {
    ElMessage.error('获取数据失败: ' + (error.message || '未知错误'))
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

const goToReport = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据查看报表')
    return
  }
  const ids = selectedRows.value[0].categoryId
  router.push({path: '/cate/statis', query: {categoryId: ids}})
}

// ========== 生命周期 ==========
onMounted(() => {
  searchData()
})
</script>
