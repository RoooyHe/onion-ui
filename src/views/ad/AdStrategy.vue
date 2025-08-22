<!-- views/ad/AdStrategy.vue -->

<template>
  <div class="ad-strategy-view">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card-title">广告组监控策略管理</span>
          </div>
          <div class="action-buttons">
            <el-button
                type="primary"
                @click="handleAddStrategy"
                :icon="Plus"
            >
              新增策略
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-container">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="策略名称">
            <el-input v-model="searchForm.strategyName" placeholder="请输入策略名称" clearable />
          </el-form-item>
          <el-form-item label="广告组">
            <el-input v-model="searchForm.adGroup" placeholder="请输入广告组" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.enabled" placeholder="请选择状态" clearable>
              <el-option label="启用" :value="true" />
              <el-option label="禁用" :value="false" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 表格区域 -->
      <el-table 
        v-loading="loading"
        :data="strategies" 
        border 
        style="width: 100%"
        row-key="id"
      >
        <el-table-column prop="strategyName" label="策略名称" min-width="120"></el-table-column>
        <el-table-column prop="adGroup" label="广告组" min-width="120"></el-table-column>
        <el-table-column prop="strategyType" label="策略类型" min-width="100">
          <template #default="scope">
            <el-tag :type="getStrategyTypeTag(scope.row.strategyType)">
              {{ getStrategyTypeLabel(scope.row.strategyType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80" align="center"></el-table-column>
        <el-table-column prop="alertLevel" label="告警级别" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getAlertLevelTag(scope.row.alertLevel)">
              {{ getAlertLevelLabel(scope.row.alertLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="80" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.enabled ? 'success' : 'info'">
              {{ scope.row.enabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="160">
          <template #default="scope">
            {{ formatDate(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="handleEditStrategy(scope.row)">编辑</el-button>
            <el-button size="small" type="success" @click="handleValidateStrategy(scope.row)">验证</el-button>
            <el-popconfirm
              title="确定删除该策略吗？"
              @confirm="handleDeleteStrategy(scope.row.id)"
            >
              <template #reference>
                <el-button size="small" type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            background
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            :page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            @current-change="handleCurrentChange"
            @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <!-- 策略表单弹窗 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? '编辑策略' : '新增策略'" 
      width="60%"
      destroy-on-close
    >
      <el-form 
        ref="strategyFormRef"
        :model="currentStrategy" 
        :rules="strategyRules"
        label-width="120px"
        label-position="right"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="策略名称" prop="strategyName">
              <el-input v-model="currentStrategy.strategyName" placeholder="请输入策略名称"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="广告组" prop="adGroup">
              <el-input v-model="currentStrategy.adGroup" placeholder="请输入广告组ID"/>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="策略类型" prop="strategyType">
              <el-select v-model="currentStrategy.strategyType" placeholder="请选择策略类型" style="width: 100%">
                <el-option label="默认策略" value="DEFAULT"/>
                <el-option label="自定义策略" value="CUSTOM"/>
                <el-option label="模板策略" value="TEMPLATE"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-input-number v-model="currentStrategy.priority" :min="1" :max="100" style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center">阈值设置</el-divider>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="CTR 最小值" prop="ctrMinThreshold">
              <el-input-number 
                v-model="currentStrategy.ctrMinThreshold" 
                :precision="4" 
                :step="0.0001" 
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="CTR 最大值" prop="ctrMaxThreshold">
              <el-input-number 
                v-model="currentStrategy.ctrMaxThreshold" 
                :precision="4" 
                :step="0.0001" 
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="CVR 最小值" prop="cvrMinThreshold">
              <el-input-number 
                v-model="currentStrategy.cvrMinThreshold" 
                :precision="4" 
                :step="0.0001" 
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="CVR 最大值" prop="cvrMaxThreshold">
              <el-input-number 
                v-model="currentStrategy.cvrMaxThreshold" 
                :precision="4" 
                :step="0.0001" 
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="CPC 最大值" prop="cpcMaxThreshold">
              <el-input-number 
                v-model="currentStrategy.cpcMaxThreshold" 
                :precision="2" 
                :step="0.01" 
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="ACOS 最大值" prop="acosMaxThreshold">
              <el-input-number 
                v-model="currentStrategy.acosMaxThreshold" 
                :precision="4" 
                :step="0.0001" 
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最小展示量" prop="impressionsMinThreshold">
              <el-input-number 
                v-model="currentStrategy.impressionsMinThreshold" 
                :min="0"
                :step="10"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最小点击量" prop="clicksMinThreshold">
              <el-input-number 
                v-model="currentStrategy.clicksMinThreshold" 
                :min="0"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center">告警设置</el-divider>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="告警级别" prop="alertLevel">
              <el-select v-model="currentStrategy.alertLevel" placeholder="请选择告警级别" style="width: 100%">
                <el-option label="信息" value="INFO"/>
                <el-option label="警告" value="WARN"/>
                <el-option label="错误" value="ERROR"/>
                <el-option label="严重" value="CRITICAL"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="告警渠道" prop="alertChannels">
              <el-select 
                v-model="currentStrategy.alertChannels" 
                placeholder="请选择告警渠道" 
                multiple 
                style="width: 100%"
              >
                <el-option label="邮件" value="EMAIL"/>
                <el-option label="短信" value="SMS"/>
                <el-option label="钉钉" value="DINGTALK"/>
                <el-option label="企业微信" value="WECHAT"/>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row>
          <el-col :span="24">
            <el-form-item label="描述" prop="description">
              <el-input 
                v-model="currentStrategy.description" 
                type="textarea" 
                :rows="3" 
                placeholder="请输入策略描述"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="启用状态" prop="enabled">
          <el-switch v-model="currentStrategy.enabled"/>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveStrategy" :loading="saveLoading">保存</el-button>
          <el-button type="success" @click="handleValidateInForm" :loading="validateLoading">验证</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import type{FormInstance}from 'element-plus';
import { DataLine, Plus } from "@element-plus/icons-vue";
import type { AdGroupMonitorStrategy } from '@/types/ad/AdGroupMonitorStrategy';
import { 
  createStrategy, 
  updateStrategy, 
  deleteStrategy as deleteStrategyApi, 
  getStrategies, 
  validateStrategy} from "@/api/ad/strategy";
import { formatDate } from '@/utils/format';

// 数据状态
const strategies = ref<AdGroupMonitorStrategy[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const loading = ref(false);
const saveLoading = ref(false);
const validateLoading = ref(false);
const dialogVisible = ref(false);
const isEdit = ref(false);
const strategyFormRef = ref<FormInstance>();

// 初始化策略对象
const initStrategy = (): Partial<AdGroupMonitorStrategy> => {
  return {
    strategyName: '',
    adGroup: '',
    strategyType: 'DEFAULT',
    enabled: true,
    priority: 10,
    alertLevel: 'INFO',
    alertChannels: 'EMAIL',
    description: '',
    ctrMinThreshold: 0,
    ctrMaxThreshold: 1,
    cvrMinThreshold: 0,
    cvrMaxThreshold: 1,
    cpcMaxThreshold: 10,
    acosMaxThreshold: 0.5,
    impressionsMinThreshold: 100,
    clicksMinThreshold: 10
  };
};

const currentStrategy = ref<Partial<AdGroupMonitorStrategy>>(initStrategy());

// 表单验证规则
const strategyRules = {
  strategyName: [
    { required: true, message: '请输入策略名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  adGroup: [
    { required: true, message: '请输入广告组', trigger: 'blur' }
  ],
  strategyType: [
    { required: true, message: '请选择策略类型', trigger: 'change' }
  ]
};

// 搜索表单
const searchForm = reactive({
  strategyName: '',
  adGroup: '',
  enabled: undefined as boolean | undefined
});

// 获取数据
const fetchData = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value - 1,
      size: pageSize.value,
      sort: 'createdAt,desc',
      ...searchForm
    };
    
    const res = await getStrategies(params);
    strategies.value = res.content || [];
    total.value = res.totalElements || 0;
  } catch (error) {
    console.error('获取策略列表失败:', error);
    ElMessage.error('获取策略列表失败');
  } finally {
    loading.value = false;
  }
};

// 策略类型标签
const getStrategyTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    'DEFAULT': '默认策略',
    'CUSTOM': '自定义策略',
    'TEMPLATE': '模板策略'
  };
  return map[type] || type;
};

const getStrategyTypeTag = (type: string): string => {
  const map: Record<string, string> = {
    'DEFAULT': '',
    'CUSTOM': 'success',
    'TEMPLATE': 'warning'
  };
  return map[type] || '';
};

// 告警级别标签
const getAlertLevelLabel = (level?: string): string => {
  if (!level) return '无';
  const map: Record<string, string> = {
    'INFO': '信息',
    'WARN': '警告',
    'ERROR': '错误',
    'CRITICAL': '严重'
  };
  return map[level] || level;
};

const getAlertLevelTag = (level?: string): string => {
  if (!level) return 'info';
  const map: Record<string, string> = {
    'INFO': 'info',
    'WARN': 'warning',
    'ERROR': 'danger',
    'CRITICAL': 'danger'
  };
  return map[level] || 'info';
};

// 处理搜索
const handleSearch = () => {
  currentPage.value = 1;
  fetchData();
};

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    (searchForm as any)[key] = '';
  });
  searchForm.enabled = undefined;
  currentPage.value = 1;
  fetchData();
};

// 处理分页变化
const handleCurrentChange = (page: number) => {
  currentPage.value = page;
  fetchData();
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
  fetchData();
};

// 添加策略
const handleAddStrategy = () => {
  isEdit.value = false;
  currentStrategy.value = initStrategy();
  dialogVisible.value = true;
};

// 编辑策略
const handleEditStrategy = (row: AdGroupMonitorStrategy) => {
  isEdit.value = true;
  currentStrategy.value = { ...row };
  dialogVisible.value = true;
};

// 保存策略
const handleSaveStrategy = async () => {
  if (!strategyFormRef.value) return;
  
  await strategyFormRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.warning('请完善表单信息');
      return;
    }
    
    saveLoading.value = true;
    try {
      if (isEdit.value && currentStrategy.value.id) {
        await updateStrategy(currentStrategy.value.id, currentStrategy.value as AdGroupMonitorStrategy);
        ElMessage.success('更新策略成功');
      } else {
        await createStrategy(currentStrategy.value as AdGroupMonitorStrategy);
        ElMessage.success('创建策略成功');
      }
      dialogVisible.value = false;
      fetchData();
    } catch (error) {
      console.error('保存策略失败:', error);
      ElMessage.error('保存策略失败');
    } finally {
      saveLoading.value = false;
    }
  });
};

// 删除策略
const handleDeleteStrategy = async (id?: string) => {
  if (!id) {
    ElMessage.warning('策略ID不能为空');
    return;
  }
  
  loading.value = true;
  try {
    await deleteStrategyApi(id);
    ElMessage.success('删除策略成功');
    fetchData();
  } catch (error) {
    console.error('删除策略失败:', error);
    ElMessage.error('删除策略失败');
  } finally {
    loading.value = false;
  }
};

// 验证策略
const handleValidateStrategy = async (strategy: AdGroupMonitorStrategy) => {
  validateLoading.value = true;
  try {
    const result = await validateStrategy(strategy);
    if (result.valid) {
      ElMessage.success(result.message || '策略配置验证通过');
    } else {
      ElMessage.warning(result.message || '策略配置验证不通过');
    }
  } catch (error) {
    console.error('验证策略失败:', error);
    ElMessage.error('验证策略失败');
  } finally {
    validateLoading.value = false;
  }
};

// 表单内验证
const handleValidateInForm = async () => {
  if (!strategyFormRef.value) return;
  
  await strategyFormRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.warning('请完善表单信息');
      return;
    }
    
    validateLoading.value = true;
    try {
      const result = await validateStrategy(currentStrategy.value as AdGroupMonitorStrategy);
      if (result.valid) {
        ElMessage.success(result.message || '策略配置验证通过');
      } else {
        ElMessage.warning(result.message || '策略配置验证不通过');
      }
    } catch (error) {
      console.error('验证策略失败:', error);
      ElMessage.error('验证策略失败');
    } finally {
      validateLoading.value = false;
    }
  });
};

// 组件挂载时获取数据
onMounted(() => {
  fetchData();
});
</script>

<style scoped lang="scss">
.ad-strategy-view {
  padding: 20px;
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .header-left {
      display: flex;
      align-items: center;
      
      .header-icon {
        margin-right: 8px;
        font-size: 18px;
      }
      
      .card-title {
        font-size: 16px;
        font-weight: 500;
      }
    }
  }
  
  .search-container {
    margin-bottom: 20px;
    padding: 15px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }
  
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

// 表单样式
:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-input-number) {
  width: 100%;
}
</style>
