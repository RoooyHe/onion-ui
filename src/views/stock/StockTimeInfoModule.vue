<template>
  <div class="stock-time-info-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>库存时间信息管理</span>
          <div class="button-group">
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
            <el-button
              type="warning"
              @click="openUpdateDialog()"
              :disabled="selectedRows.length !== 1"
              style="margin-left: 8px"
            >
              编辑状态
            </el-button>
            <el-button
              type="info"
              @click="exportData"
              style="margin-left: 8px"
            >
              导出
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
          <el-form-item label="选项ID">
            <el-input
              v-model.number="searchForm.vendorItemId"
              placeholder="请输入选项ID"
              clearable
            />
          </el-form-item>
          <el-form-item label="阶段">
            <el-select
              v-model="searchForm.phase"
              placeholder="请选择阶段"
              clearable
            >
              <el-option label="计划" value="计划" />
              <el-option label="进行中" value="进行中" />
              <el-option label="已完成" value="已完成" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
            >
              <el-option label="激活" :value="true" />
              <el-option label="停用" :value="false" />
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
        <el-table-column
          prop="sku"
          label="SKU"
          width="120"
          show-overflow-tooltip
        />
        <el-table-column
          prop="vendorItemId"
          label="选项ID"
          width="100"
          align="center"
        />
        <el-table-column
          prop="phase"
          label="阶段"
          width="100"
          align="center"
        />
        <el-table-column
          prop="mainTask"
          label="主要任务"
          width="150"
          show-overflow-tooltip
        />
        <el-table-column
          prop="responsibleParty"
          label="责任方"
          width="120"
          show-overflow-tooltip
        />
        <el-table-column
          prop="plannedDate"
          label="计划日期"
          width="120"
          align="center"
        />
        <el-table-column
          prop="lastDate"
          label="最后日期"
          width="120"
          align="center"
        />
        <el-table-column
          prop="status"
          label="状态"
          width="100"
          align="center"
        >
          <template #default="scope">
            <el-tag :type="scope.row.status ? 'success' : 'danger'">
              {{ scope.row.status ? '激活' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="chargePerson"
          label="负责人"
          width="120"
          show-overflow-tooltip
        />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="openUpdateDialog(scope.row)"
            >
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <div style="margin-bottom: 12px">
          已选择 {{ selectedRows.length }} 条
        </div>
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

    <!-- 编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="编辑状态"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="SKU">
          <el-input
            v-model="formData.sku"
            disabled
          />
        </el-form-item>

        <el-form-item label="选项ID">
          <el-input
            v-model.number="formData.vendorItemId"
            disabled
          />
        </el-form-item>

        <el-form-item label="阶段">
          <el-input
            v-model="formData.phase"
            disabled
          />
        </el-form-item>

        <el-form-item label="主要任务">
          <el-input
            v-model="formData.mainTask"
            disabled
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="formData.status"
            active-text="激活"
            inactive-text="停用"
            :active-value="true"
            :inactive-value="false"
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
import type { FormInstance } from "element-plus";
import { ElMessage } from "element-plus";
import {
  stockTimeInfoPage,
  stockTimeInfoUpdateStatus,
  stockTimeInfoExport,
} from "@/api/stock/stockTimeInfo";
import type { StockTimeInfo } from "@/types/stock/stockTimeInfo";

const formRef = ref<FormInstance>();

const searchForm = ref({
  sku: "",
  vendorItemId: undefined,
  phase: "",
  status: undefined,
});

interface StockTimeInfoFormData {
  id?: string;
  sku?: string;
  vendorItemId?: number;
  phase?: string;
  mainTask?: string;
  status?: boolean;
}

const formData = ref<StockTimeInfoFormData>({
  id: undefined,
  sku: "",
  vendorItemId: undefined,
  phase: "",
  mainTask: "",
  status: true,
});

const formRules = {
  status: [{ required: false, message: "请选择状态", trigger: "blur" }],
};

const tableData = ref<StockTimeInfo[]>([]);
const loading = ref(false);
const selectedRows = ref<StockTimeInfo[]>([]);
const dialogVisible = ref(false);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const searchData = async () => {
  loading.value = true;
  try {
    const res = await stockTimeInfoPage(
      pagination.value.pageNum,
      pagination.value.pageSize,
      searchForm.value.sku || undefined,
      searchForm.value.vendorItemId || undefined,
      searchForm.value.phase || undefined,
      searchForm.value.status,
    );

    if (res && res.data) {
      tableData.value = res.data.content || [];
      pagination.value.total = res.data.totalElements || 0;
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  } catch (err) {
    console.error("获取库存时间信息列表失败", err);
    ElMessage.error("获取数据失败");
  } finally {
    loading.value = false;
  }
};

const resetSearch = () => {
  searchForm.value = {
    sku: "",
    vendorItemId: undefined,
    phase: "",
    status: undefined,
  };
};

const handleSelectionChange = (rows: StockTimeInfo[]) => {
  selectedRows.value = rows;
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

const openUpdateDialog = (row?: StockTimeInfo) => {
  if (!row && selectedRows.value.length === 1) {
    row = selectedRows.value[0];
  }
  if (!row) {
    ElMessage.warning("请选择一条记录进行编辑");
    return;
  }
  formData.value = {
    id: row.id,
    sku: row.sku,
    vendorItemId: row.vendorItemId,
    phase: row.phase,
    mainTask: row.mainTask,
    status: row.status,
  };
  dialogVisible.value = true;
};

const submitForm = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;
    try {
      const updateData = {
        id: formData.value.id!,
        status: formData.value.status,
      };

      const res = await stockTimeInfoUpdateStatus(updateData);
      if (res) {
        ElMessage.success("编辑成功");
        dialogVisible.value = false;
        searchData();
      }
    } catch (err) {
      console.error("编辑失败", err);
      ElMessage.error("编辑失败");
    } finally {
      loading.value = false;
    }
  });
};

const exportData = async () => {
  try {
    const blob = await stockTimeInfoExport(
      searchForm.value.sku || undefined,
      searchForm.value.vendorItemId || undefined,
      searchForm.value.phase || undefined,
      searchForm.value.status,
    );

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `库存时间信息数据_${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    ElMessage.success("导出成功");
  } catch (error) {
    console.error("导出失败", error);
    ElMessage.error("导出失败");
  }
};

onMounted(() => {
  searchData();
});
</script>

<style scoped>
.stock-time-info-module {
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
