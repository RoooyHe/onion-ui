<template>
  <div class="fixed-stock-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>固定库存配置管理</span>
          <div class="button-group">
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
            <el-button
              type="success"
              @click="openCreateDialog"
              style="margin-left: 8px"
            >
              新增
            </el-button>
            <el-button
              type="warning"
              @click="openUpdateDialog"
              :disabled="selectedRows.length !== 1"
              style="margin-left: 8px"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              @click="deleteSelected"
              :disabled="selectedRows.length === 0"
              style="margin-left: 8px"
            >
              删除
            </el-button>
            <el-button
              type="info"
              @click="handleSync"
              :loading="syncLoading"
              style="margin-left: 8px"
            >
              同步库存
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="店铺名称">
            <el-input
              v-model="searchForm.storeName"
              placeholder="请输入店铺名称"
              clearable
            />
          </el-form-item>
          <el-form-item label="库存类型">
            <el-select
              v-model="searchForm.stockType"
              placeholder="请选择库存类型"
              clearable
            >
              <el-option label="FIXED" value="FIXED" />
              <el-option label="CLEARANCE" value="CLEARANCE" />
            </el-select>
          </el-form-item>
          <el-form-item label="启用状态">
            <el-select
              v-model="searchForm.enabled"
              placeholder="请选择启用状态"
              clearable
            >
              <el-option label="启用" :value="true" />
              <el-option label="禁用" :value="false" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <el-table
        :data="tableData"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        row-key="id"
        style="width: 100%; margin-top: 20px"
        max-height="600"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="id" label="ID" width="80" show-overflow-tooltip />
        <el-table-column
          prop="vendorItemId"
          label="商品ID"
          width="150"
          show-overflow-tooltip
        />
        <el-table-column
          prop="storeName"
          label="店铺名称"
          width="150"
          show-overflow-tooltip
        />
        <el-table-column
          prop="fixedQuantity"
          label="库存数量"
          width="120"
          align="right"
        />
        <el-table-column
          prop="stockType"
          label="库存类型"
          width="120"
        >
          <template #default="{ row }">
            <el-tag :type="row.stockType === 'FIXED' ? 'success' : 'warning'">
              {{ row.stockType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="enabled"
          label="启用状态"
          width="120"
          align="center"
        >
          <template #default="{ row }">
            <el-switch
              v-model="row.enabled"
              @change="handleToggle(row)"
              :loading="toggleLoading[row.id || ''] || false"
            />
          </template>
        </el-table-column>
        <el-table-column
          prop="remark"
          label="备注"
          width="200"
          show-overflow-tooltip
        />
        <el-table-column
          prop="createTime"
          label="创建时间"
          width="180"
          show-overflow-tooltip
        />
        <el-table-column
          prop="updateTime"
          label="更新时间"
          width="180"
          show-overflow-tooltip
        />
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="openUpdateDialog(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="deleteSingle(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 统计信息 -->
      <div class="statistics-container">
        <span>共 {{ tableData.length }} 条记录</span>
        <span style="margin-left: 20px">已选择 {{ selectedRows.length }} 条</span>
      </div>
    </el-card>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isCreateMode ? '新增固定库存配置' : '编辑固定库存配置'"
      width="600px"
      @close="resetForm"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="商品ID" prop="vendorItemId">
          <el-input
            v-model="formData.vendorItemId"
            placeholder="请输入商品ID"
            :disabled="!isCreateMode"
          />
        </el-form-item>

        <el-form-item label="店铺名称" prop="storeName">
          <el-input
            v-model="formData.storeName"
            placeholder="请输入店铺名称"
          />
        </el-form-item>

        <el-form-item label="库存数量" prop="fixedQuantity">
          <el-input-number
            v-model="formData.fixedQuantity"
            :min="0"
            style="width: 100%"
            placeholder="请输入库存数量"
          />
        </el-form-item>

        <el-form-item label="库存类型" prop="stockType">
          <el-select
            v-model="formData.stockType"
            placeholder="请选择库存类型"
            style="width: 100%"
          >
            <el-option label="FIXED" value="FIXED" />
            <el-option label="CLEARANCE" value="CLEARANCE" />
          </el-select>
        </el-form-item>

        <el-form-item label="启用状态" prop="enabled">
          <el-switch v-model="formData.enabled" />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="formData.remark"
            type="textarea"
            rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitLoading">
          确认
        </el-button>
      </template>
    </el-dialog>

    <!-- 批量导入对话框 -->
    <el-dialog
      v-model="batchDialogVisible"
      title="批量导入固定库存配置"
      width="700px"
      @close="resetBatchForm"
    >
      <el-form :model="batchFormData" label-width="120px">
        <el-form-item label="配置数据">
          <el-input
            v-model="batchFormData.jsonData"
            type="textarea"
            rows="10"
            placeholder="请粘贴JSON格式的配置数据，每个对象包含: vendorItemId, storeName, fixedQuantity, stockType, enabled, remark"
          />
        </el-form-item>
        <el-form-item>
          <div class="json-template">
            <p>JSON 格式示例：</p>
            <pre>[
  {
    "vendorItemId": "123456",
    "storeName": "店铺1",
    "fixedQuantity": 100,
    "stockType": "FIXED",
    "enabled": true,
    "remark": "备注信息"
  }
]</pre>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="batchDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitBatchForm" :loading="batchSubmitLoading">
          导入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import type { FormInstance } from "element-plus";
import {
  fixedStockList,
  fixedStockAdd,
  fixedStockUpdate,
  fixedStockDelete,
  fixedStockToggle,
  fixedStockBatchAdd,
  fixedStockSync,
} from "@/api/stock/fixedStock";
import type {
  FixedStockConfig,
  FixedStockListQuery,
} from "@/types/stock/fixedStock";

const formRef = ref<FormInstance>();

// 搜索表单
const searchForm = ref<FixedStockListQuery>({
  storeName: "",
  stockType: undefined,
  enabled: undefined,
});

// 编辑表单
const formData = ref<FixedStockConfig>({
  id: undefined,
  vendorItemId: "",
  storeName: "",
  fixedQuantity: 0,
  stockType: "FIXED",
  enabled: true,
  remark: "",
});

// 批量导入表单
const batchFormData = ref({
  jsonData: "",
});

// 表单验证规则
const formRules = {
  vendorItemId: [
    { required: true, message: "请输入商品ID", trigger: "blur" },
  ],
  storeName: [
    { required: true, message: "请输入店铺名称", trigger: "blur" },
  ],
  fixedQuantity: [
    { required: true, message: "请输入库存数量", trigger: "blur" },
  ],
  stockType: [
    { required: true, message: "请选择库存类型", trigger: "change" },
  ],
};

// 状态管理
const tableData = ref<FixedStockConfig[]>([]);
const loading = ref(false);
const submitLoading = ref(false);
const syncLoading = ref(false);
const batchSubmitLoading = ref(false);
const selectedRows = ref<FixedStockConfig[]>([]);
const dialogVisible = ref(false);
const batchDialogVisible = ref(false);
const isCreateMode = ref(true);
const toggleLoading = reactive<Record<string, boolean>>({});

// 加载数据
const searchData = async () => {
  loading.value = true;
  try {
    const res = await fixedStockList({
      storeName: searchForm.value.storeName || undefined,
      stockType: searchForm.value.stockType || undefined,
      enabled: searchForm.value.enabled,
    });

    if (res && res.data) {
      tableData.value = res.data;
    } else {
      tableData.value = [];
    }
  } catch (err) {
    console.error("获取固定库存配置列表失败", err);
    ElMessage.error("获取列表失败");
    tableData.value = [];
  } finally {
    loading.value = false;
  }
};

// 重置搜索
const resetSearch = () => {
  searchForm.value = {
    storeName: "",
    stockType: undefined,
    enabled: undefined,
  };
  searchData();
};

// 选择变化
const handleSelectionChange = (selection: FixedStockConfig[]) => {
  selectedRows.value = selection;
};

// 打开创建对话框
const openCreateDialog = () => {
  isCreateMode.value = true;
  formData.value = {
    id: undefined,
    vendorItemId: "",
    storeName: "",
    fixedQuantity: 0,
    stockType: "FIXED",
    enabled: true,
    remark: "",
  };
  formRef.value?.clearValidate();
  dialogVisible.value = true;
};

// 打开编辑对话框
const openUpdateDialog = (row?: FixedStockConfig) => {
  isCreateMode.value = false;
  if (row) {
    formData.value = { ...row };
  } else if (selectedRows.value.length === 1) {
    formData.value = { ...selectedRows.value[0] };
  } else {
    ElMessage.warning("请选择一条记录进行编辑");
    return;
  }
  formRef.value?.clearValidate();
  dialogVisible.value = true;
};

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    submitLoading.value = true;
    try {
      if (isCreateMode.value) {
        await fixedStockAdd(formData.value);
        ElMessage.success("新增成功");
      } else {
        if (!formData.value.id) {
          ElMessage.error("缺少ID信息");
          return;
        }
        await fixedStockUpdate(formData.value.id, formData.value);
        ElMessage.success("编辑成功");
      }
      dialogVisible.value = false;
      searchData();
    } catch (err) {
      console.error("操作失败", err);
      ElMessage.error("操作失败");
    } finally {
      submitLoading.value = false;
    }
  });
};

// 删除单条
const deleteSingle = (row: FixedStockConfig) => {
  if (!row.id) {
    ElMessage.warning("缺少ID信息");
    return;
  }

  ElMessageBox.confirm(
    `确认删除 "${row.vendorItemId}" 吗?`,
    "删除提示",
    {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning",
    }
  )
    .then(async () => {
      loading.value = true;
      try {
        await fixedStockDelete(row.id!);
        ElMessage.success("删除成功");
        searchData();
      } catch (error) {
        ElMessage.error("删除失败");
        console.error("删除失败:", error);
      } finally {
        loading.value = false;
      }
    })
    .catch(() => {
      ElMessage.info("已取消删除");
    });
};

// 删除多条
const deleteSelected = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请先选择要删除的记录");
    return;
  }

  ElMessageBox.confirm(
    `确认删除选中的 ${selectedRows.value.length} 条记录吗?`,
    "删除提示",
    {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning",
    }
  )
    .then(async () => {
      loading.value = true;
      try {
        const ids = selectedRows.value
          .map((row) => row.id)
          .filter(Boolean) as string[];
        for (const id of ids) {
          await fixedStockDelete(id);
        }
        ElMessage.success("删除成功");
        selectedRows.value = [];
        searchData();
      } catch (error) {
        ElMessage.error("删除失败");
        console.error("删除失败:", error);
      } finally {
        loading.value = false;
      }
    })
    .catch(() => {
      ElMessage.info("已取消删除");
    });
};

// 切换启用状态
const handleToggle = async (row: FixedStockConfig) => {
  if (!row.id) {
    ElMessage.warning("缺少ID信息");
    return;
  }

  const rowId = row.id;
  toggleLoading[rowId] = true;

  try {
    await fixedStockToggle(rowId, row.enabled || false);
    ElMessage.success(
      `${row.enabled ? "启用" : "禁用"}成功`
    );
  } catch (error) {
    ElMessage.error("操作失败");
    row.enabled = !row.enabled;
    console.error("切换状态失败:", error);
  } finally {
    toggleLoading[rowId] = false;
  }
};

// 同步库存
const handleSync = async () => {
  ElMessageBox.confirm(
    "确认要同步固定库存吗？",
    "提示",
    {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "info",
    }
  )
    .then(async () => {
      syncLoading.value = true;
      try {
        const res = await fixedStockSync();
        ElMessage.success(res.data || "同步成功");
        searchData();
      } catch (error) {
        ElMessage.error("同步失败");
        console.error("同步失败:", error);
      } finally {
        syncLoading.value = false;
      }
    })
    .catch(() => {
      ElMessage.info("已取消同步");
    });
};

// 打开批量导入对话框
const openBatchDialog = () => {
  batchFormData.value.jsonData = "";
  batchDialogVisible.value = true;
};

// 提交批量导入
const submitBatchForm = async () => {
  try {
    const dataList = JSON.parse(batchFormData.value.jsonData);

    if (!Array.isArray(dataList)) {
      ElMessage.error("JSON 格式必须是数组");
      return;
    }

    if (dataList.length === 0) {
      ElMessage.error("至少需要导入一条数据");
      return;
    }

    batchSubmitLoading.value = true;
    const res = await fixedStockBatchAdd(dataList);
    ElMessage.success(`成功导入 ${res.data} 条数据`);
    batchDialogVisible.value = false;
    searchData();
  } catch (error: any) {
    if (error instanceof SyntaxError) {
      ElMessage.error("JSON 格式错误，请检查");
    } else {
      ElMessage.error("导入失败");
      console.error("导入失败:", error);
    }
  } finally {
    batchSubmitLoading.value = false;
  }
};

// 重置表单
const resetForm = () => {
  formRef.value?.clearValidate();
  formData.value = {
    id: undefined,
    vendorItemId: "",
    storeName: "",
    fixedQuantity: 0,
    stockType: "FIXED",
    enabled: true,
    remark: "",
  };
};

// 重置批量表单
const resetBatchForm = () => {
  batchFormData.value.jsonData = "";
};

// 初始化
onMounted(() => {
  searchData();
});
</script>

<style scoped>
.fixed-stock-module {
  padding: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.button-group {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.search-form {
  background: var(--el-bg-color-overlay);
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.statistics-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-top: 16px;
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.json-template {
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  padding: 12px;
  font-size: 12px;
  overflow-x: auto;
}

.json-template pre {
  margin: 0;
  font-family: "Courier New", monospace;
  color: var(--el-text-color-regular);
}

.json-template p {
  margin: 0 0 8px 0;
  font-weight: 500;
}
</style>
