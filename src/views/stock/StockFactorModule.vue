<template>
  <div class="stock-factor-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>库存因子管理</span>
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
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="SKU">
            <el-input
              v-model="searchForm.sku"
              placeholder="请输入SKU"
              clearable
            />
          </el-form-item>
          <el-form-item label="项目ID">
            <el-input
              v-model="searchForm.vendorItemId"
              placeholder="请输入项目ID"
              clearable
            />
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
        <el-table-column prop="sku" label="SKU" width="150" show-overflow-tooltip />
        <el-table-column
          prop="vendorItemId"
          label="项目ID"
          width="120"
          align="right"
        />
        <el-table-column
          prop="zValue"
          label="Z值"
          width="120"
          align="right"
        />
        <el-table-column
          prop="ufValue"
          label="UF值"
          width="120"
          align="right"
        />
        <el-table-column
          prop="rValue"
          label="R值"
          width="120"
          align="right"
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
        <el-table-column label="操作" width="120" fixed="right">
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

      <!-- 分页 -->
      <div class="pagination-container">
        <div style="margin-bottom: 12px">已选择 {{ selectedRows.length }} 条</div>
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
    </el-card>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isCreateMode ? '新增库存因子' : '编辑库存因子'"
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="SKU" prop="sku">
          <el-input
            v-model="formData.sku"
            placeholder="请输入SKU"
          />
        </el-form-item>

        <el-form-item label="项目ID" prop="vendorItemId">
          <el-input-number
            v-model="formData.vendorItemId"
            :min="0"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="Z值" prop="zValue">
          <el-input-number
            v-model="formData.zValue"
            :precision="4"
            :min="0"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="UF值" prop="ufValue">
          <el-input-number
            v-model="formData.ufValue"
            :precision="4"
            :min="0"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="R值" prop="rValue">
          <el-input-number
            v-model="formData.rValue"
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import type { FormInstance } from "element-plus";
import {
  stockFactorPage,
  stockFactorCreate,
  stockFactorUpdate,
  stockFactorDelete,
} from "@/api/stock/stockFactor";
import type { StockFactor, StockFactorQueryParams } from "@/types/stock/stockFactor";

const formRef = ref<FormInstance>();

const searchForm = ref<StockFactorQueryParams>({
  sku: "",
  vendorItemId: undefined,
});

const formData = ref<StockFactor>({
  id: undefined,
  sku: "",
  vendorItemId: undefined,
  zValue: undefined,
  ufValue: undefined,
  rValue: undefined,
});

const formRules = {
  sku: [{ required: true, message: "请输入SKU", trigger: "blur" }],
};

const tableData = ref<StockFactor[]>([]);
const loading = ref(false);
const selectedRows = ref<StockFactor[]>([]);
const dialogVisible = ref(false);
const isCreateMode = ref(true);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const searchData = async () => {
  loading.value = true;
  try {
    const res = await stockFactorPage(
      pagination.value.pageNum,
      pagination.value.pageSize
    );

    if (res && res.data) {
      tableData.value = res.data.content || [];
      pagination.value.total = res.data.totalElements || 0;
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  } catch (err) {
    console.error("获取库存因子列表失败", err);
    ElMessage.error("获取列表失败");
    tableData.value = [];
    pagination.value.total = 0;
  } finally {
    loading.value = false;
  }
};

const resetSearch = () => {
  searchForm.value = {
    sku: "",
    vendorItemId: undefined,
  };
  pagination.value.pageNum = 1;
  searchData();
};

const handleSelectionChange = (selection: StockFactor[]) => {
  selectedRows.value = selection;
};

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size;
  pagination.value.pageNum = 1;
  searchData();
};

const handleCurrentChange = (page: number) => {
  pagination.value.pageNum = page;
  searchData();
};

const openCreateDialog = () => {
  isCreateMode.value = true;
  formData.value = {
    id: undefined,
    sku: "",
    vendorItemId: undefined,
    zValue: undefined,
    ufValue: undefined,
    rValue: undefined,
  };
  formRef.value?.clearValidate();
  dialogVisible.value = true;
};

const openUpdateDialog = (row?: StockFactor) => {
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

const submitForm = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;
    try {
      if (isCreateMode.value) {
        const res = await stockFactorCreate(formData.value);
        if (res) {
          ElMessage.success("新增成功");
          dialogVisible.value = false;
          searchData();
        }
      } else {
        const res = await stockFactorUpdate(formData.value);
        if (res) {
          ElMessage.success("编辑成功");
          dialogVisible.value = false;
          searchData();
        }
      }
    } catch (err) {
      console.error("操作失败", err);
      ElMessage.error("操作失败");
    } finally {
      loading.value = false;
    }
  });
};

const deleteSingle = (row: StockFactor) => {
  if (!row.id) {
    ElMessage.warning("缺少ID信息");
    return;
  }

  ElMessageBox.confirm(
    `确认删除 "${row.sku}" 吗?`,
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
        const response = await stockFactorDelete(row.id!);
        if (response && (response as any).success !== false) {
          ElMessage.success("删除成功");
          searchData();
        } else {
          ElMessage.error((response as any).message || "删除失败");
        }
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
        const ids = selectedRows.value.map((row) => row.id).filter(Boolean);
        for (const id of ids) {
          await stockFactorDelete(id as string);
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

onMounted(() => {
  searchData();
});
</script>

<style scoped>
.stock-factor-module {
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
}

.search-form {
  background: var(--el-bg-color-overlay);
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.pagination-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-top: 16px;
  gap: 12px;
}
</style>
