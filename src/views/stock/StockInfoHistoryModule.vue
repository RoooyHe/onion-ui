<template>
  <div class="stock-info-history-module">
    <!-- 搜索和操作卡片 -->
    <el-card class="mb-4">
      <template #header>
        <div class="card-header">
          <span>库存历史记录</span>
          <div class="button-group">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
            <el-button
                :disabled="selectedRows.length === 0"
                style="margin-left: 8px"
                type="danger"
                @click="deleteSelected"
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
                clearable
                placeholder="请输入SKU"
            />
          </el-form-item>
          <el-form-item label="选项ID">
            <el-input
                v-model.number="searchForm.vendorItemId"
                clearable
                placeholder="请输入选项ID"
            />
          </el-form-item>
          <el-form-item label="仓库类型">
            <el-select
                v-model="searchForm.warehouseType"
                clearable
                placeholder="请选择仓库类型"
            >
              <el-option label="RG" value="RG"/>
              <el-option label="CGF" value="CGF"/>
            </el-select>
          </el-form-item>
          <el-form-item label="库存等级">
            <el-select
                v-model="searchForm.stockLevel"
                clearable
                placeholder="请选择库存等级"
            >
              <el-option label="高" value="HIGH"/>
              <el-option label="中" value="MID"/>
              <el-option label="低" value="LOW"/>
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <el-table
          v-loading="loading"
          :data="tableData"
          :row-class-name="getRowClassName"
          max-height="600"
          row-key="id"
          style="width: 100%; margin-top: 20px"
          @selection-change="handleSelectionChange"
          @row-click="handleRowClick"
      >
        <el-table-column type="selection" width="50"/>
        <el-table-column
            label="SKU"
            prop="sku"
            show-overflow-tooltip
            width="120"
        />
        <el-table-column
            align="center"
            label="选项ID"
            prop="vendorItemId"
            width="110"
        />
        <el-table-column
            label="选项名称"
            prop="itemName"
            show-overflow-tooltip
            width="150"
        />
        <el-table-column
            align="center"
            label="当前库存"
            prop="currentQuantity"
            width="100"
        />
        <el-table-column
            align="center"
            label="最终补货量"
            prop="finalQuantity"
            width="100"
        />
        <el-table-column
            align="center"
            label="库存等级"
            prop="stockLevel"
            width="100"
        >
          <template #default="scope">
            <el-tag :type="getStockLevelType(scope.row.stockLevel)">
              {{ scope.row.stockLevel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
            align="center"
            label="仓库类型"
            prop="warehouseType"
            width="100"
        />
        <el-table-column
            label="订货单号"
            prop="purchaseOrderId"
            show-overflow-tooltip
            width="140"
        />
        <el-table-column
            align="center"
            label="记录日期"
            prop="recordDate"
            width="120"
        />
        <el-table-column
            align="center"
            label="创建时间"
            prop="createTime"
            width="180"
        >
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column fixed="right" label="操作" width="80">
          <template #default="scope">
            <el-button
                link
                size="small"
                type="primary"
                @click.stop="openDetailPanel(scope.row)"
            >
              详情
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

    <!-- 详情面板 - 时间计划信息 -->
    <el-card v-if="selectedDetail" class="detail-panel">
      <template #header>
        <div class="detail-header">
          <span>{{ selectedDetail.sku }} - {{ selectedDetail.itemName }}</span>
          <el-button type="text" @click="closeDetailPanel">关闭</el-button>
        </div>
      </template>

      <div class="time-info-container">
        <div
            v-for="(timeInfo) in selectedDetail.timeInfoList"
            :key="timeInfo.id"
            class="time-info-card"
        >
          <div class="time-info-header">
            <span class="phase-badge">{{ timeInfo.phase }}</span>
            <div class="header-actions">
              <el-tag
                  :type="timeInfo.status ? 'success' : 'danger'"
                  size="small"
              >
                {{ timeInfo.status ? '完成' : '未开始' }}
              </el-tag>
              <el-button
                  :disabled="timeInfo.status === true"
                  :type="timeInfo.status ? 'success' : 'success'"
                  size="small"
                  @click="toggleTimeInfoStatus(timeInfo)"
              >
                {{ timeInfo.status ? '完成' : '完成' }}
              </el-button>
            </div>
          </div>

          <el-row :gutter="20" class="time-info-content">
            <el-col :span="12">
              <div class="time-item">
                <span class="label">主要任务:</span>
                <span class="value">{{ timeInfo.mainTask }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="time-item">
                <span class="label">责任方:</span>
                <span class="value">{{ timeInfo.responsibleParty }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="time-item">
                <span class="label">计划日期:</span>
                <span class="value">{{ timeInfo.plannedDate }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="time-item">
                <span class="label">最后日期:</span>
                <span class="value">{{ timeInfo.lastDate }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="time-item">
                <span class="label">负责人:</span>
                <span class="value">{{ timeInfo.chargePerson }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="time-item">
                <span class="label">负责人电话:</span>
                <span class="value">{{ timeInfo.chargePersonTel }}</span>
              </div>
            </el-col>
            <el-col v-if="timeInfo.des" :span="24">
              <div class="time-item">
                <span class="label">描述:</span>
                <span class="value">{{ timeInfo.des }}</span>
              </div>
            </el-col>
          </el-row>
        </div>

        <el-empty
            v-if="!selectedDetail.timeInfoList || selectedDetail.timeInfoList.length === 0"
            description="暂无时间信息"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from "vue";
import {ElMessage, ElMessageBox} from "element-plus";
import {stockInfoHistoryBatchDelete, stockInfoHistoryExport, stockInfoHistoryPage,} from "@/api/stock/stockInfoHistory";
import {stockTimeInfoUpdateStatus} from "@/api/stock/stockTimeInfo";
import type {StockInfoHistory} from "@/types/stock/stockInfoHistory";

const searchForm = ref({
  sku: "",
  vendorItemId: undefined,
  warehouseType: "",
  stockLevel: "",
});

const tableData = ref<StockInfoHistory[]>([]);
const loading = ref(false);
const selectedRows = ref<StockInfoHistory[]>([]);
const selectedDetail = ref<StockInfoHistory | null>(null);
const updatingTimeInfoId = ref<string | null>(null);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const handleSearch = () => {
  pagination.value.pageNum = 1;
  searchData();
};

const searchData = async () => {
  loading.value = true;
  try {
    const res = await stockInfoHistoryPage(
        Math.max(pagination.value.pageNum - 1, 0),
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
  pagination.value.pageNum = 1;
  searchData();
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

const openDetailPanel = (row: StockInfoHistory) => {
  selectedDetail.value = JSON.parse(JSON.stringify(row));
};

const closeDetailPanel = () => {
  selectedDetail.value = null;
};

const handleRowClick = (row: StockInfoHistory) => {
  openDetailPanel(row);
};

const getRowClassName = ({row}: { row: StockInfoHistory }) => {
  return selectedDetail.value?.id === row.id ? "highlight-row" : "";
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
      .catch(() => {
      });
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
    case "LOW":
      return "success";
    case "MID":
      return "warning";
    case "HIGH":
      return "danger";
    default:
      return "info";
  }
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

const toggleTimeInfoStatus = async (timeInfo: any) => {
  if (updatingTimeInfoId.value === timeInfo.id) return;

  updatingTimeInfoId.value = timeInfo.id;
  const newStatus = !timeInfo.status;
  const statusText = newStatus ? "完成" : "未开始";

  try {
    await stockTimeInfoUpdateStatus({
      id: timeInfo.id,
      status: newStatus,
    });

    timeInfo.status = newStatus;
    ElMessage.success(`状态已${statusText}`);
  } catch (err) {
    console.error(`${statusText}失败`, err);
    ElMessage.error(`${statusText}失败`);
  } finally {
    updatingTimeInfoId.value = null;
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

.mb-4 {
  margin-bottom: 16px;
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

.detail-panel {
  margin-top: 20px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.time-info-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.time-info-card {
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  padding: 16px;
  background: var(--el-bg-color-overlay);
}

.time-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--el-border-color);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.phase-badge {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  padding: 4px 12px;
  border-radius: 4px;
}

.time-info-content {
  margin-top: 12px;
}

.time-item {
  padding: 8px 0;
  display: flex;
  align-items: flex-start;
}

.time-item .label {
  font-weight: 500;
  margin-right: 12px;
  min-width: 100px;
  color: var(--el-text-color-primary);
  flex-shrink: 0;
}

.time-item .value {
  color: var(--el-text-color-regular);
  word-break: break-all;
  flex: 1;
}

:deep(.highlight-row) {
  background-color: var(--el-color-primary-light-9) !important;
}
</style>