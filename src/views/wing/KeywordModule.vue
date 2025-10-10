<template>
  <div class="keyword-module">
    <el-card class="main-card">
      <!-- 卡片头部 -->
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">关键词管理</span>
          </div>
          <div class="action-buttons">
            <el-button
                type="primary"
                @click="showDialog = true"
                :icon="Plus"
            >
              新增关键词
            </el-button>
            <el-button
                type="success"
                @click="importDialogVisible = true"
                :icon="Upload"
            >
              导入Excel
            </el-button>
            <el-button
                type="info"
                @click="exportTemplate"
                :icon="Download"
            >
              导出模板
            </el-button>
            <el-button
                type="primary"
                @click="getData"
                :icon="DataAnalysis"
                :disabled="selectedRows.length === 0"
            >
              获取数据({{ selectedRows.length }})
            </el-button>
            <!-- 新增的批量修改状态按钮 -->
            <el-dropdown @command="handleBatchStatusChange" :disabled="selectedRows.length === 0">
              <el-button
                  type="warning"
                  :disabled="selectedRows.length === 0"
              >
                批量修改状态
                <el-icon class="el-icon--right">
                  <arrow-down/>
                </el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="enable">批量开启</el-dropdown-item>
                  <el-dropdown-item command="disable">批量关闭</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 -->
      <div class="search-wrapper">
        <el-form
            :model="searchForm"
            @submit.prevent="searchData"
            :inline="true"
            label-width="80px"
            class="search-form"
        >
          <el-form-item label="类型">
            <el-select
                v-model="searchForm.type"
                placeholder="请选择类型"
                clearable
                style="width: 120px"
            >
              <el-option label="关键词" :value="1"/>
              <el-option label="产品ID" :value="2"/>
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-select
                v-model="searchForm.keyword"
                placeholder="请选择关键词"
                filterable
                remote
                :remote-method="fetchKeywordOptions"
                :loading="keywordLoading"
                style="width: 200px"
                clearable
                @focus="fetchKeywordOptions('')"
            >
              <el-option
                  v-for="item in keywordOptions"
                  :key="item.id"
                  :label="item.keyword"
                  :value="item.keyword"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="自动化配置">
            <el-select
                v-model="searchForm.definCron"
                placeholder="请选择配置"
                clearable
                style="width: 150px"
            >
              <el-option
                  v-for="item in cronOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="开启状态">
            <el-select
                v-model="searchForm.enabled"
                placeholder="请选择开启状态"
                clearable
                style="width: 80px"
            >
              <el-option label="开启" :value="true"/>
              <el-option label="关闭" :value="false"/>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button
                type="primary"
                @click="searchData"
                :icon="Search"
                :loading="loading"
            >
              搜索
            </el-button>
            <el-button @click="resetSearch" :icon="Refresh">重置</el-button>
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
          height="450"
          style="width: 100%; margin-top: 16px;"
          v-loading="loading"
          @selection-change="handleSelectionChange"
          @sort-change="handleSortChange"
          row-key="id"
          :default-sort="{prop: 'id', order: 'descending'}"
          border
          stripe
          :highlight-current-row="true"
      >
        <el-table-column type="selection" width="55" align="center"/>
        <el-table-column
            prop="keyword"
            label="关键词内容"
            min-width="150"
            show-overflow-tooltip
        />
        <el-table-column
            prop="linkKeyword"
            label="关联关键词"
            min-width="120"
            show-overflow-tooltip
            v-if="hasProductType"
        >
          <template #default="scope">
            <span v-if="scope.row.linkKeyword">{{ scope.row.linkKeyword }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column
            prop="enabled"
            label="开启状态"
            min-width="70"
            show-overflow-tooltip
        >
          <template #default="scope">
            <el-tag :type="scope.row.enabled ? 'primary' : 'success'">
              {{ scope.row.enabled ? '开启' : '关闭' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="type" label="类型" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.type === 1 ? 'primary' : 'success'">
              {{ scope.row.type === 1 ? '关键词' : '产品ID' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
            prop="definCron"
            label="自动化配置"
            width="140"
            show-overflow-tooltip
        >
          <template #default="scope">
            <el-tag v-if="scope.row.definCron" type="warning">
              {{ cronLabelMap[scope.row.definCron] || scope.row.definCron }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column
            prop="createTime"
            label="创建时间"
            width="160"
            sortable="custom"
            align="center"
        >
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column
            prop="updateTime"
            label="更新时间"
            width="160"
            align="center"
        >
          <template #default="scope">
            {{ formatDate(scope.row.updateTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="scope">
            <el-button
                size="small"
                @click="editItem(scope.row)"
                :icon="Edit"
            >
              编辑
            </el-button>
            <el-button
                size="small"
                type="danger"
                @click="deleteItem(scope.row)"
                :icon="Delete"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
        v-model="showDialog"
        :title="dialogTitle"
        width="500px"
        :close-on-click-modal="false"
    >
      <el-form
          :model="form"
          :rules="rules"
          ref="formRef"
          label-width="100px"
          @submit.prevent="saveItem"
      >
        <el-form-item label="关键词内容" prop="keyword">
          <el-input
              v-model="form.keyword"
              placeholder="请输入关键词内容"
              clearable
          />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select
              v-model="form.type"
              placeholder="请选择类型"
              style="width: 100%"
              @change="handleTypeChange"
          >
            <el-option label="关键词" :value="1"/>
            <el-option label="产品ID" :value="2"/>
          </el-select>
        </el-form-item>
        <el-form-item
            label="关联关键词"
            prop="linkKeyword"
            v-if="form.type === 2"
        >
          <el-select
              v-model="form.linkKeyword"
              placeholder="请选择关联关键词"
              filterable
              remote
              :remote-method="fetchKeywordOptions"
              :loading="keywordLoading"
              style="width: 100%"
              clearable
              @focus="fetchKeywordOptions('')"
          >
            <el-option
                v-for="item in keywordOptions"
                :key="item.id"
                :label="item.keyword"
                :value="item.keyword"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="自动化配置" prop="definCron">
          <el-select
              v-model="form.definCron"
              placeholder="请选择自动化配置"
              style="width: 100%"
          >
            <el-option
                v-for="item in cronOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="自定义Cron" prop="customCron">
          <el-input
              v-model="form.customCron"
              placeholder="请输入自定义Cron表达式"
              clearable
          />
        </el-form-item>
        <el-form-item label="状态" prop="enabled">
          <el-switch
              v-model="form.enabled"
              active-text="启用"
              inactive-text="停用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelDialog">取消</el-button>
          <el-button
              type="primary"
              @click="saveItem"
              :loading="saveLoading"
          >
            保存
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 导入Excel对话框 -->
    <el-dialog
        v-model="importDialogVisible"
        title="导入Excel"
        width="450px"
        :close-on-click-modal="false"
    >
      <el-upload
          :http-request="handleImport"
          :show-file-list="true"
          :file-list="fileList"
          :limit="1"
          :on-exceed="handleExceed"
          accept=".xls,.xlsx"
          drag
          class="upload-container"
      >
        <el-icon class="el-icon--upload">
          <UploadFilled/>
        </el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上传xls/xlsx文件，且不超过10MB
          </div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="importDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 分页控件 -->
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
          small
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, reactive, ref} from 'vue'
import type {FormInstance, FormRules, UploadRequestOptions} from 'element-plus'
import {ElMessage, ElMessageBox, ElNotification} from 'element-plus'
import {
  keywordAdd,
  keywordBatchUpdate,
  keywordDelete,
  keywordExportTemplate,
  keywordImport,
  keywordList,
  keywordPage
} from "@api/wing/keyword"
import {getCompetitiveMultiData} from "@api/wing/competitive"
import {
  ArrowDown,
  DataAnalysis,
  DataLine,
  Delete,
  Download,
  Edit,
  Plus,
  Refresh,
  Search,
  Upload,
  UploadFilled
} from "@element-plus/icons-vue"
import {formatDate} from "@/utils";
import axios, {type Canceler} from "axios";
import type {Pagination} from "@/types/global";
import type {Keyword, KeywordListQuery, KeywordPageQuery} from "@/types/wing/keyword.ts";

// ========== 响应式数据 ==========
const importDialogVisible = ref(false)
const fileList = ref([])

// 搜索表单
const searchForm = reactive<KeywordPageQuery>({
  type: 1,
  keyword: '',
  definCron: '',
  pageSize: 10,
  pageNum: 1,
  sortBy: '',
  order: '',
  enabled: undefined
})

// 表格数据
const tableData = ref<Keyword[]>([])
const loading = ref(false)

// 对话框相关
const showDialog = ref(false)
const formRef = ref<FormInstance>()
const saveLoading = ref(false)
const isEdit = ref(false)
const sortBy = ref<string | undefined>(undefined)
const sortOrder = ref<string | undefined>(undefined)

// 分页信息
const pagination = reactive<Pagination>({
  pageNum: 1,
  pageSize: 10,
  total: 0,
})

// 表单数据
const form = reactive<Keyword>({
  id: undefined,
  keyword: '',
  linkKeyword: '',
  type: 1,
  definCron: '',
  customCron: '',
  enabled: true,
  createdAt: undefined,
  updatedAt: undefined
})

// 关键词选项
const keywordOptions = ref<{ id: number, keyword: string }[]>([])
const keywordLoading = ref(false)
const selectedRows = ref<Keyword[]>([])

// ========== 计算属性 ==========
const dialogTitle = computed(() => isEdit.value ? '编辑关键词' : '新增关键词')

// ========== 表单验证规则 ==========
const rules = reactive<FormRules>({
  keyword: [
    {required: true, message: '请输入关键词内容', trigger: 'blur'},
    {min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur'}
  ],
  type: [
    {required: true, message: '请选择类型', trigger: 'change'}
  ],
  linkKeyword: [
    {
      required: true,
      validator: (_rule, value, callback) => {
        if (form.type === 2 && (!value || value === '')) {
          callback(new Error('请选择关联关键词'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ],
  definCron: [
    {required: true, message: '请选择自动化配置', trigger: 'change'}
  ]
})

// ========== Cron配置选项 ==========
const cronOptions = [
  {label: '每周四', value: 'EVERY_THURSDAY'},
  {label: '每周五', value: 'EVERY_FRIDAY'},
  {label: '每周六', value: 'EVERY_SATURDAY'}
]

const cronLabelMap = Object.fromEntries(cronOptions.map(item => [item.value, item.label]))

// ========== 方法 ==========
/**
 * 搜索数据
 */
const searchData = async () => {
  loading.value = true
  try {
    const params = {
      type: searchForm.type || undefined,
      keyword: searchForm.keyword || undefined,
      definCron: searchForm.definCron || undefined,
      pageNum: pagination.pageNum - 1,
      pageSize: pagination.pageSize,
      enabled: searchForm.enabled !== undefined ? Boolean(searchForm.enabled) : undefined
    } as KeywordPageQuery

    if (sortBy.value) {
      params.sortBy = sortBy.value
      params.order = sortOrder.value
    }

    console.log('搜索参数:', params)
    const response = await keywordPage(params)
    console.log('搜索响应:', response)

    if (response && response.code === 200) {
      tableData.value = response.data?.content || []
      pagination.total = response.data?.totalElements || 0
      console.log('表格数据 enable 值:', tableData.value.map(item => ({
        keyword: item.keyword,
        enable: item.enabled,
        type: typeof item.enabled
      })))
      // 重置选中状态
      selectedRows.value = []
    } else {
      throw new Error(response?.message || '获取数据失败')
    }
  } catch (error: any) {
    ElMessage.error('搜索失败: ' + (error.message || '未知错误'))
    console.error('搜索失败:', error)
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
  searchForm.type = 1
  searchForm.keyword = ''
  searchForm.definCron = ''
  pagination.pageNum = 1
  searchForm.enabled = false
  searchData()
}

/**
 * 分页事件
 */
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.pageNum = 1
  searchData()
}

const handleCurrentChange = (page: number) => {
  pagination.pageNum = page
  searchData()
}

const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  sortBy.value = prop || undefined
  sortOrder.value = order === 'ascending' ? 'ASC' : order === 'descending' ? 'DESC' : undefined
  pagination.pageNum = 1
  searchData()
}

// 计算是否有产品ID类型的数据
const hasProductType = computed(() => {
  return tableData.value.some(item => item.type === 2)
})

/**
 * 编辑关键词
 */
const editItem = (row: Keyword) => {
  isEdit.value = true
  Object.assign(form, {
    ...row,
    linkKeyword: row.linkKeyword || ''
  })
  showDialog.value = true
}

/**
 * 删除关键词
 */
const deleteItem = async (row: Keyword) => {
  try {
    await ElMessageBox.confirm(
        `确定要删除关键词 "${row.keyword}" 吗？`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
    )

    const response = await keywordDelete(row.id!)
    if (response && response.code === 200) {
      ElMessage.success('删除成功')
      // 如果当前页只有一条数据且不是第一页，回到上一页
      if (tableData.value.length === 1 && pagination.pageNum > 1) {
        pagination.pageNum--
      }
      await searchData()
    } else {
      throw new Error(response?.message || '删除失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + (error.message || '未知错误'))
      console.error('删除失败:', error)
    }
  }
}

/**
 * 保存关键词
 */
const saveItem = async () => {
  if (!formRef.value) return

  var response;
  try {
    await formRef.value.validate()
    saveLoading.value = true
    response = await keywordAdd(form)

    if (response && response.code === 200) {
      ElMessage.success(`${isEdit.value ? '编辑' : '新增'}成功`)
      showDialog.value = false
      await searchData()
    } else {
      throw new Error(response?.message || `${isEdit.value ? '编辑' : '新增'}失败`)
    }
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error(`${isEdit.value ? '编辑' : '新增'}失败: ${error.message || '未知错误'}`)
      console.error('保存失败:', error)
    }
  } finally {
    saveLoading.value = false
  }
}

/**
 * 批量更新关键词
 */
const handleBatchStatusChange = async (command: 'enable' | 'disable') => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行数据')
    return
  }
  try {
    const actionText = command === 'enable' ? '开启' : '关闭'
    const enabled = command === 'enable'

    await ElMessageBox.confirm(
        `确定要${actionText}选中的 ${selectedRows.value.length} 个关键词吗？`,
        '确认操作',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
    )
// 准备批量更新的数据
    const updateData = selectedRows.value.map(row => ({
      ...row,
      enabled: enabled
    }))
    const response = await keywordBatchUpdate(updateData)

    if (response && response.code === 200) {
      ElMessage.success(`批量${actionText}成功`)
      await searchData()
      // 清空选中状态
      selectedRows.value = []
    } else {
      throw new Error(response?.message || `批量${actionText}失败`)
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(`批量修改状态失败: ${error.message || '未知错误'}`)
      console.error('批量修改状态失败:', error)
    }
  }
}

/**
 * 取消对话框
 */
const cancelDialog = () => {
  showDialog.value = false
  // 重置表单
  formRef.value?.resetFields()
  Object.assign(form, {
    id: null,
    keyword: '',
    linkKeyword: '',
    type: 1,
    definCron: '',
    customCron: '',
    enabled: true
  })
}

/**
 * 获取关键词选项
 */
let cancel: Canceler | null = null
const fetchKeywordOptions = async (query: string) => {
  keywordLoading.value = true
  // 取消前一个请求
  if (cancel) {
    cancel()
  }
  try {
    const params = {
      type: 1,
      keyword: query || undefined,
    } as KeywordListQuery
    const response = await keywordList(params, {
      cancelToken: new axios.CancelToken(c => {
        cancel = c
      })
    })
    if (response && response.code === 200) {
      keywordOptions.value = Array.isArray(response.data) ? response.data : []
    } else {
      throw new Error(response?.message || '获取关键词失败')
    }
  } catch (error: any) {
    if (axios.isCancel(error)) {
      return
    }
    ElMessage.error('获取关键词失败: ' + (error.message || '未知错误'))
    keywordOptions.value = []
  } finally {
    keywordLoading.value = false
  }
}

/**
 * 导出模板
 */
const exportTemplate = async () => {
  try {
    const response = await keywordExportTemplate()
    if (response) {
      // 创建下载链接
      const blob = new Blob([response], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = '关键词导入模板.xlsx'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      ElMessage.success('模板导出成功')
    } else {
      throw new Error('导出失败')
    }
  } catch (error: any) {
    ElMessage.error('模板导出失败: ' + (error.message || '未知错误'))
    console.error('模板导出失败:', error)
  }
}

/**
 * 处理文件上传
 */
const handleImport = async (options: UploadRequestOptions) => {
  const {file} = options

  try {
    // 文件大小检查
    if (file.size > 10 * 1024 * 1024) {
      ElMessage.error('文件大小不能超过10MB')
      return Promise.reject(new Error('文件过大'))
    }

    const response = await keywordImport(file)
    if (response && response.code === 200) {
      ElMessage.success('导入成功')
      importDialogVisible.value = false
      await searchData()
      return Promise.resolve()
    } else {
      throw new Error(response?.message || '导入失败')
    }
  } catch (error: any) {
    ElMessage.error('导入失败: ' + (error.message || '未知错误'))
    console.error('导入失败:', error)
    return Promise.reject(error)
  }
}

/**
 * 处理文件超出限制
 */
const handleExceed = () => {
  ElMessage.warning('只能上传一个文件')
}

/**
 * 处理类型变化
 */
const handleTypeChange = () => {
  if (form.type !== 2) {
    form.linkKeyword = ''
  }
}

/**
 * 多选
 */
const handleSelectionChange = (selection: Keyword[]) => {
  selectedRows.value = selection
}

/**
 * 获取数据（多选）
 */
const getData = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行关键词')
    return
  }

  try {
    const keywords = selectedRows.value.map(row => row.keyword)
    const response = await getCompetitiveMultiData({keywords: keywords})

    if (response && response.code === 200) {
      ElNotification({
        title: '数据获取成功',
        message: `成功获取 ${keywords.length} 个关键词的数据`,
        type: 'success',
        duration: 3000
      })
      await searchData()
    } else {
      throw new Error(response?.message || '数据获取失败')
    }
  } catch (error: any) {
    ElMessage.error('数据获取失败: ' + (error.message || '未知错误'))
    console.error('获取数据失败:', error)
  }

}
// ========== 生命周期 ==========
onMounted(() => {
  fetchKeywordOptions('') // 预加载关键词
  searchData()
})
</script>