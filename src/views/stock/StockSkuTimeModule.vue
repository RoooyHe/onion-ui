<template>
  <div class="stock-sku-time-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>SKU时间管理</span>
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
                v-model.number="searchForm.vendorItemId"
                placeholder="请输入项目ID"
                clearable
            />
          </el-form-item>
          <el-form-item label="仓库类型">
            <el-input
                v-model="searchForm.warehouseType"
                placeholder="请输入仓库类型"
                clearable
            />
          </el-form-item>
          <el-form-item label="运输方式">
            <el-input
                v-model="searchForm.transportMode"
                placeholder="请输入运输方式"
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
        <el-table-column type="selection" width="50"/>
        <el-table-column prop="id" label="ID" width="100" show-overflow-tooltip/>
        <el-table-column prop="sku" label="SKU" width="120" show-overflow-tooltip/>
        <el-table-column
            prop="vendorItemId"
            label="项目ID"
            width="100"
            align="center"
        />
        <el-table-column
            prop="productTime"
            label="生产时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="consolidationTime"
            label="整合时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="freightTime"
            label="运费时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="clearanceTime"
            label="清关时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="warehousingTime"
            label="入库时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="launchTime"
            label="发布时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="leadTime"
            label="提前期(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="warehouseType"
            label="仓库类型"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="transportMode"
            label="运输方式"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="chargePerson"
            label="负责人"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column label="操作" width="150" fixed="right">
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
        :title="isCreateMode ? '新增SKU时间' : '编辑SKU时间'"
        width="900px"
        @close="resetForm"
    >
      <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-width="130px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SKU" prop="sku">
              <el-input
                  v-model="formData.sku"
                  placeholder="请输入SKU"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目ID" prop="vendorItemId">
              <el-input-number
                  v-model="formData.vendorItemId"
                  :min="0"
                  style="width: 100%"
                  placeholder="请输入项目ID"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider>时间周期(天)</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生产时间(天)" prop="productTime">
              <el-input-number
                  v-model="formData.productTime"
                  :min="0"
                  style="width: 100%"
                  placeholder="请输入生产时间"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="整合时间(天)" prop="consolidationTime">
              <el-input-number
                  v-model="formData.consolidationTime"
                  :min="0"
                  style="width: 100%"
                  placeholder="请输入整合时间"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运费时间(天)" prop="freightTime">
              <el-input-number
                  v-model="formData.freightTime"
                  :min="0"
                  style="width: 100%"
                  placeholder="请输入运费时间"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="清关时间(天)" prop="clearanceTime">
              <el-input-number
                  v-model="formData.clearanceTime"
                  :min="0"
                  style="width: 100%"
                  placeholder="请输入清关时间"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="入库时间(天)" prop="warehousingTime">
              <el-input-number
                  v-model="formData.warehousingTime"
                  :min="0"
                  style="width: 100%"
                  placeholder="请输入入库时间"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发布时间(天)" prop="launchTime">
              <el-input-number
                  v-model="formData.launchTime"
                  :min="0"
                  style="width: 100%"
                  placeholder="请输入发布时间"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="提前期(天)" prop="leadTime">
              <el-input-number
                  v-model="formData.leadTime"
                  :min="0"
                  style="width: 100%"
                  placeholder="请输入提前期"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仓库类型" prop="warehouseType">
              <el-input
                  v-model="formData.warehouseType"
                  placeholder="请输入仓库类型"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider>其他信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运输方式" prop="transportMode">
              <el-input
                  v-model="formData.transportMode"
                  placeholder="请输入运输方式"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="chargePerson">
              <el-input
                  v-model="formData.chargePerson"
                  placeholder="请输入负责人"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="负责人电话" prop="chargePersonTel">
              <el-input
                  v-model.number="formData.chargePersonTel"
                  placeholder="请输入负责人电话"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from "vue";
import type {FormInstance} from "element-plus";
import {ElMessage, ElMessageBox} from "element-plus";
import {stockSkuTimeCreate, stockSkuTimeDelete, stockSkuTimePage, stockSkuTimeUpdate,} from "@/api/stock/stockSkuTime";
import type {StockSkuTime, StockSkuTimeQueryParams} from "@/types/stock/stockSkuTime";

const formRef = ref<FormInstance>();

const searchForm = ref<StockSkuTimeQueryParams>({
  sku: "",
  vendorItemId: undefined,
  warehouseType: "",
  transportMode: "",
});

const formData = ref<StockSkuTime>({
  id: undefined,
  sku: "",
  vendorItemId: undefined,
  productTime: undefined,
  consolidationTime: undefined,
  freightTime: undefined,
  clearanceTime: undefined,
  warehousingTime: undefined,
  launchTime: undefined,
  leadTime: undefined,
  warehouseType: "",
  chargePerson: "",
  chargePersonTel: undefined,
  transportMode: "",
});

const formRules = ref({
  sku: [{required: true, message: "请输入SKU", trigger: "blur"}],
  vendorItemId: [
    {required: true, message: "请输入项目ID", trigger: "blur"},
  ],
});

const tableData = ref<StockSkuTime[]>([]);
const loading = ref(false);
const selectedRows = ref<StockSkuTime[]>([]);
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
    const res = await stockSkuTimePage(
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
  } catch (error) {
    console.error("获取SKU时间列表失败", error);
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
    warehouseType: "",
    transportMode: "",
  };
  pagination.value.pageNum = 1;
  searchData();
};

const handleSelectionChange = (selection: StockSkuTime[]) => {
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
  resetForm();
  dialogVisible.value = true;
};

const openUpdateDialog = (row?: StockSkuTime) => {
  isCreateMode.value = false;
  if (row) {
    formData.value = {...row};
  } else if (selectedRows.value.length === 1) {
    formData.value = {...selectedRows.value[0]};
  } else {
    ElMessage.warning("请选择一条数据进行编辑");
    return;
  }
  dialogVisible.value = true;
};

const submitForm = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;
    try {
      if (isCreateMode.value) {
        const res = await stockSkuTimeCreate(formData.value);
        if (res) {
          ElMessage.success("新增成功");
          dialogVisible.value = false;
          searchData();
        }
      } else {
        const res = await stockSkuTimeUpdate(formData.value);
        if (res) {
          ElMessage.success("编辑成功");
          dialogVisible.value = false;
          searchData();
        }
      }
    } catch (error) {
      console.error("操作失败", error);
      ElMessage.error("操作失败");
    } finally {
      loading.value = false;
    }
  });
};

const deleteSingle = (row: StockSkuTime) => {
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
          const res = await stockSkuTimeDelete(row.id!);
          if (res) {
            ElMessage.success("删除成功");
            searchData();
          }
        } catch (error) {
          console.error("删除失败", error);
          ElMessage.error("删除失败");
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
            await stockSkuTimeDelete(id as string);
          }
          ElMessage.success("删除成功");
          selectedRows.value = [];
          searchData();
        } catch (error) {
          console.error("删除失败", error);
          ElMessage.error("删除失败");
        } finally {
          loading.value = false;
        }
      })
      .catch(() => {
        ElMessage.info("已取消删除");
      });
};

const resetForm = () => {
  formData.value = {
    id: undefined,
    sku: "",
    vendorItemId: undefined,
    productTime: undefined,
    consolidationTime: undefined,
    freightTime: undefined,
    clearanceTime: undefined,
    warehousingTime: undefined,
    launchTime: undefined,
    leadTime: undefined,
    warehouseType: "",
    chargePerson: "",
    chargePersonTel: undefined,
    transportMode: "",
  };
  formRef.value?.clearValidate();
};

onMounted(() => {
  searchData();
});
</script>

<style scoped>
.stock-sku-time-module {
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