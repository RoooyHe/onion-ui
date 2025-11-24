<template>
  <div class="stock-info-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>库存信息管理</span>
          <div class="button-group">
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
            <el-button
                type="warning"
                @click="openUpdateDialog()"
                :disabled="selectedRows.length !== 1"
                style="margin-left: 8px"
            >
              编辑
            </el-button>
            <el-button
                type="success"
                @click="generatePurchaseOrder"
                :disabled="selectedRows.length === 0"
                style="margin-left: 8px"
            >
              生成订货单
            </el-button>
            <el-button type="info" @click="exportData" style="margin-left: 8px">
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
          <el-form-item label="仓库类型">
            <el-select
                v-model="searchForm.warehouseType"
                placeholder="请选择仓库类型"
                clearable
            >
              <el-option label="RG" value="RG"/>
              <el-option label="CGF" value="CGF"/>
            </el-select>
          </el-form-item>
          <el-form-item label="库存等级">
            <el-select
                v-model="searchForm.stockLevel"
                placeholder="请选择库存等级"
                clearable
            >
              <el-option label="高" value="高"/>
              <el-option label="中" value="中"/>
              <el-option label="低" value="低"/>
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
        <el-table-column type="selection" width="50"/>
        <el-table-column
            prop="sku"
            label="SKU"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="vendorItemId"
            label="选项ID"
            width="110"
            align="center"
        />
        <el-table-column
            prop="itemName"
            label="选项名称"
            width="150"
            show-overflow-tooltip
        />
        <el-table-column
            prop="baseForecast"
            label="平均日销量(加权)"
            width="100"
            align="right"
        >
          <template #default="scope">
            {{
              scope.row.baseForecast
                  ? Number(scope.row.baseForecast).toFixed(2)
                  : "-"
            }}
          </template>
        </el-table-column>
        <el-table-column
            prop="baseForecast"
            label="7日平均销量"
            width="100"
            align="right"
        >
          <template #default="scope">
            {{
              scope.row.sales7Avg
                  ? Number(scope.row.sales7Avg).toFixed(2)
                  : "-"
            }}
          </template>
        </el-table-column>
        <el-table-column
            prop="baseForecast"
            label="14日平均销量"
            width="100"
            align="right"
        >
          <template #default="scope">
            {{
              scope.row.sales14Avg
                  ? Number(scope.row.sales14Avg).toFixed(2)
                  : "-"
            }}
          </template>
        </el-table-column>
        <el-table-column prop="lt" label="补货提前期（LT）" width="100" align="right">
          <template #default="scope">
            {{ scope.row.lt ? Number(scope.row.lt).toFixed(0) : "-" }}
          </template>
        </el-table-column>
        <el-table-column prop="stockCanUseDate" label="库存可用时间" width="110" align="right"/>
        <el-table-column prop="latestOrderDate" label="最晚订货时间" width="110" align="right"/>
        <el-table-column
            prop="safetyStock"
            label="安全库存"
            width="100"
            align="center"
        />
        <el-table-column
            prop="reorderPoint"
            label="补货触发点"
            width="100"
            align="center"
        />
        <el-table-column
            prop="finalQuantity"
            label="建议补货量"
            width="100"
            align="center"
        />
        <el-table-column
            prop="currentQuantity"
            label="当前库存(RG/CGF+马帮)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="waitInCargo"
            label="待入仓库存(RG/CGF+马帮)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="stockLevel"
            label="补货优先级"
            width="100"
            align="center"
        >
          <template #default="scope">
            <el-tag :type="getStockLevelType(scope.row.stockLevel)">
              {{ scope.row.stockLevel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
            prop="warehouseType"
            label="仓库类型"
            width="100"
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
            :page-sizes="[20, 50, 80, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 编辑对话框 -->
    <el-dialog v-model="dialogVisible" title="编辑库存信息" width="600px">
      <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-width="120px"
      >
        <el-form-item label="SKU">
          <el-input v-model="formData.sku" disabled/>
        </el-form-item>

        <el-form-item label="选项ID">
          <el-input v-model.number="formData.vendorItemId" disabled/>
        </el-form-item>

        <el-form-item label="商品名称">
          <el-input v-model="formData.itemName" disabled/>
        </el-form-item>

        <el-form-item label="基础预测" prop="baseForecast">
          <el-input-number
              v-model="formData.baseForecast"
              :precision="2"
              :step="0.01"
              placeholder="请输入基础预测"
              style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="安全库存" prop="safetyStock">
          <el-input-number
              v-model="formData.safetyStock"
              :step="1"
              :min="0"
              placeholder="请输入安全库存"
              style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="再订购点" prop="reorderPoint">
          <el-input-number
              v-model="formData.reorderPoint"
              :step="1"
              :min="0"
              placeholder="请输入再订购点"
              style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="库存等级" prop="stockLevel">
          <el-select
              v-model="formData.stockLevel"
              placeholder="请选择库存等级"
              style="width: 100%"
          >
            <el-option label="高" value="高"/>
            <el-option label="中" value="中"/>
            <el-option label="低" value="低"/>
          </el-select>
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
import {onMounted, ref} from "vue";
import type {FormInstance} from "element-plus";
import {ElMessage} from "element-plus";
import {stockInfoExport, stockInfoGenerateOrder, stockInfoPage, stockInfoUpdate,} from "@/api/stock/stockInfo";
import type {StockInfo} from "@/types/stock/stockInfo";

const formRef = ref<FormInstance>();

const searchForm = ref({
  sku: "",
  vendorItemId: undefined,
  warehouseType: "",
  stockLevel: "",
});

interface StockInfoFormData {
  id?: string;
  sku?: string;
  vendorItemId?: number;
  itemName?: string;
  baseForecast?: number;
  safetyStock?: number;
  reorderPoint?: number;
  stockLevel?: string;
}

const formData = ref<StockInfoFormData>({
  id: undefined,
  sku: "",
  vendorItemId: undefined,
  itemName: "",
  baseForecast: undefined,
  safetyStock: undefined,
  reorderPoint: undefined,
  stockLevel: "",
});

const formRules = {
  baseForecast: [
    {required: false, message: "请输入基础预测", trigger: "blur"},
  ],
  safetyStock: [
    {required: false, message: "请输入安全库存", trigger: "blur"},
  ],
  reorderPoint: [
    {required: false, message: "请输入再订购点", trigger: "blur"},
  ],
  stockLevel: [{required: false, message: "请选择库存等级", trigger: "blur"}],
};

const tableData = ref<StockInfo[]>([]);
const loading = ref(false);
const selectedRows = ref<StockInfo[]>([]);
const dialogVisible = ref(false);

const pagination = ref({
  pageNum: 1,
  pageSize: 20,
  total: 0,
});

const searchData = async () => {
  loading.value = true;
  try {
    const res = await stockInfoPage(
        pagination.value.pageNum - 1,
        pagination.value.pageSize,
        searchForm.value.sku || undefined,
        searchForm.value.vendorItemId || undefined,
        searchForm.value.warehouseType || undefined,
        searchForm.value.stockLevel || undefined,
    );

    if (res && res.data) {
      tableData.value = res.data.content || [];
      pagination.value.total = res.data.totalElements || 0;
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  } catch (err) {
    console.error("获取库存信息列表失败", err);
    ElMessage.error("获取数据失败");
  } finally {
    loading.value = false;
  }
};

const resetSearch = () => {
  searchForm.value = {
    sku: "",
    vendorItemId: undefined,
    warehouseType: "",
    stockLevel: "",
  };
};

const handleSelectionChange = (rows: StockInfo[]) => {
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

const openUpdateDialog = (row?: StockInfo) => {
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
    itemName: row.itemName,
    baseForecast: row.baseForecast,
    safetyStock: row.safetyStock,
    reorderPoint: row.reorderPoint,
    stockLevel: row.stockLevel,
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
        baseForecast: formData.value.baseForecast,
        safetyStock: formData.value.safetyStock,
        reorderPoint: formData.value.reorderPoint,
        stockLevel: formData.value.stockLevel,
      };

      const res = await stockInfoUpdate(updateData);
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

const generatePurchaseOrder = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请选择至少一条记录");
    return;
  }

  loading.value = true;
  try {
    const orders = selectedRows.value.map((row) => ({
      stockInfoId: row.id,
      sku: row.sku,
      vendorItemId: row.vendorItemId,
      itemName: row.itemName,
      productImg: row.productImg,
      baseForecast: row.baseForecast,
      lt: row.lt,
      safetyStock: row.safetyStock,
      reorderPoint: row.reorderPoint,
      currentQuantity: row.currentQuantity,
      waitInCargo: row.waitInCargo,
      orderQuantity: row.orderQuantity,
      finalQuantity: row.finalQuantity,
      salesForecast: row.salesForecast,
      cube: row.cube,
      stockLevel: row.stockLevel,
      warehouseType: row.warehouseType,
      stockoutRate: row.stockoutRate,
      stockCanUseDate: row.stockCanUseDate,
      latestArrivalDate: row.latestArrivalDate,
      latestOrderDate: row.latestOrderDate,
      purchaseOrderId: `PO-${new Date().getTime()}`,
      recordDate: new Date().toISOString().slice(0, 10),
    }));

    for (const order of orders) {
      await stockInfoGenerateOrder(order);
    }

    ElMessage.success(`成功生成 ${orders.length} 张订货单`);
    selectedRows.value = [];
    searchData();
  } catch (err) {
    console.error("生成订货单失败", err);
    ElMessage.error("生成订货单失败");
  } finally {
    loading.value = false;
  }
};

const exportData = async () => {
  try {
    const blob = await stockInfoExport(
        searchForm.value.sku || undefined,
        searchForm.value.vendorItemId || undefined,
        searchForm.value.warehouseType || undefined,
        searchForm.value.stockLevel || undefined,
    );

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `库存信息数据_${new Date().toISOString().slice(0, 10)}.xlsx`;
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

const getStockLevelType = (level?: string) => {
  switch (level) {
    case "HIGH":
      return "danger";
    case "MID":
      return "warning";
    case "LOW":
      return "success";
    default:
      return "info";
  }
};

onMounted(() => {
  searchData();
});
</script>

<style scoped>
.stock-info-module {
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