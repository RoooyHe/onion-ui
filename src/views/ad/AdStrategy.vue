<!-- views/ad/AdStrategy.vue -->
<template>
  <div class="page-container">
    <div class="content-card">
      <div class="flex-between page-title">
        <div class="flex gap-sm">
          <el-icon class="text-primary" :size="20">
            <DataLine/>
          </el-icon>
          <span>广告组监控策略管理</span>
        </div>
        <div>
          <el-button
              type="primary"
              @click="handleAddStrategy"
              class="btn-primary"
          >
            <el-icon class="mr-1">
              <Plus/>
            </el-icon>
            新增策略
          </el-button>
        </div>
      </div>

      <!-- 搜索区域 -->
      <el-card class="mb-4" shadow="hover">
        <el-form :inline="true" :model="searchForm" class="flex-between">
          <div class="flex gap-md flex-wrap">
            <el-form-item label="策略名称">
              <el-input v-model="searchForm.strategyName" placeholder="请输入策略名称" clearable/>
            </el-form-item>
            <el-form-item label="广告组">
              <el-select
                  v-model="searchForm.adGroup"
                  placeholder="请选择广告组"
                  clearable
                  filterable
                  :filter-method="filterAdGroups"
                  @visible-change="handleSelectVisibleChange"
              >
                <el-option-group
                    v-for="(groups, key) in displayAdGroups"
                    :key="key"
                >
                  <el-option
                      v-for="group in groups"
                      :key="group"
                      :label="group"
                      :value="group"
                  />
                </el-option-group>
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="searchForm.enabled" placeholder="请选择状态" clearable>
                <el-option label="启用" :value="true"/>
                <el-option label="禁用" :value="false"/>
              </el-select>
            </el-form-item>
          </div>
          <div class="flex gap-sm">
            <el-button type="primary" @click="handleSearch">
              <el-icon class="mr-1">
                <Search/>
              </el-icon>
              搜索
            </el-button>
            <el-button @click="resetSearch">
              <el-icon class="mr-1">
                <Refresh/>
              </el-icon>
              重置
            </el-button>
          </div>
        </el-form>
      </el-card>

      <!-- 表格区域 -->
      <el-table
          v-loading="loading"
          :data="strategies"
          border
          stripe
          highlight-current-row
          style="width: 100%"
          row-key="id"
          class="mb-4"
      >
        <el-table-column prop="strategyName" label="策略名称" min-width="120" show-overflow-tooltip></el-table-column>
        <el-table-column prop="adGroup" label="广告组" min-width="120" show-overflow-tooltip></el-table-column>
        <el-table-column prop="strategyType" label="策略类型" min-width="100">
          <template #default="scope">
            <el-tag :type="scope.row.strategyType" effect="light">
              {{ scope.row.strategyType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80" align="center">
          <template #default="scope">
            <el-tag
                :type="scope.row.priority > 50 ? 'danger' : scope.row.priority > 20 ? 'warning' : 'info'"
                effect="plain"
            >
              {{ scope.row.priority }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="alertLevel" label="告警级别" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getAlertLevelTag(scope.row.alertLevel)" effect="light">
              {{ getAlertLevelLabel(scope.row.alertLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="80" align="center">
          <template #default="scope">
            <el-switch
                v-model="scope.row.enabled"
                :active-value="true"
                :inactive-value="false"
                @change="handleStatusChange(scope.row)"
                :loading="scope.row.statusLoading"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="160">
          <template #default="scope">
            <span class="text-disabled">{{ formatDate(scope.row.createdAt) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <div class="flex gap-sm">
              <el-button size="small" @click="handleEditStrategy(scope.row)" type="primary" plain>
                <el-icon class="mr-1">
                  <Edit/>
                </el-icon>
                编辑
              </el-button>
              <el-button size="small" type="success" plain @click="handleValidateStrategy(scope.row)">
                <el-icon class="mr-1">
                  <Check/>
                </el-icon>
                验证
              </el-button>
              <el-popconfirm
                  title="确定删除该策略吗？"
                  confirm-button-text="确定"
                  cancel-button-text="取消"
                  @confirm="handleDeleteStrategy(scope.row.id)"
              >
                <template #reference>
                  <el-button size="small" type="danger" plain>
                    <el-icon class="mr-1">
                      <Delete/>
                    </el-icon>
                    删除
                  </el-button>
                </template>
              </el-popconfirm>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空数据状态 -->
      <div class="empty-state" v-if="strategies.length === 0 && !loading">
        <el-empty description="暂无广告策略数据">
          <template #image>
            <el-icon :size="48" class="empty-icon">
              <DataLine/>
            </el-icon>
          </template>
          <el-button type="primary" @click="handleAddStrategy" class="empty-action">
            <el-icon class="mr-1">
              <Plus/>
            </el-icon>
            新增策略
          </el-button>
        </el-empty>
      </div>

      <!-- 分页 -->
      <div class="flex-between" v-if="total > 0">
        <span class="text-disabled">共 {{ total }} 条记录</span>
        <el-pagination
            background
            layout="sizes, prev, pager, next, jumper"
            :total="total"
            :page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            @current-change="handleCurrentChange"
            @size-change="handleSizeChange"
        />
      </div>
    </div>

    <!-- 策略表单弹窗 -->
    <el-dialog
        v-model="dialogVisible"
        :title="isEdit ? '编辑策略' : '新增策略'"
        width="60%"
        destroy-on-close
        class="el-dialog--large"
    >
      <el-form
          ref="strategyFormRef"
          :model="currentStrategy"
          :rules="strategyRules"
          label-width="120px"
          label-position="right"
          class="strategy-form"
      >
        <el-card shadow="hover" class="mb-4">
          <template #header>
            <div class="flex-between">
              <span class="font-bold">基本信息</span>
              <el-form-item label="启用状态" prop="enabled" class="mb-0">
                <el-switch v-model="currentStrategy.enabled"/>
              </el-form-item>
            </div>
          </template>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="策略名称" prop="strategyName">
                <el-input v-model="currentStrategy.strategyName" placeholder="请输入策略名称"/>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="广告组" prop="adGroup">
                <el-select
                    v-model="currentStrategy.adGroup"
                    placeholder="请选择广告组"
                    filterable
                    :filter-method="filterAdGroupsInForm"
                    @visible-change="handleSelectVisibleChange"
                    class="full-width"
                    @change="handleAdGroupChange"
                >
                  <el-option-group
                      v-for="(groups, key) in displayAdGroups"
                      :key="key"
                  >
                    <el-option
                        v-for="group in groups"
                        :key="group"
                        :label="group"
                        :value="group"
                    />
                  </el-option-group>
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="告警级别" prop="alertLevel">
                <el-select v-model="currentStrategy.alertLevel" placeholder="请选择告警级别" class="full-width">
                  <el-option label="警告" value="YELLO"/>
                  <el-option label="错误" value="RED"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="告警渠道" prop="alertChannels">
                <el-input
                    v-model="alertChannelLabel"
                    placeholder="告警渠道"
                    readonly
                    class="full-width"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="描述" prop="description">
            <el-input
                v-model="currentStrategy.description"
                type="textarea"
                :rows="3"
                placeholder="请输入策略描述"
            />
          </el-form-item>
        </el-card>

        <el-card shadow="hover" class="mb-4">
          <template #header>
            <span class="font-bold">阈值设置</span>
          </template>

          <!-- 常规渠道阈值 -->
          <template v-if="!currentStrategy.alertChannels || currentStrategy.alertChannels === 'ROUTINE'">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="CTR 最小值%" prop="ctrMinThreshold">
                  <el-input-number
                      v-model="currentStrategy.ctrMinThreshold"
                      :precision="0"
                      :step="1"
                      :min="-100"
                      class="full-width"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="CVR 最小值%" prop="cvrMinThreshold">
                  <el-input-number
                      v-model="currentStrategy.cvrMinThreshold"
                      :precision="0"
                      :step="1"
                      :min="-100"
                      class="full-width"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="CPC 最大值%" prop="cpcMaxThreshold">
                  <el-input-number
                      v-model="currentStrategy.cpcMaxThreshold"
                      :precision="0"
                      :step="1"
                      :min="-100"
                      class="full-width"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="ACOS 最大值%" prop="acosMaxThreshold">
                  <el-input-number
                      v-model="currentStrategy.acosMaxThreshold"
                      :precision="0"
                      :step="1"
                      :min="-100"
                      class="full-width"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="最小曝光量%" prop="clicksMinThreshold">
                  <el-input-number
                      v-model="currentStrategy.impressionsMinThreshold"
                      :min="-100"
                      :step="1"
                      class="full-width"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </template>

          <!-- 新客渠道阈值 -->
          <template v-if="currentStrategy.alertChannels === 'NEW'">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="CPNC MAX" prop="cpncMaxThreshold">
                  <el-input-number
                      v-model="currentStrategy.cpncMaxThreshold"
                      :precision="2"
                      :step="1"
                      :min="-100"
                      class="full-width"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="NC-ACOS MAX" prop="ncAcosMaxThreshold">
                  <el-input-number
                      v-model="currentStrategy.ncAcosMaxThreshold"
                      :precision="4"
                      :step="1"
                      :min="-100"
                      class="full-width"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </template>
        </el-card>
      </el-form>

      <template #footer>
        <div class="flex-between">
          <el-button @click="dialogVisible = false" plain>取消</el-button>
          <div class="flex gap-sm">
            <el-button type="success" @click="handleValidateInForm" :loading="validateLoading">
              <el-icon class="mr-1">
                <Check/>
              </el-icon>
              验证
            </el-button>
            <el-button type="primary" @click="handleSaveStrategy" :loading="saveLoading">
              <el-icon class="mr-1">
                <Check/>
              </el-icon>
              保存
            </el-button>
          </div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, reactive, ref} from 'vue';
import type {FormInstance} from 'element-plus';
import {ElMessage} from 'element-plus';
import {Check, DataLine, Delete, Edit, Plus, Refresh, Search} from "@element-plus/icons-vue";
import type {AdGroupMonitorStrategy} from '@/types/ad/AdGroupMonitorStrategy';
import {
  createStrategy,
  deleteStrategy as deleteStrategyApi,
  getAllGroup,
  getStrategies,
  updateStrategy,
  validateStrategy
} from "@/api/ad/strategy";
import {formatDate} from '@/utils/format';

// 数据状态
const strategies = ref<AdGroupMonitorStrategy[]>([]);
const adGroups = ref<Record<number, string[]>>({}); // 广告组列表
const displayAdGroups = ref<Record<number, string[]>>({}); // 显示的广告组列表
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
    alertLevel: 'YELLO',
    alertChannels: 'ROUTINE', // 默认为常规渠道
    description: '',
    ctrMinThreshold: -15,
    cvrMinThreshold: -15,
    cpcMaxThreshold: 20,
    acosMaxThreshold: 25,
    impressionsMinThreshold: -35,
    cpncMaxThreshold: 30,
    ncAcosMaxThreshold: 25
  };
};

const currentStrategy = ref<Partial<AdGroupMonitorStrategy>>(initStrategy());

// 计算告警渠道标签
const alertChannelLabel = computed(() => {
  if (currentStrategy.value.alertChannels === 'NEW') {
    return '新客';
  } else {
    return '常规';
  }
});

// 表单验证规则
const strategyRules = {
  strategyName: [
    {required: true, message: '请输入策略名称', trigger: 'blur'},
    {min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur'}
  ],
  adGroup: [
    {required: true, message: '请选择广告组', trigger: 'change'}
  ],
  strategyType: [
    {required: true, message: '请选择策略类型', trigger: 'change'}
  ]
};

// 搜索表单
const searchForm = reactive({
  strategyName: '',
  adGroup: '',
  enabled: undefined as boolean | undefined
});

// 获取广告组列表
const fetchAdGroups = async () => {
  try {
    const res = await getAllGroup();
    adGroups.value = res.data || {};
    displayAdGroups.value = res.data || {};
  } catch (error) {
    console.error('获取广告组列表失败:', error);
    ElMessage.error('获取广告组列表失败');
  }
};

// 过滤广告组（搜索区域）
const filterAdGroups = (query: string) => {
  if (!query) {
    // 如果搜索关键词为空，显示所有广告组
    displayAdGroups.value = {...adGroups.value};
    return;
  }

  // 在前端进行过滤
  const filtered: Record<number, string[]> = {};
  Object.keys(adGroups.value).forEach(key => {
    const keyNum = parseInt(key);
    const groups = adGroups.value[keyNum];
    const filteredGroups = groups.filter(group => group.toLowerCase().includes(query.toLowerCase()));
    if (filteredGroups.length > 0) {
      filtered[keyNum] = filteredGroups;
    }
  });
  displayAdGroups.value = filtered;
};

// 过滤广告组（表单内）
const filterAdGroupsInForm = (query: string) => {
  if (!query) {
    // 如果搜索关键词为空，显示所有广告组
    displayAdGroups.value = {...adGroups.value};
    return;
  }

  // 在前端进行过滤
  const filtered: Record<number, string[]> = {};
  Object.keys(adGroups.value).forEach(key => {
    const keyNum = parseInt(key);
    const groups = adGroups.value[keyNum];
    const filteredGroups = groups.filter(group => group.toLowerCase().includes(query.toLowerCase()));
    if (filteredGroups.length > 0) {
      filtered[keyNum] = filteredGroups;
    }
  });
  displayAdGroups.value = filtered;
};

// 处理下拉框显示/隐藏事件
const handleSelectVisibleChange = (visible: boolean) => {
  if (visible) {
    // 显示时恢复所有选项
    displayAdGroups.value = {...adGroups.value};
  }
};

// 处理广告组变化
const handleAdGroupChange = (value: string) => {
  // 根据选择的广告组确定告警渠道
  const groups1 = adGroups.value[1] || [];
  const groups2 = adGroups.value[2] || [];

  if (groups1.includes(value)) {
    currentStrategy.value.alertChannels = 'ROUTINE';
  } else if (groups2.includes(value)) {
    currentStrategy.value.alertChannels = 'NEW';
  } else {
    currentStrategy.value.alertChannels = 'ROUTINE'; // 默认值
  }
};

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

// 告警级别标签
const getAlertLevelLabel = (level?: string): string => {
  if (!level) return '无';
  const map: Record<string, string> = {
    'YELLO': '警告',
    'RED': '错误',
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

// 处理状态变更
const handleStatusChange = async (strategy: AdGroupMonitorStrategy) => {
  try {
    await updateStrategy(strategy.id!, {...strategy});
    ElMessage.success(`${strategy.enabled ? '启用' : '禁用'}策略成功`);
  } catch (error) {
    console.error('更新策略状态失败:', error);
    ElMessage.error('更新策略状态失败');
    // 恢复原状态
    strategy.enabled = !strategy.enabled;
  }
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
  currentStrategy.value = {...row};
  // 设置告警渠道
  const groups1 = adGroups.value[1] || [];
  const groups2 = adGroups.value[2] || [];

  if (groups1.includes(row.adGroup)) {
    currentStrategy.value.alertChannels = 'ROUTINE';
  } else if (groups2.includes(row.adGroup)) {
    currentStrategy.value.alertChannels = 'NEW';
  } else {
    currentStrategy.value.alertChannels = 'ROUTINE'; // 默认值
  }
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
      await fetchData();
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
    await fetchData();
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
  fetchAdGroups(); // 获取广告组列表
});
</script>

<style scoped lang="scss">
.strategy-form {
  :deep(.el-form-item__label) {
    font-weight: 500;
  }

  :deep(.el-input-number) {
    width: 100%;
  }
}

.mb-4 {
  margin-bottom: 16px;
}

.mr-1 {
  margin-right: 4px;
}

.full-width {
  width: 100%;
}
</style>
