<template>
  <div class="keyword-module">
    <el-card>
      <!-- 卡片头部 -->
      <template #header>
        <div class="card-header">
          <span>关键词字典管理</span>
          <div class="action-buttons">
            <el-button type="primary" @click="showDialog = true">
              新增关键词
            </el-button>
            <el-button type="success" @click="importDialogVisible = true">
              导入Excel
            </el-button>
            <el-button type="info" @click="exportTemplate">导出模板</el-button>
            <el-button type="warning" @click="refreshTasks">刷新定时任务</el-button>
            <el-button type="primary" @click="getData">获取数据</el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="类型" style="width: 10%">
            <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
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
              <el-option v-for="item in keywordOptions" :key="item.id" :label="item.keyword" :value="item.keyword"/>
            </el-select>
          </el-form-item>
          <el-form-item label="自动化配置">
            <el-select v-model="searchForm.definCron" placeholder="请选择自动化配置" clearable>
              <el-option v-for="item in cronOptions" :key="item.value" :label="item.label" :value="item.value"/>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <el-table :data="tableData" height="500px" style="width: 100%; margin-top: 20px;" v-loading="loading"
                @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55"/>
        <el-table-column prop="keyword" label="关键词内容" min-width="140"/>
        <el-table-column prop="linkKeyword" label="关联关键词" min-width="120"/>
        <el-table-column prop="type" label="类型" width="100">
          <template #default="scope">
            {{ scope.row.type === 1 ? '关键词' : '产品ID' }}
          </template>
        </el-table-column>
        <el-table-column prop="definCron" label="自动化配置" width="120">
          <template #default="scope">
            {{ cronLabelMap[scope.row.definCron] || scope.row.definCron }}
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.enabled ? 'success' : 'info'">
              {{ scope.row.enabled ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="定时任务状态" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.taskRunning ? 'success' : 'info'" size="small">
              {{ scope.row.taskRunning ? '运行中' : '未运行' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160"/>
        <el-table-column prop="updateTime" label="更新时间" width="160"/>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="editItem(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteItem(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="showDialog" :title="dialogTitle" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="关键词内容" prop="keyword">
          <el-input v-model="form.keyword" placeholder="请输入关键词内容"/>
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
            <el-option label="关键词" :value="1"/>
            <el-option label="ID" :value="2"/>
          </el-select>
        </el-form-item>
        <el-form-item label="关联关键词" prop="linkKeyword" v-if="form.type === 2">
          <el-select
              v-model="form.linkKeyword"
              placeholder="请选择关联关键词"
              filterable
              remote
              :remote-method="fetchKeywordOptions"
              :loading="keywordLoading"
              style="width: 100%"
              clearable
          >
            <el-option v-for="item in keywordOptions" :key="item.id" :label="item.keyword" :value="item.keyword"/>
          </el-select>
        </el-form-item>
        <el-form-item label="自动化配置" prop="definCron">
          <el-select v-model="form.definCron" placeholder="请选择自动化配置">
            <el-option v-for="item in cronOptions" :key="item.value" :label="item.label" :value="item.value"/>
          </el-select>
        </el-form-item>
        <el-form-item label="自定义Cron" prop="customCron">
          <el-input v-model="form.customCron" placeholder="请输入自定义Cron表达式"/>
        </el-form-item>
        <el-form-item label="状态" prop="enabled">
          <el-switch v-model="form.enabled"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showDialog = false">取消</el-button>
          <el-button type="primary" @click="saveItem" :loading="saveLoading">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 导入Excel对话框 -->
    <el-dialog v-model="importDialogVisible" title="导入Excel" width="400px">
      <el-upload
          :http-request="handleImport"
          :show-file-list="false"
          accept=".xls,.xlsx"
      >
        <el-button type="primary">选择Excel文件上传</el-button>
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
      />
    </div>
  </div>
</template>

<script setup>
import {computed, onMounted, ref} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import request from '@utils/request.ts'
import {getRunningTasks, keywordAdd, keywordDelete, keywordImport, keywordList, keywordPage} from "@api/wing/keyword";

// ===================== 响应式数据 =====================
const importDialogVisible = ref(false)
// 搜索表单
const searchForm = ref({
  type: 1, // 默认查询type=1
  keyword: '',
  definCron: ''
})
// 表格数据
const tableData = ref([])
const loading = ref(false)
// 对话框相关
const showDialog = ref(false)
const formRef = ref(null)
const saveLoading = ref(false)
const isEdit = ref(false)
// 分页信息
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0
})
// 表单数据
const form = ref({
  id: null,
  keyword: '',
  linkKeyword: '',
  type: 1,
  definCron: '',
  customCron: '',
  enabled: true
})
// 表单验证规则
const rules = {
  keyword: [
    {required: true, message: '请输入关键词内容', trigger: 'blur'}
  ],
  type: [
    {required: true, message: '请选择类型', trigger: 'change'}
  ],
  linkKeyword: [
    {
      required: true,
      validator: (rule, value, callback) => {
        if (form.value.type === 2 && (!value || value === '')) {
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
}
const keywordOptions = ref([])
const keywordLoading = ref(false)
const selectedRows = ref([])

// ===================== 计算属性 =====================
const dialogTitle = computed(() => isEdit.value ? '编辑关键词' : '新增关键词')

// ===================== 方法 =====================
// 导入Excel
const handleImport = async (option) => {
  try {
    const response = await keywordImport(option.file);
    if (response.success) {
      ElMessage.success('导入成功');
      importDialogVisible.value = false;
      searchData();
    } else {
      ElMessage.error(response.message || '导入失败');
    }
  } catch (e) {
    ElMessage.error('上传异常');
  }
};
const refreshTasks = async () => {
  try {
    const response = await refreshTasks();
    if (response.success) {
      ElMessage.success('定时任务已刷新');
      searchData();
    } else {
      ElMessage.error(response.message || '刷新失败');
    }
  } catch (error) {
    ElMessage.error('请求异常');
    console.error('刷新任务失败:', error);
  }
};
// 搜索数据
const searchData = async () => {
  loading.value = true;
  try {
    const params = {
      type: searchForm.value.type || undefined,
      keyword: searchForm.value.keyword || undefined,
      definCron: searchForm.value.definCron || undefined,
      pageNum: pagination.value.pageNum - 1,
      pageSize: pagination.value.pageSize,
    };

    const response = await keywordPage(params);
    if (response.success) {
      tableData.value = response.data.content;
      pagination.value.total = response.data.totalElements;
      await getTaskStatus();
    } else {
      ElMessage.error(response.message || '获取数据失败');
    }
  } catch (error) {
    ElMessage.error('服务异常');
    console.error('分页查询失败:', error);
  } finally {
    loading.value = false;
  }
};

const getTaskStatus = async () => {
  try {
    const response = await getRunningTasks();
    if (response.success) {
      const runningTaskIds = new Set(response.data); // 假设后端返回 string[] ID 列表
      tableData.value.forEach((item) => {
        item.taskRunning = runningTaskIds.has(String(item.id));
      });
    }
  } catch (error) {
    console.warn('获取任务状态失败:', error);
  }
};

// 重置搜索
const resetSearch = () => {
  searchForm.value = {type: 1, keyword: ''}
  pagination.value.pageNum = 1
  searchData()
}
// 分页事件
const handleSizeChange = (size) => {
  pagination.value.pageSize = size
  pagination.value.pageNum = 1
  searchData()
}
const handleCurrentChange = (page) => {
  pagination.value.pageNum = page
  searchData()
}
// 编辑关键词
const editItem = (row) => {
  isEdit.value = true
  form.value = {...row}
  if (!form.value.linkKeyword) form.value.linkKeyword = ''
  showDialog.value = true
}
const deleteItem = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该关键词吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    const response = await keywordDelete(row.id);
    if (response.success) {
      ElMessage.success('删除成功');
      searchData();
    } else {
      ElMessage.error(response.message || '删除失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
      console.error('删除失败:', error);
    }
  }
};

const saveItem = async () => {
  if (!formRef.value) return;
  try {
    await formRef.value.validate();

    saveLoading.value = true;

    const response = await keywordAdd(form.value);
    if (response.success) {
      ElMessage.success('保存成功');
      showDialog.value = false;
      searchData();
    } else {
      ElMessage.error(response.message || '保存失败');
    }
  } catch (error) {
    if (error !== false) {
      ElMessage.error('网络异常或校验失败');
      console.error('保存失败:', error);
    }
  } finally {
    saveLoading.value = false;
  }
};
const fetchKeywordOptions = async (query) => {
  keywordLoading.value = true;
  try {
    const params = {
      type: searchForm.value.type ?? 1,
      keyword: query || undefined,
    };

    const response = await keywordList(params);
    if (response.success) {
      keywordOptions.value = response.data.map(item => ({
        id: item.id,
        keyword: item.keyword
      }));
    }
  } finally {
    keywordLoading.value = false;
  }
};
const exportTemplate = async () => {
  try {
    const blob = await exportTemplate(); // 直接返回 Blob
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template.xlsx';
    link.click();
    URL.revokeObjectURL(url);
  } catch (e) {
    ElMessage.error('模板导出失败');
  }
};
// 自动化配置选项
const cronOptions = [
  {label: '每3天', value: 'EVERY_3_DAYS'},
  {label: '每5天', value: 'EVERY_5_DAYS'},
  {label: '每7天', value: 'EVERY_7_DAYS'},
  {label: '每周一', value: 'EVERY_MONDAY'},
  {label: '每周二', value: 'EVERY_TUESDAY'},
  {label: '每周三', value: 'EVERY_WEDNESDAY'},
  {label: '每周四', value: 'EVERY_THURSDAY'},
  {label: '每周五', value: 'EVERY_FRIDAY'},
  {label: '每周六', value: 'EVERY_SATURDAY'},
  {label: '每周日', value: 'EVERY_SUNDAY'}
]
const cronLabelMap = Object.fromEntries(cronOptions.map(item => [item.value, item.label]))
// 多选
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}
// 获取数据（多选）
const getData = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请至少选择一行关键词')
    return
  }
  const keywords = selectedRows.value.map(row => row.keyword)
  try {
    const response = await request.post('/api/v1/wing/pk/multiData', {
      keywords
    })
    if (response.data.code === 200) {
      ElMessage.success('数据获取成功')
      searchData()
    }
  } catch (error) {
    ElMessage.error('数据获取失败')
    console.error('获取数据失败:', error)
  }
}

// ===================== 生命周期钩子 =====================
onMounted(() => {
  searchData()
})
</script>

<style scoped>
/* 可根据需要添加样式 */
</style> 