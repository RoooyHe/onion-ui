<template>
  <div class="platform-promotion-timeline">
    <div class="header">
      <h2>平台推广时间线</h2>
      <el-button type="primary" @click="handleAdd">新增推广</el-button>
    </div>

    <div class="timeline-filters">
      <el-form :model="queryParams" inline>
        <el-form-item label="店铺">
          <el-select
            v-model="queryParams.vendorId"
            placeholder="请选择店铺"
            clearable
          >
            <el-option
              v-for="option in vendorOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="商品ID">
          <el-input v-model="queryParams.vendorItemId" placeholder="商品ID" />
        </el-form-item>
        <el-form-item label="甘特图时间范围">
          <el-date-picker
            v-model="ganttDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="onGanttDateRangeChange"
            style="width: 280px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">搜索</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 钉钉风格甘特图 -->
    <div class="dingtalk-gantt" v-if="promotions.length > 0">
      <!-- 控制栏 -->
      <!-- 甘特图导航栏 -->
      <div class="gantt-navbar">
        <div class="navbar-left">
          <span class="date-range-text">
            显示: {{ currentStartDate.format("YYYY-MM-DD") }} 至
            {{ currentEndDate.format("YYYY-MM-DD") }}
          </span>
        </div>
        <div class="navbar-right">
          <span class="scroll-hint"
            >💡 向左/右滑动甘特图或修改筛选框日期范围</span
          >
        </div>
      </div>

      <!-- 甘特图水平滑动区域 -->
      <div class="gantt-scroll-container">
        <div class="gantt-main">
          <!-- 左侧表格区域 -->
          <div class="gantt-table-section">
            <div class="table-header">
              <div class="table-cell header-cell">推广名称</div>
              <div class="table-cell header-cell">店铺</div>
              <div class="table-cell header-cell">开始时间</div>
              <div class="table-cell header-cell">结束时间</div>
            </div>
            <div class="table-body">
              <div
                class="table-row"
                v-for="promotion in promotions"
                :key="promotion.id"
                :class="{ 'row-hover': true }"
                @click="handleViewDetail(promotion)"
              >
                <div class="table-cell" :title="promotion.promotionName">
                  {{ promotion.promotionName }}
                </div>
                <div class="table-cell" :title="promotion.shopName">
                  {{ promotion.shopName }}
                </div>
                <div class="table-cell">
                  {{ formatTableDate(promotion.promotionStartTime) }}
                </div>
                <div class="table-cell">
                  {{ formatTableDate(promotion.promotionEndTime) }}
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧甘特图区域 -->
          <div class="gantt-chart-section">
            <!-- 日期头 -->
            <div class="chart-header">
              <div class="chart-time-scale">
                <div
                  v-for="date in displayDateRange"
                  :key="date"
                  class="time-unit"
                >
                  <div class="date-label">{{ date }}</div>
                </div>
              </div>
            </div>

            <!-- 甘特图体 -->
            <div class="chart-body">
              <div
                class="chart-row"
                v-for="promotion in promotions"
                :key="promotion.id"
              >
                <div class="row-grid-bg">
                  <div
                    v-for="i in displayDateRange.length"
                    :key="`grid-${i}`"
                    class="grid-cell"
                  ></div>
                </div>
                <div class="row-bars">
                  <div
                    :class="['gantt-bar', getGanttBarStyle(promotion).class]"
                    :style="{
                      left: getGanttBarStyle(promotion).left,
                      width: getGanttBarStyle(promotion).width,
                    }"
                    @click="handleViewDetail(promotion)"
                    :title="promotion.promotionName"
                  >
                    <span class="bar-text">{{ promotion.promotionName }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="no-data">
      <el-empty description="暂无推广数据" />
    </div>

    <!-- Pagination -->
    <div class="pagination" v-if="pagination.total > 0">
      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>

    <!-- Detail Dialog -->
    <el-dialog v-model="detailDialogVisible" title="推广详情" width="600px">
      <div class="detail-content" v-if="selectedPromotion">
        <el-descriptions v-if="selectedPromotion" :column="1" border>
          <el-descriptions-item label="推广名称">
            {{ (selectedPromotion as PlatformPromotion).promotionName }}
          </el-descriptions-item>
          <el-descriptions-item label="店铺名称">
            {{ (selectedPromotion as PlatformPromotion).shopName }}
          </el-descriptions-item>
          <el-descriptions-item label="商品名称">
            {{ (selectedPromotion as PlatformPromotion).sellerProductName }}
          </el-descriptions-item>
          <el-descriptions-item label="商品项">
            {{ (selectedPromotion as PlatformPromotion).itemName }}
          </el-descriptions-item>
          <el-descriptions-item label="市场建议零售价">
            ¥{{ (selectedPromotion as PlatformPromotion).msrp }}
          </el-descriptions-item>
          <el-descriptions-item label="平均销售价格">
            ¥{{ (selectedPromotion as PlatformPromotion).asp }}
          </el-descriptions-item>
          <el-descriptions-item label="促销价格">
            <el-tag type="danger" size="large"
              >¥{{
                (selectedPromotion as PlatformPromotion).promotionPrice
              }}</el-tag
            >
          </el-descriptions-item>
          <el-descriptions-item label="库存量">
            {{ (selectedPromotion as PlatformPromotion).stockQuantity }}
          </el-descriptions-item>
          <el-descriptions-item label="促销期间">
            {{ (selectedPromotion as PlatformPromotion).promotionStartTime }} 至
            {{ (selectedPromotion as PlatformPromotion).promotionEndTime }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ (selectedPromotion as PlatformPromotion).createTime }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            v-if="selectedPromotion"
            type="primary"
            @click="handleEdit(selectedPromotion as PlatformPromotion)"
            >编辑</el-button
          >
          <el-button
            v-if="selectedPromotion"
            type="danger"
            @click="handleDelete((selectedPromotion as PlatformPromotion).id)"
            >删除</el-button
          >
        </span>
      </template>
    </el-dialog>

    <!-- Add/Edit Form Dialog -->
    <el-dialog
      v-model="formDialogVisible"
      :title="isEdit ? '编辑推广' : '新增推广'"
      width="600px"
      :before-close="closeDialog"
    >
      <el-form
        :model="currentPromotion"
        :rules="rules"
        ref="promotionFormRef"
        label-width="120px"
      >
        <el-form-item label="推广名称" prop="promotionName">
          <el-input
            v-model="currentPromotion.promotionName"
            placeholder="请输入推广名称"
          />
        </el-form-item>
        <el-form-item label="店铺" prop="vendorId">
          <el-select
            v-model="currentPromotion.vendorId"
            placeholder="请选择店铺"
            style="width: 100%"
          >
            <el-option
              v-for="option in vendorOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="选项ID" prop="vendorItemId">
          <el-input-number
            v-model="currentPromotion.vendorItemId"
            :min="0"
            placeholder="请输入选项ID"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="市场建议零售价" prop="msrp">
          <el-input-number
            v-model="currentPromotion.msrp"
            :precision="2"
            :min="0"
            placeholder="请输入市场建议零售价"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="平均销售价格" prop="asp">
          <el-input-number
            v-model="currentPromotion.asp"
            :precision="2"
            :min="0"
            placeholder="请输入平均销售价格"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="促销价格" prop="promotionPrice">
          <el-input-number
            v-model="currentPromotion.promotionPrice"
            :precision="2"
            :min="0"
            placeholder="请输入促销价格"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="库存量" prop="stockQuantity">
          <el-input-number
            v-model="currentPromotion.stockQuantity"
            :min="0"
            placeholder="请输入库存量"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="促销开始时间" prop="promotionStartTime">
          <el-date-picker
            v-model="currentPromotion.promotionStartTime"
            type="datetime"
            placeholder="选择促销开始时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="促销结束时间" prop="promotionEndTime">
          <el-date-picker
            v-model="currentPromotion.promotionEndTime"
            type="datetime"
            placeholder="选择促销结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeDialog">取消</el-button>
          <el-button type="primary" @click="submitForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed, watch } from "vue";
import {
  createPlatformPromotion,
  deletePlatformPromotion,
  platformPromotionPage,
  updatePlatformPromotion,
} from "@/api/ad/platformPromotion";
import type {
  PlatformPromotion,
  PlatformPromotionPageQuery,
} from "@/types/ad/PlatformPromotion";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";

// Query parameters
const queryParams = ref<PlatformPromotionPageQuery>({
  vendorId: "",
  vendorItemId: "",
  promotionStartTime: "",
  promotionEndTime: "",
});

// Pagination
const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0,
});

// Promotions data
const promotions = ref<PlatformPromotion[]>([]);

// UI state
const hoveredRowIndex = ref(-1);

// Detail dialog
const detailDialogVisible = ref(false);
const selectedPromotion = ref<PlatformPromotion | null>(null);

// Form dialog
const formDialogVisible = ref(false);
const isEdit = ref(false);
const currentPromotion = ref<PlatformPromotion>({
  id: "",
  promotionName: "",
  vendorId: "",
  vendorItemId: 0,
  shopName: "",
  sellerProductName: "",
  itemName: "",
  msrp: 0,
  asp: 0,
  promotionPrice: 0,
  stockQuantity: 0,
  promotionStartTime: "",
  promotionEndTime: "",
  createTime: "",
  updateTime: "",
  deleteTime: "",
});

// Form validation rules
const rules: any = {
  promotionName: [
    { required: true, message: "请输入推广名称", trigger: "blur" },
  ],
  vendorId: [{ required: true, message: "请选择供应商ID", trigger: "change" }],
  vendorItemId: [
    { required: true, message: "请输入供应商商品ID", trigger: "blur" },
    { type: "number", message: "供应商商品ID必须为数字", trigger: "blur" },
  ],
  msrp: [
    { required: true, message: "请输入市场建议零售价", trigger: "blur" },
    { type: "number", message: "价格必须为数字", trigger: "blur" },
  ],
  asp: [
    { required: true, message: "请输入平均销售价格", trigger: "blur" },
    { type: "number", message: "价格必须为数字", trigger: "blur" },
  ],
  promotionPrice: [
    { required: true, message: "请输入促销价格", trigger: "blur" },
    { type: "number", message: "价格必须为数字", trigger: "blur" },
  ],
  stockQuantity: [
    { required: true, message: "请输入库存量", trigger: "blur" },
    { type: "number", message: "库存量必须为数字", trigger: "blur" },
  ],
  promotionStartTime: [
    { required: true, message: "请选择促销开始时间", trigger: "change" },
  ],
  promotionEndTime: [
    { required: true, message: "请选择促销结束时间", trigger: "change" },
  ],
};

// Form reference
const promotionFormRef = ref();

// Vendor options
const vendorOptions = ref([
  { label: "MAIJIN", value: "C00556181" },
  { label: "AOZE", value: "C01080988" },
  { label: "haofang", value: "C00484556" },
  { label: "A", value: "A01165005" },
]);

// 甘特图配置
const DAYS_VISIBLE = 15; // 显示15天的时间轴

// 计算初始日期范围（当天前后15天）
const getInitialDateRange = () => {
  const today = dayjs();
  const startDate = today.subtract(7, "day"); // 前7天
  const endDate = today.add(7, "day"); // 后7天
  return { startDate, endDate };
};

const { startDate: initialStartDate, endDate: initialEndDate } =
  getInitialDateRange();

// 甘特图日期范围（用于筛选框回显）
const ganttDateRange = ref<[string, string]>([
  initialStartDate.format("YYYY-MM-DD"),
  initialEndDate.format("YYYY-MM-DD"),
]);

// 当前显示的日期范围偏移
const dateRangeOffset = ref(0);

// 处理甘特图日期范围变化
const onGanttDateRangeChange = (dates: [string, string] | null) => {
  if (!dates || dates.length !== 2) return;

  const startDate = dayjs(dates[0]);

  // 更新初始日期范围
  const offset = startDate.diff(initialStartDate, "day");
  dateRangeOffset.value = Math.max(0, offset);
};

// Fetch promotions data
const fetchPromotions = async () => {
  try {
    const params = {
      ...queryParams.value,
      page: pagination.value.currentPage.toString(),
      size: pagination.value.pageSize.toString(),
    };

    const response = await platformPromotionPage(params);

    if (response.code === 200) {
      promotions.value = response.data?.content || [];
      pagination.value.total = response.data?.totalElements || 0;
    } else {
      ElMessage.error(response.msg || "获取推广数据失败");
    }
  } catch (error) {
    console.error("获取推广数据失败:", error);
    ElMessage.error("获取推广数据失败");
  }
};

// 当前显示的日期范围（15天）
const currentStartDate = computed(() => {
  return initialStartDate.add(dateRangeOffset.value, "day");
});

const currentEndDate = computed(() => {
  return currentStartDate.value.add(DAYS_VISIBLE - 1, "day");
});

// 更新当前日期范围显示
watch(
  [currentStartDate, currentEndDate],
  () => {
    ganttDateRange.value = [
      currentStartDate.value.format("YYYY-MM-DD"),
      currentEndDate.value.format("YYYY-MM-DD"),
    ];
  },
  { immediate: true },
);

// 获取显示的日期范围（15天）
const displayDateRange = computed(() => {
  const dates: string[] = [];
  let current = currentStartDate.value;

  for (let i = 0; i < DAYS_VISIBLE; i++) {
    dates.push(current.format("MM-DD"));
    current = current.add(1, "day");
  }

  return dates;
});

// 计算甘特图柱子的样式（基于固定15天视图）
const getGanttBarStyle = (promotion: PlatformPromotion): any => {
  const startDate = dayjs(promotion.promotionStartTime);
  const endDate = dayjs(promotion.promotionEndTime);
  const viewStart = currentStartDate.value;
  const viewEnd = currentEndDate.value;

  if (promotions.value.length === 0) {
    return {
      left: "0%",
      width: "0%",
      class: "",
    };
  }

  // 计算推广在视图内的位置
  let barStart = startDate;
  let barEnd = endDate;

  // 如果推广在视图之前，隐藏
  if (barEnd.isBefore(viewStart)) {
    return {
      left: "-100%",
      width: "0%",
      class: "",
    };
  }

  // 如果推广在视图之后，隐藏
  if (barStart.isAfter(viewEnd)) {
    return {
      left: "100%",
      width: "0%",
      class: "",
    };
  }

  // 裁剪到视图范围内
  if (barStart.isBefore(viewStart)) {
    barStart = viewStart;
  }
  if (barEnd.isAfter(viewEnd)) {
    barEnd = viewEnd;
  }

  // 计算相对于视图的位置百分比
  const startOffset = barStart.diff(viewStart, "day", true);
  const duration = barEnd.diff(barStart, "day", true) + 0.5;

  const now = dayjs();
  let barClass = "upcoming";
  if (now.isAfter(endDate)) {
    barClass = "ended";
  } else if (now.isAfter(startDate) && now.isBefore(endDate)) {
    barClass = "ongoing";
  }

  return {
    left: `${Math.max((startOffset / DAYS_VISIBLE) * 100, 0)}%`,
    width: `${Math.min((duration / DAYS_VISIBLE) * 100, 100)}%`,
    class: barClass,
  };
};

// 格式化表格中的日期显示
const formatTableDate = (dateStr: string) => {
  return dayjs(dateStr).format("MM-DD HH:mm");
};

// Handle view detail
const handleViewDetail = (promotion: PlatformPromotion) => {
  selectedPromotion.value = promotion;
  detailDialogVisible.value = true;
  hoveredRowIndex.value = -1;
};

// Search handler
const onSearch = () => {
  pagination.value.currentPage = 1;
  fetchPromotions();
};

// Reset handler
const onReset = () => {
  queryParams.value = {
    vendorId: "",
    vendorItemId: "",
    promotionStartTime: "",
    promotionEndTime: "",
  };
  pagination.value.currentPage = 1;
  fetchPromotions();
};

// Handle pagination page change
const handlePageChange = (page: number) => {
  pagination.value.currentPage = page;
  fetchPromotions();
};

// Handle pagination size change
const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size;
  pagination.value.currentPage = 1;
  fetchPromotions();
};

// Handle add new promotion
const handleAdd = () => {
  isEdit.value = false;
  currentPromotion.value = {
    id: "",
    promotionName: "",
    vendorId: "",
    vendorItemId: 0,
    shopName: "",
    sellerProductName: "",
    itemName: "",
    msrp: 0,
    asp: 0,
    promotionPrice: 0,
    stockQuantity: 0,
    promotionStartTime: "",
    promotionEndTime: "",
    createTime: "",
    updateTime: "",
    deleteTime: "",
  };
  formDialogVisible.value = true;
};

// Handle edit promotion
const handleEdit = (promotion: PlatformPromotion) => {
  isEdit.value = true;
  currentPromotion.value = { ...promotion };
  detailDialogVisible.value = false;
  formDialogVisible.value = true;
};

// Handle delete promotion
const handleDelete = async (id: string) => {
  try {
    await ElMessageBox.confirm("确认要删除这个推广吗？", "删除提醒", {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning",
    });

    const response = await deletePlatformPromotion(id);

    if (response.code === 200) {
      ElMessage.success("删除成功");
      detailDialogVisible.value = false;
      fetchPromotions();
    } else {
      ElMessage.error(response.msg || "删除失败");
    }
  } catch (error) {
    console.error("删除推广失败:", error);
  }
};

// Close dialog
const closeDialog = () => {
  formDialogVisible.value = false;
};

// Submit form
const submitForm = async () => {
  if (!promotionFormRef.value) return;
  await promotionFormRef.value.validate((valid: boolean) => {
    if (valid) {
      if (isEdit.value) {
        updatePromotion();
      } else {
        createPromotion();
      }
    } else {
      ElMessage.error("请填写正确的表单信息");
    }
  });
};

// Create new promotion
const createPromotion = async () => {
  try {
    const response = await createPlatformPromotion(currentPromotion.value);
    if (response.code === 200) {
      ElMessage.success("新增推广成功");
      formDialogVisible.value = false;
      fetchPromotions();
    } else {
      ElMessage.error(response.msg || "新增推广失败");
    }
  } catch (error) {
    console.error("新增推广失败:", error);
    ElMessage.error("新增推广失败");
  }
};

// Update existing promotion
const updatePromotion = async () => {
  try {
    const response = await updatePlatformPromotion(currentPromotion.value);
    if (response.code === 200) {
      ElMessage.success("更新推广成功");
      formDialogVisible.value = false;
      fetchPromotions();
    } else {
      ElMessage.error(response.msg || "更新推广失败");
    }
  } catch (error) {
    console.error("更新推广失败:", error);
    ElMessage.error("更新推广失败");
  }
};

// Initialize data on component mount
onMounted(() => {
  fetchPromotions();
});
</script>

<style scoped>
.platform-promotion-timeline {
  padding: 20px;
  background-color: #f0f2f5;
  min-height: calc(100vh - 120px);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 15px;
  border-radius: 4px;
}

.timeline-filters {
  background: white;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
}

/* 钉钉甘特图容器 */
.dingtalk-gantt {
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  height: calc(100vh - 350px);
  overflow: hidden;
  margin-bottom: 20px;
}

/* 工具栏 */
.gantt-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #e0e0e0;
  flex-shrink: 0;
}

.toolbar-left {
  display: flex;
  gap: 8px;
}

.toolbar-right {
  display: flex;
  gap: 8px;
  align-items: center;
}

.gantt-navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #e0e0e0;
  flex-shrink: 0;
}

.navbar-left {
  display: flex;
  gap: 8px;
}

.navbar-right {
  display: flex;
  gap: 8px;
  align-items: center;
}

.date-range-text {
  font-size: 12px;
  color: #606266;
  font-weight: 500;
  white-space: nowrap;
}

.scroll-hint {
  font-size: 12px;
  color: #909399;
}

.gantt-scroll-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.gantt-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 左侧表格 */
.gantt-table-section {
  flex: 0 0 350px;
  border-right: 1px solid #dcdfe6;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: white;
}

.table-header {
  display: flex;
  background: #fafafa;
  border-bottom: 1px solid #e0e0e0;
  position: sticky;
  top: 0;
  z-index: 10;
  flex-shrink: 0;
  min-height: 45px;
}

.header-cell {
  font-weight: 600;
  color: #333;
  background: #fafafa;
}

.table-body {
  flex: 1;
  overflow-y: auto;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #f0f0f0;
  min-height: 50px;
  align-items: stretch;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.table-row:hover {
  background-color: #f9f9f9;
}

.table-cell {
  flex: 1;
  padding: 10px 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: #606266;
  border-right: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
}

.table-cell:last-child {
  border-right: none;
}

.cell-content {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.promotion-title {
  font-weight: 500;
  color: #333;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 右侧甘特图 */
.gantt-chart-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: white;
}

.chart-header {
  background: #fafafa;
  border-bottom: 1px solid #e0e0e0;
  flex-shrink: 0;
  overflow-x: hidden;
  overflow-y: hidden;
  min-height: 45px;
}

.chart-time-scale {
  display: flex;
  height: 45px;
  min-width: max-content;
}

.time-unit {
  flex: 0 0 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-right: 1px solid #e0e0e0;
  font-size: 11px;
  color: #666;
  font-weight: 500;
  background: #fafafa;
}

.time-unit:last-child {
  border-right: none;
}

.date-label {
  padding: 4px 0;
}

.date-divider {
  width: 100%;
  height: 1px;
  background: #e0e0e0;
}

.chart-body {
  flex: 1;
  overflow-y: auto;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;
}

/* 美化滚动条 */
.chart-body::-webkit-scrollbar {
  height: 6px;
}

.chart-body::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.chart-body::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

.chart-body::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.chart-row {
  position: relative;
  min-height: 50px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
}

.row-grid-bg {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  pointer-events: none;
  min-width: max-content;
}

.grid-cell {
  flex: 0 0 80px;
  border-right: 1px solid #f5f5f5;
  background: white;
}

.grid-cell:nth-child(even) {
  background: #fafafa;
}

.row-bars {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  z-index: 2;
  min-width: max-content;
}

.gantt-bar {
  position: absolute;
  height: 28px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 3px;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 0 8px;
  color: white;
  font-size: 11px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  top: 50%;
  transform: translateY(-50%);
}

.gantt-bar:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  filter: brightness(1.1);
}

.gantt-bar.ongoing {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.gantt-bar.upcoming {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.gantt-bar.ended {
  background: linear-gradient(135deg, #a8a8a8 0%, #5a5a5a 100%);
  opacity: 0.6;
}

.bar-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.no-data {
  background: white;
  padding: 40px;
  border-radius: 4px;
  text-align: center;
  margin-bottom: 20px;
}

.pagination {
  background: white;
  padding: 20px;
  border-radius: 4px;
  text-align: right;
  margin-bottom: 20px;
}

.detail-content {
  padding: 15px 0;
}

:deep(.el-descriptions__label) {
  background: #f5f7fa;
  font-weight: 500;
}

/* 隐藏旧样式 */
.gantt-container {
  display: none;
}

.gantt-controls {
  display: none;
}

.gantt-header {
  display: none;
}

.gantt-body-wrapper {
  display: none;
}

.gantt-body {
  display: none;
}

.gantt-row {
  display: none;
}

.gantt-label-col {
  display: none;
}

.gantt-timeline-col-wrapper {
  display: none;
}

.gantt-time-scale {
  display: none;
}

.gantt-time-unit {
  display: none;
}

.promotion-card-wrapper {
  display: none;
}

.promotion-card {
  display: none;
}

.card-content {
  display: none;
}

.horizontal-timeline-container {
  display: none;
}

.timeline-scroll-wrapper {
  display: none;
}

.timeline-groups-container {
  display: none;
}

.timeline-group {
  display: none;
}

.timeline-item {
  display: none;
}

.timeline-line {
  display: none;
}

.timeline-date {
  display: none;
}

.timeline-dot {
  display: none;
}
</style>
