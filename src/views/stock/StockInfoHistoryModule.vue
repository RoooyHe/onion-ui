<template>
  <div class="stock-info-history-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>库存历史记录</span>
          <div class="button-group">
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
            <el-button
              type="danger"
              @click="deleteSelected"
              :disabled="selectedRows.length === 0"
              style="margin-left: 8px"
            >
              删除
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
              <el-option label="RG" value="RG" />
              <el-option label="CGF" value="CGF" />
            </el-select>
          </el-form-item>
          <el-form-item label="库存等级">
            <el-select
              v-model="searchForm.stockLevel"
              placeholder="请选择库存等级"
              clearable
            >
              <el-option label="高" value="高" />
              <el-option label="中" value="中" />
              <el-option label="低" value="低" />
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
          prop="itemName"
          label="商品名称"
          width="150"
          show-overflow-tooltip
        />
        <el-table-column
          prop="currentQuantity"
          label="当前库存"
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
          prop="stockLevel"
          label="库存等级"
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
          align="center"
        />
        <el-table-column
          prop="purchaseOrderId"
          label="订货单号"
          width="140"
          show-overflow-tooltip
        />
        <el-table-column
          prop="recordDate"
          label="记录日期"
          width="120"
          align="center"
        />
        <el-table-column
          prop="createTime"
          label="创建时间"
          width="180"
          align="center"
        >
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              link
              @click="openDetailDialog(scope.row)"
            >
              详情
            </el-button>
            <el-button
              type="danger"
              size="small"
              link
              @click="deleteRow(scope.row)"
            >
              删除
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

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="库存历史详情" width="900px">
      <el-tabs v-model="activeTab">
        <!-- 基础信息 -->
        <el-tab-pane label="基础信息" name="basic">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="info-item">
                <span class="label">SKU:</span>
                <span class="value">{{ detailData.sku }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">选项ID:</span>
                <span class="value">{{ detailData.vendorItemId }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">商品名称:</span>
                <span class="value">{{ detailData.itemName }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">仓库类型:</span>
                <span class="value">{{ detailData.warehouseType }}</span>
              </div>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 库存数据 -->
        <el-tab-pane label="库存数据" name="inventory">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="info-item">
                <span class="label">当前库存:</span>
                <span class="value">{{ detailData.currentQuantity }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">待入仓库存:</span>
                <span class="value">{{ detailData.waitInCargo }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">订单数量:</span>
                <span class="value">{{ detailData.orderQuantity }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">建议补货量:</span>
                <span class="value">{{ detailData.finalQuantity }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">安全库存:</span>
                <span class="value">{{ detailData.safetyStock }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">补货触发点:</span>
                <span class="value">{{ detailData.reorderPoint }}</span>
              </div>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 预测和率计算 -->
        <el-tab-pane label="预测和计算" name="forecast">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="info-item">
                <span class="label">基础预测:</span>
                <span class="value">{{ formatNumber(detailData.baseForecast) }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">销售预测:</span>
                <span class="value">{{ detailData.salesForecast }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">LT (前置期):</span>
                <span class="value">{{ formatNumber(detailData.lt) }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">缺货率:</span>
                <span class="value">{{ formatNumber(detailData.stockoutRate, 2) }}%</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">体积 (Cube):</span>
                <span class="value">{{ formatNumber(detailData.cube, 4) }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">库存等级:</span>
                <span class="value">
                  <el-tag :type="getStockLevelType(detailData.stockLevel)">
                    {{ detailData.stockLevel }}
                  </el-tag>
                </span>
              </div>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 时间信息 -->
        <el-tab-pane label="时间信息" name="dates">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="info-item">
                <span class="label">可用日期:</span>
                <span class="value">{{ detailData.stockCanUseDate }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">最新到达日期:</span>
                <span class="value">{{ detailData.latestArrivalDate }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">最新订单日期:</span>
                <span class="value">{{ detailData.latestOrderDate }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">记录日期:</span>
                <span class="value">{{ detailData.recordDate }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">创建时间:</span>
                <span class="value">{{ formatDateTime(detailData.createTime) }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">更新时间:</span>
                <span class="value">{{ formatDateTime(detailData.updateTime) }}</span>
              </div>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 订货单信息 -->
        <el-tab-pane label="订货单信息" name="order">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="info-item">
                <span class="label">订货单号:</span>
                <span class="value">{{ detailData.purchaseOrderId }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">库存信息ID:</span>
                <span class="value">{{ detailData.stockInfoId }}</span>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="info-item">
                <span class="label">商品图片:</span>
                <div v-if="detailData.productImg" style="margin-top: 8px">
                  <img
                    :src="detailData.productImg"
                    alt="产品图片"
                    style="max-width: 200px; max-height: 200px; border-radius: 4px"
                  />
                </div>
                <span v-else class="value">无图片</span>
              </div>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  stockInfoHistoryPage,
  stockInfoHistoryDelete,
  stockInfoHistoryBatchDelete,
  stockInfoHistoryExport,
} from "@/api/stock/stockInfoHistory";
import type { StockInfoHistory } from "@/types/stock/stockInfoHistory";

const searchForm = ref({
  sku: "",
  vendorItemId: undefined,
  warehouseType: "",
  stockLevel: "",
});

const tableData = ref<StockInfoHistory[]>([]);
const loading = ref(false);
const selectedRows = ref<StockInfoHistory[]>([]);
const detailDialogVisible = ref(false);
const activeTab = ref("basic");

const detailData = ref<StockInfoHistory>({
  id: "",
  stockInfoId: "",
  sku: "",
  vendorItemId: 0,
  itemName: "",
  stockLevel: "",
  warehouseType: "",
  purchaseOrderId: "",
  recordDate: "",
  createTime: "",
  updateTime: "",
});

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const searchData = async () => {
  loading.value = true;
  try {
    const res = await stockInfoHistoryPage(
      pagination.value.pageNum,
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
    console.error("获取库存历史列表失败", err);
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

const handleSelectionChange = (rows: StockInfoHistory[]) => {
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

const openDetailDialog = (row: StockInfoHistory) => {
  detailData.value = { ...row };
  activeTab.value = "basic";
  detailDialogVisible.value = true;
};

const deleteRow = async (row: StockInfoHistory) => {
  ElMessageBox.confirm(
    "是否删除该记录？删除后无法恢复。",
    "警告",
    {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(async () => {
      loading.value = true;
      try {
        await stockInfoHistoryDelete(row.id);
        ElMessage.success("删除成功");
        searchData();
      } catch (err) {
        console.error("删除失败", err);
        ElMessage.error("删除失败");
      } finally {
        loading.value = false;
      }
    })
    .catch(() => {});
};

const deleteSelected = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请选择至少一条记录");
    return;
  }

  ElMessageBox.confirm(
    `是否删除选中的 ${selectedRows.value.length} 条记录？删除后无法恢复。`,
    "警告",
    {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(async () => {
      loading.value = true;
      try {
        const ids = selectedRows.value.map((row) => row.id);
        await stockInfoHistoryBatchDelete(ids);
        ElMessage.success("删除成功");
        selectedRows.value = [];
        searchData();
      } catch (err) {
        console.error("删除失败", err);
        ElMessage.error("删除失败");
      } finally {
        loading.value = false;
      }
    })
    .catch(() => {});
};

const exportData = async () => {
  try {
    const blob = await stockInfoHistoryExport(
      searchForm.value.sku || undefined,
      searchForm.value.vendorItemId || undefined,
      searchForm.value.warehouseType || undefined,
      searchForm.value.stockLevel || undefined,
    );

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `库存历史数据_${new Date().toISOString().slice(0, 10)}.xlsx`;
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
    case "高":
      return "success";
    case "中":
      return "warning";
    case "低":
      return "danger";
    default:
      return "info";
  }
};

const formatNumber = (value?: number, digits = 2) => {
  if (value === undefined || value === null) return "-";
  return Number(value).toFixed(digits);
};

const formatDateTime = (dateTime?: string) => {
  if (!dateTime) return "-";
  try {
    const date = new Date(dateTime);
    return date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return dateTime;
  }
};

onMounted(() => {
  searchData();
});
</script>

<style scoped>
.stock-info-history-module {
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

.info-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--el-border-color);
  display: flex;
  align-items: flex-start;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item .label {
  font-weight: 500;
  margin-right: 12px;
  min-width: 120px;
  color: var(--el-text-color-primary);
}

.info-item .value {
  color: var(--el-text-color-regular);
  word-break: break-all;
}
</style>
