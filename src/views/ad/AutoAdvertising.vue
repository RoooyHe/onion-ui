<template>
  <div class="auto-advertising">
    <el-card class="card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">自动化广告管理</span>
          </div>
          <div class="header-right">
            <el-button
                type="success"
                @click="openDialog()"
                :icon="Plus"
            >创建自动化
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form
          :model="searchForm"
          inline
          label-width="auto"
          class="search-form"
      >
        <el-form-item label="供应商ID">
          <el-select
              v-model="searchForm.vendorId"
              placeholder="请选择供应商ID"
              clearable
              style="width: 180px"
          >
            <el-option label="MAIJIN" value="C00556181"/>
            <el-option label="HAOFANG" value="C00484556"/>
            <el-option label="A" value="A01165005"/>
          </el-select>
        </el-form-item>
        <el-form-item label="活动名称">
          <el-input
              v-model="searchForm.campaignName"
              placeholder="请输入活动名称"
              clearable
              style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="广告名称">
          <el-input
              v-model="searchForm.adName"
              placeholder="请输入广告名称"
              clearable
              style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 180px"
          >
            <el-option label="启用" :value="true"/>
            <el-option label="禁用" :value="false"/>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch()" :icon="Search">查询</el-button>
          <el-button @click="resetSearch()" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          stripe
          style="width: 100%"
          v-loading="loading"
      >
        <el-table-column prop="vendorId" label="供应商ID" width="120"/>
        <el-table-column prop="campaignName" label="活动名称" width="150"/>
        <el-table-column prop="adName" label="广告名称" width="150"/>
        <el-table-column prop="startTime" label="开始时间" width="150">
          <template #default="{ row }">
            {{ formatTimeDisplay(row.startTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" label="结束时间" width="150">
          <template #default="{ row }">
            {{ formatTimeDisplay(row.endTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="budget" label="预算" width="120">
          <template #default="{ row }">
            ¥{{ Number(row.budget).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status ? 'success' : 'danger'">
              {{ row.status ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170"/>
        <el-table-column prop="updateTime" label="更新时间" width="170"/>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
                size="small"
                type="primary"
                @click="openDialog('edit', row)"
            >编辑
            </el-button>
            <el-button
                size="small"
                type="danger"
                @click="deleteItem(row.id)"
            >删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
          v-model:current-page="pagination.pageNum"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="sizes, prev, pager, next, total, jumper"
          @size-change="fetchList()"
          @current-change="fetchList()"
          class="pagination"
      />

      <!-- 添加/编辑对话框 -->
      <el-dialog
          v-model="dialog.visible"
          :title="dialog.title"
          width="50%"
      >
        <el-form
            :model="dialog.form"
            :rules="dialog.rules"
            ref="dialogFormRef"
            label-width="100px"
        >
          <el-form-item label="供应商ID" prop="vendorId">
            <el-select
                v-model="dialog.form.vendorId"
                :disabled="dialog.type === 'edit'"
                placeholder="请选择供应商ID"
            >
              <el-option label="MAIJIN" value="C00556181"/>
              <el-option label="HAOFANG" value="C00484556"/>
              <el-option label="A" value="A01165005"/>
            </el-select>
          </el-form-item>
          <el-form-item label="活动名称" prop="campaignName">
            <el-input
                v-model="dialog.form.campaignName"
                placeholder="请输入活动名称"
            />
          </el-form-item>
          <el-form-item label="广告名称" prop="adName">
            <el-input
                v-model="dialog.form.adName"
                placeholder="请输入广告名称"
            />
          </el-form-item>
          <el-form-item label="开始时间" prop="startTime">
            <el-time-picker
                v-model="dialog.form.startTimeDate"
                placeholder="选择开始时间"
                format="HH:mm"
                value-format="HH:mm"
            />
          </el-form-item>
          <el-form-item label="结束时间" prop="endTime">
            <el-time-picker
                v-model="dialog.form.endTimeDate"
                placeholder="选择结束时间"
                format="HH:mm"
                value-format="HH:mm"
            />
          </el-form-item>
          <el-form-item label="预算" prop="budget">
            <el-input-number
                v-model="dialog.form.budget"
                :min="0"
                :precision="2"
                placeholder="请输入预算"
            />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-switch
                v-model="dialog.form.status"
                active-text="启用"
                inactive-text="禁用"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" @click="confirmDialog()">确定</el-button>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {DataLine, Plus, Search, Refresh} from '@element-plus/icons-vue'
import type {AutoAdvertising} from '@/types/ad/AutoAdvertising'
import {autoAdvertisingPage, createAutoAdvertising, deleteAutoAdvertising, updateAutoAdvertising} from '@/api/ad/autoAd'

// 扩展表单类型，添加用于时间选择器的字段
interface DialogForm extends AutoAdvertising {
  startTimeDate?: string
  endTimeDate?: string
}

// 搜索表单接口
interface SearchForm {
  vendorId: string
  campaignName: string
  adName: string
  startTime: string
  endTime: string
  startTimeDate: string
  endTimeDate: string
  budget: number | null
  status: boolean | null
}

// 搜索表单
const searchForm = reactive<SearchForm>({
  vendorId: '',
  campaignName: '',
  adName: '',
  startTime: '',
  endTime: '',
  startTimeDate: '',
  endTimeDate: '',
  budget: null,
  status: null
})

// 分页信息
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref<AutoAdvertising[]>([])
const loading = ref(false)

// 对话框状态
const dialog = reactive({
  visible: false,
  title: '创建自动化广告',
  type: 'add' as 'add' | 'edit',
  form: {
    id: '',
    vendorId: '',
    campaignName: '',
    adName: '',
    startTime: '',
    endTime: '',
    startTimeDate: '',
    endTimeDate: '',
    budget: 0,
    status: true
  } as DialogForm,
  rules: {
    vendorId: [
      {required: true, message: '请选择供应商ID', trigger: 'change'}
    ],
    campaignName: [
      {required: true, message: '请输入活动名称', trigger: 'blur'}
    ],
    adName: [
      {required: true, message: '请输入广告名称', trigger: 'blur'}
    ],
    startTime: [
      {required: true, message: '请选择开始时间', trigger: 'change'}
    ],
    endTime: [
      {required: true, message: '请选择结束时间', trigger: 'change'}
    ],
    budget: [
      {required: true, message: '请输入预算', trigger: 'blur'},
      {type: 'number', min: 0, message: '预算必须大于等于0', trigger: 'blur'}
    ]
  }
})

const dialogFormRef = ref()

/**
 * 将 HHmm 格式转换为 HH:mm 格式用于显示
 */
const formatTimeDisplay = (time: string): string => {
  if (!time || time.length !== 4) return time
  const hours = time.substring(0, 2)
  const minutes = time.substring(2, 4)
  return `${hours}:${minutes}`
}

/**
 * 将 HHmm 格式转换为 HH:mm 格式用于时间选择器
 */
const convertHHmmToTimeString = (time: string): string => {
  if (!time || time.length !== 4) return ''
  const hours = time.substring(0, 2)
  const minutes = time.substring(2, 4)
  return `${hours}:${minutes}`
}

/**
 * 将 HH:mm 格式转换为 HHmm 格式用于后端
 */
const convertTimeStringToHHmm = (time: string): string => {
  if (!time) return ''
  const [hours, minutes] = time.split(':')
  return `${hours}${minutes}`
}

/**
 * 构建查询参数
 */
const buildSearchParams = () => {

  // 构建参数对象，过滤空值
  const params: any = {
    pageNum: pagination.pageNum - 1,
    pageSize: pagination.pageSize
  }

  if (searchForm.vendorId) {
    params.vendorId = searchForm.vendorId
  }
  if (searchForm.campaignName) {
    params.campaignName = searchForm.campaignName
  }
  if (searchForm.adName) {
    params.adName = searchForm.adName
  }
  if (searchForm.status !== null && searchForm.status !== undefined) {
    params.status = searchForm.status
  }

  return params
}

// 获取列表数据
const fetchList = async () => {
  loading.value = true
  try {
    const params = buildSearchParams()
    console.log('查询参数:', params)

    const response = await autoAdvertisingPage(params)
    if (response.code === 200) {
      tableData.value = response.data?.content || []
      pagination.total = response.data?.totalElements || 0
    } else {
      ElMessage.error(response.msg || '获取数据失败')
    }
  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 处理搜索
const handleSearch = () => {
  pagination.pageNum = 1
  fetchList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.vendorId = ''
  searchForm.campaignName = ''
  searchForm.adName = ''
  searchForm.startTime = ''
  searchForm.endTime = ''
  searchForm.startTimeDate = ''
  searchForm.endTimeDate = ''
  searchForm.budget = null
  searchForm.status = null
  pagination.pageNum = 1
  fetchList()
}

// 打开对话框
const openDialog = (type: 'add' | 'edit' = 'add', row?: AutoAdvertising) => {
  dialog.type = type
  if (type === 'edit' && row) {
    dialog.title = '编辑自动化广告'
    dialog.form = {
      ...row,
      // 将 HHmm 格式转换为 HH:mm 格式供时间选择器使用
      startTimeDate: convertHHmmToTimeString(row.startTime),
      endTimeDate: convertHHmmToTimeString(row.endTime)
    }
  } else {
    dialog.title = '创建自动化广告'
    dialog.form = {
      id: '',
      vendorId: '',
      campaignName: '',
      adName: '',
      startTime: '0000',
      endTime: '2359',
      startTimeDate: '00:00',
      endTimeDate: '23:59',
      budget: 0,
      status: true
    }
  }
  dialog.visible = true
}

// 确认对话框
const confirmDialog = async () => {
  try {
    await dialogFormRef.value.validate()

    // 将时间选择器的值转换为后端需要的 HHmm 格式
    const submitData: AutoAdvertising = {
      ...dialog.form,
      startTime: convertTimeStringToHHmm(dialog.form.startTimeDate || ''),
      endTime: convertTimeStringToHHmm(dialog.form.endTimeDate || '')
    }

    // 移除临时字段
    delete (submitData as any).startTimeDate
    delete (submitData as any).endTimeDate

    // 验证时间格式
    if (!submitData.startTime || submitData.startTime.length !== 4) {
      ElMessage.error('开始时间格式不正确')
      return
    }
    if (!submitData.endTime || submitData.endTime.length !== 4) {
      ElMessage.error('结束时间格式不正确')
      return
    }

    console.log('提交数据:', submitData)

    if (dialog.type === 'add') {
      await createAutoAdvertising(submitData)
      ElMessage.success('创建成功')
    } else {
      await updateAutoAdvertising(submitData)
      ElMessage.success('更新成功')
    }
    dialog.visible = false
    await fetchList()
  } catch (error: any) {
    // 表单验证失败会抛出异常，但不需要显示错误消息
    if (error && typeof error === 'object' && !error.response) {
      return
    }
    console.error('操作失败:', error)
    ElMessage.error(error?.response?.data?.msg || '操作失败')
  }
}

// 删除项目
const deleteItem = async (id: string) => {
  try {
    await ElMessageBox.confirm('确认删除这条数据吗？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deleteAutoAdvertising(id)
    ElMessage.success('删除成功')
    await fetchList()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error(error?.response?.data?.msg || '删除失败')
    }
  }
}

// 初始化数据
onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.card {
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-icon {
  margin-right: 8px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
}

.search-form {
  margin-bottom: 20px;
}

.search-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>