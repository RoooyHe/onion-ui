<template>
  <div class="price-monitor">
    <el-card class="el-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="ui-icon" :size="20">
              <DataLine/>
            </el-icon>
            <span class="page-title">Coupang价格监控</span>
          </div>
        </div>
      </template>

      <!-- 搜索条件表单 -->
      <div class="search-wrapper">
        <el-form
            :model="searchForm"
            :inline="true"
            label-width="90px"
            class="search-form"
        >
          <el-form-item label="选项ID">
            <el-input
                v-model.number="searchForm.vendorItemId"
                placeholder="请输入选项ID"
                clearable
                style="width: 200px"
                @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item label="价格日期">
            <el-date-picker
                v-model="searchForm.priceDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                clearable
                style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="最新数据">
            <el-select
                v-model="searchForm.latest"
                placeholder="请选择"
                clearable
                style="width: 120px"
            >
              <el-option label="是" :value="true"/>
              <el-option label="否" :value="false"/>
            </el-select>
          </el-form-item>
          <el-form-item label="排序字段">
            <el-select
                v-model="sortBy"
                placeholder="选择排序字段"
                clearable
                style="width: 150px"
                @change="handleSearch"
            >
              <el-option label="价格日期" value="priceDate"/>
              <el-option label="当前价格" value="currentPrice"/>
              <el-option label="标准价格" value="standardPrice"/>
              <el-option label="历史最低价" value="lowestPrice"/>
              <el-option label="价格比率" value="standardPriceRate"/>
              <el-option label="折扣率" value="discountRate"/>
              <el-option label="创建时间" value="createTime"/>
            </el-select>
          </el-form-item>
          <el-form-item label="排序方向">
            <el-select
                v-model="sortOrder"
                placeholder="选择排序方向"
                clearable
                style="width: 120px"
                @change="handleSearch"
            >
              <el-option label="升序(ASC)" value="ASC"/>
              <el-option label="降序(DESC)" value="DESC"/>
            </el-select>
          </el-form-item>
          <el-form-item label-width="0">
            <el-button
                type="primary"
                @click="handleSearch"
                :icon="Search"
                :loading="loading"
            >
              搜索
            </el-button>
            <el-button @click="resetSearch" :icon="Refresh">重置</el-button>
            <el-button
                type="success"
                @click="triggerCalculation"
                :loading="calculationLoading"
                style="margin-left: 8px"
            >
              价格计算
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <div class="table-container">
        <el-table
            :data="tableData"
            height="calc(100vh - 400px)"
            style="width: 100%"
            v-loading="loading"
            row-key="id"
            border
            stripe
            :header-cell-style="{
            background: '#f5f7fa',
            color: '#606266',
            fontWeight: 'bold',
          }"
            :default-sort="{ prop: 'priceDate', order: 'descending' }"
            @sort-change="handleSortChange"
        >
          <el-table-column
              prop="productId"
              label="商品ID"
              width="100"
              align="center"
              show-overflow-tooltip
          />
          <el-table-column
              prop="vendorItemId"
              label="选项ID"
              width="110"
              align="center"
              fixed
              show-overflow-tooltip
          />
          <el-table-column
              prop="vendorId"
              label="商铺ID"
              width="100"
              align="center"
              show-overflow-tooltip
          />
          <el-table-column
              prop="sellerProductName"
              label="商品名称"
              min-width="200"
              align="left"
              show-overflow-tooltip
          />
          <el-table-column
              prop="itemName"
              label="选项名称"
              min-width="150"
              align="left"
              show-overflow-tooltip
          />
          <el-table-column
              prop="salesMethod"
              label="销售方式"
              width="100"
              align="center"
              show-overflow-tooltip
          />
          <el-table-column
              prop="priceDate"
              label="价格日期"
              width="110"
              align="center"
              sortable="custom"
          />
          <el-table-column
              prop="msrp"
              label="MSRP"
              width="90"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="asp"
              label="ASP"
              width="90"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="standardPrice"
              label="标准到手价"
              width="110"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="lowestPrice"
              label="历史最低价"
              width="110"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="lowestPrice30"
              label="30日最低价"
              width="110"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="instantDiscountedPrice"
              label="立减后价格"
              width="110"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="currentPrice"
              label="当前价格"
              width="100"
              align="right"
              sortable="custom"
          />
          <el-table-column
              prop="standardPriceRate"
              label="价格比率"
              width="100"
              align="right"
              sortable="custom"
              :formatter="(row) => formatRate(row.standardPriceRate)"
          />
          <el-table-column
              prop="discountRate"
              label="折扣率"
              width="100"
              align="center"
              sortable="custom"
              :formatter="(row) => formatRate(row.discountRate)"
          />
          <el-table-column
              prop="reductionConditions"
              label="立减条件"
              width="120"
              align="center"
              show-overflow-tooltip
          />
          <el-table-column
              prop="immediateReductionPresent"
              label="立减折扣率"
              width="110"
              align="center"
          />
          <el-table-column
              prop="immediateReductionPrice"
              label="立减金额"
              width="100"
              align="right"
              show-overflow-tooltip
          />
          <el-table-column
              prop="downloadConditions"
              label="下载条件"
              width="120"
              align="center"
              show-overflow-tooltip
          />
          <el-table-column
              prop="downloadReductionRates"
              label="下载折扣率"
              width="110"
              align="center"
          />
          <el-table-column
              prop="downloadReductionPrice"
              label="下载金额"
              width="100"
              align="right"
          />
          <el-table-column
              prop="downloadMinUsePrice"
              label="下载最低使用金额"
              width="130"
              align="right"
              show-overflow-tooltip
          />
          <el-table-column
              prop="orderNum"
              label="订单数"
              width="80"
              align="center"
          />
          <el-table-column
              prop="inventoryNum"
              label="库存数"
              width="80"
              align="center"
          />
          <el-table-column
              prop="inSales"
              label="在售"
              width="80"
              align="center"
              :formatter="(row) => (row.inSales ? '是' : '否')"
          />
          <el-table-column
              prop="useImmediateCoupons"
              label="立减券"
              width="80"
              align="center"
              :formatter="(row) => (row.useImmediateCoupons ? '是' : '否')"
          />
          <el-table-column
              prop="useDownloadCoupons"
              label="下载券"
              width="80"
              align="center"
              :formatter="(row) => (row.useDownloadCoupons ? '是' : '否')"
          />
          <el-table-column
              prop="createTime"
              label="创建时间"
              width="180"
              align="center"
              sortable="custom"
          />
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="scope">
              <el-button
                  type="primary"
                  size="small"
                  @click="
                  openPriceChart(
                    scope.row.vendorItemId,
                    scope.row.sellerProductName,
                  )
                "
              >
                价格趋势
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            background
        />
      </div>
    </el-card>

    <!-- 计算价格对话框 -->
    <el-dialog
        v-model="calculationDialogVisible"
        title="选择价格计算日期"
        width="400px"
    >
      <el-form :model="calculationForm" label-width="80px">
        <el-form-item label="计算日期">
          <el-date-picker
              v-model="calculationForm.date"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="calculationDialogVisible = false">取消</el-button>
        <el-button
            type="primary"
            @click="submitCalculation"
            :loading="calculationLoading"
        >
          确认计算
        </el-button>
      </template>
    </el-dialog>

    <!-- 价格趋势图对话框 -->
    <el-dialog
        v-model="chartDialogVisible"
        :title="`价格趋势 - ${chartTitle}`"
        width="90%"
        @close="chartDialogVisible = false"
    >
      <div v-if="chartLoading" style="text-align: center; padding: 40px">
        <el-icon class="is-loading" :size="40">
          <Loading/>
        </el-icon>
        <p>加载价格数据中...</p>
      </div>
      <div
          v-else
          id="priceChart"
          style="width: 100%; height: 500px; background: #fff"
      ></div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {nextTick, onMounted, reactive, ref} from "vue";
import {DataLine, Loading, Refresh, Search} from "@element-plus/icons-vue";
import {ElMessage, ElMessageBox} from "element-plus";
import {calculateCoupangPrice, getPriceHistory, priceAnalyzeData,} from "@/api/price/priceMonitor";
import type {PriceMonitor, PriceMonitorPageQuery,} from "@/types/price/priceMonitor";
import type {Pagination} from "@/types/global";

// 动态导入 ECharts
let echarts: any = null;

const initECharts = async () => {
  if (!echarts) {
    try {
      // 导入完整的 ECharts 包
      const echartsModule: any = await import("echarts");
      const ec = echartsModule.default || echartsModule;

      echarts = ec;
      console.log("ECharts loaded successfully, type:", typeof echarts.init);
    } catch (error) {
      console.error("Failed to load echarts:", error);
      throw error;
    }
  }
};

const tableData = ref<PriceMonitor[]>([]);
const loading = ref(false);
const calculationLoading = ref(false);
const calculationDialogVisible = ref(false);
const sortBy = ref<string | undefined>(undefined);
const sortOrder = ref<string | undefined>(undefined);

// 图表相关
const chartDialogVisible = ref(false);
const chartLoading = ref(false);
const chartTitle = ref("");
const chartInstance = ref<any>(null);

// 搜索表单
const searchForm = reactive({
  vendorItemId: undefined,
  priceDate: "",
  latest: false,
}) as PriceMonitorPageQuery;

// 计算表单
const calculationForm = reactive({
  date: "",
});

// 分页信息
const pagination = reactive<Pagination>({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const formatRate = (value: number | undefined) => {
  if (value === undefined || value === null) return "-";
  return (Number(value) * 100).toFixed(2) + "%";
};

const handleSearch = async () => {
  loading.value = true;
  try {
    const params: any = {
      vendorItemId: searchForm.vendorItemId,
      priceDate: searchForm.priceDate,
      latest: searchForm.latest,
      pageNum: pagination.pageNum - 1,
      pageSize: pagination.pageSize,
    };

    if (sortBy.value) {
      params.sortBy = sortBy.value;
      params.order = sortOrder.value || "DESC";
    }

    const response = await priceAnalyzeData(params);

    if (response && response.code === 200 && response.data) {
      const pageData = response.data;
      tableData.value = pageData.content || [];
      pagination.total = pageData.totalElements || 0;
    } else {
      ElMessage.error(response?.msg || "获取价格监控数据失败");
    }
  } catch (err: any) {
    ElMessage.error("获取价格监控数据失败");
    console.error("【请求异常】", err);
  } finally {
    loading.value = false;
  }
};

const resetSearch = () => {
  searchForm.vendorItemId = undefined;
  searchForm.priceDate = "";
  searchForm.latest = false;
  pagination.pageNum = 1;
  pagination.pageSize = 10;
  sortBy.value = undefined;
  sortOrder.value = undefined;
  handleSearch();
};

const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  pagination.pageNum = 1;
  handleSearch();
};

const handleCurrentChange = (page: number) => {
  pagination.pageNum = page;
  handleSearch();
};

const handleSortChange = ({prop, order}: { prop: string; order: string }) => {
  sortBy.value = prop || undefined;
  sortOrder.value =
      order === "ascending" ? "ASC" : order === "descending" ? "DESC" : undefined;
  pagination.pageNum = 1;
  handleSearch();
};

const triggerCalculation = () => {
  calculationForm.date = "";
  calculationDialogVisible.value = true;
};

const submitCalculation = async () => {
  if (!calculationForm.date) {
    ElMessage.warning("请选择计算日期");
    return;
  }

  ElMessageBox.confirm(
      `确认计算 ${calculationForm.date} 的价格数据吗？此操作可能需要较长时间。`,
      "价格计算",
      {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
      },
  )
      .then(async () => {
        calculationLoading.value = true;
        try {
          const response = await calculateCoupangPrice(calculationForm.date);
          if (response && response.code === 200) {
            ElMessage.success("价格计算已提交");
            calculationDialogVisible.value = false;
            setTimeout(() => {
              handleSearch();
            }, 2000);
          } else {
            ElMessage.error(response?.msg || "价格计算失败");
          }
        } catch (err: any) {
          ElMessage.error("价格计算失败");
          console.error("❌ 【计算异常】", err);
        } finally {
          calculationLoading.value = false;
        }
      })
      .catch(() => {
        ElMessage.info("已取消操作");
      });
};

const openPriceChart = async (vendorItemId: string, productName: string) => {
  if (!vendorItemId) {
    ElMessage.warning("缺少选项ID");
    return;
  }

  chartTitle.value = productName || vendorItemId;
  chartDialogVisible.value = true;
  chartLoading.value = true;

  try {
    await initECharts();

    if (!echarts) {
      ElMessage.error("ECharts库加载失败");
      chartLoading.value = false;
      return;
    }

    const response = await getPriceHistory(vendorItemId);

    if (response && response.code === 200 && response.data) {
      const data = response.data as PriceMonitor[];

      // 按日期排序
      data.sort((a, b) => {
        const dateA = new Date(a.priceDate || "").getTime();
        const dateB = new Date(b.priceDate || "").getTime();
        return dateA - dateB;
      });

      // 准备图表数据
      const dates = data.map((item) => item.priceDate);
      const currentPrices = data.map((item) => item.currentPrice || 0);
      const standardPrices = data.map((item) => item.standardPrice || 0);
      const lowestPrices = data.map((item) => item.lowestPrice || 0);

      // 先关闭加载状态，让 priceChart 容器渲染到 DOM 中
      chartLoading.value = false;

      // 等待 DOM 更新，确保容器元素已经被渲染
      await nextTick();
      await new Promise((resolve) => setTimeout(resolve, 100));

      const chartDom = document.getElementById("priceChart");

      if (!chartDom) {
        console.error("未找到图表容器元素 priceChart");
        chartLoading.value = false;
        return;
      }

      // 销毁旧实例
      if (chartInstance.value) {
        chartInstance.value.dispose();
        chartInstance.value = null;
      }

      // 确保容器有宽度和高度
      chartDom.style.width = "100%";
      chartDom.style.height = "500px";
      chartDom.style.display = "block";

      // 确保 echarts 已正确加载
      if (!echarts || typeof (echarts as any).init !== "function") {
        console.error("ECharts init function not available");
        ElMessage.error("ECharts库加载失败");
        chartLoading.value = false;
        return;
      }

      try {
        // 初始化图表实例 - 使用 svg 渲染器作为主选项
        chartInstance.value = (echarts as any).init(chartDom, null, {
          renderer: "svg",
          useDirtyRect: false,
        });

        const option = {
          title: {
            text: "价格趋势图 (最近30天)",
            left: "center",
          },
          tooltip: {
            trigger: "axis",
            axisPointer: {
              type: "cross",
            },
            backgroundColor: "rgba(50, 50, 50, 0.95)",
            borderColor: "#333",
            textStyle: {
              color: "#fff",
              fontSize: 12,
            },
            formatter: function (params: any) {
              if (!params || params.length === 0) return "";

              const date = params[0].name || "未知日期";
              let result = `<strong>${date}</strong><br/>`;

              params.forEach((param: any) => {
                if (param.value !== null && param.value !== undefined) {
                  const price =
                      typeof param.value === "number"
                          ? param.value.toFixed(2)
                          : param.value;
                  result += `${param.seriesName}: <strong>¥${price}</strong><br/>`;
                }
              });

              return result;
            },
          },
          legend: {
            data: ["当前价格", "标准价格", "历史最低价"],
            top: 30,
          },
          grid: {
            left: "3%",
            right: "4%",
            bottom: "3%",
            top: "15%",
            containLabel: true,
          },
          xAxis: {
            type: "category",
            data: dates,
            boundaryGap: false,
            axisLabel: {
              fontSize: 11,
              color: "#666",
            },
          },
          yAxis: {
            type: "value",
            name: "价格 (¥)",
            axisLabel: {
              formatter: "{value}",
              color: "#666",
            },
            nameTextStyle: {
              color: "#666",
              fontSize: 11,
            },
          },
          series: [
            {
              name: "当前价格",
              data: currentPrices,
              type: "line",
              smooth: true,
              symbol: "circle",
              symbolSize: 4,
              lineStyle: {
                width: 2,
              },
              itemStyle: {
                color: "#FF6B6B",
              },
            },
            {
              name: "标准价格",
              data: standardPrices,
              type: "line",
              smooth: true,
              symbol: "circle",
              symbolSize: 4,
              lineStyle: {
                width: 2,
              },
              itemStyle: {
                color: "#4ECDC4",
              },
            },
            {
              name: "历史最低价",
              data: lowestPrices,
              type: "line",
              smooth: true,
              symbol: "circle",
              symbolSize: 4,
              lineStyle: {
                width: 2,
              },
              itemStyle: {
                color: "#95E1D3",
              },
            },
          ],
        };

        chartInstance.value.setOption(option, true);
        chartInstance.value.resize();

        // 监听窗口大小变化
        const resizeHandler = () => {
          chartInstance.value?.resize();
        };
        window.addEventListener("resize", resizeHandler);

        console.log("Chart rendered successfully");
      } catch (chartError) {
        console.error("Chart rendering error:", chartError);
        ElMessage.error("图表渲染失败");
        chartLoading.value = false;
      }
    } else {
      ElMessage.error("获取价格数据失败");
      chartLoading.value = false;
    }
  } catch (error) {
    console.error("获取价格数据异常:", error);
    ElMessage.error("获取价格数据失败");
    chartLoading.value = false;
  }
};

onMounted(() => {
  handleSearch();
  initECharts();
});
</script>

<style scoped>
.price-monitor {
  padding: 20px;
  background: #f0f2f5;
  min-height: 100vh;
}

.el-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ui-icon {
  color: #409eff;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.search-wrapper {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.search-form {
  width: 100%;
}

.table-container {
  margin-bottom: 16px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.is-loading {
  animation: rotating 2s linear infinite;
}

@keyframes rotating {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>