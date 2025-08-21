<template>
  <div class="return-statistics">
    <el-form :model="filters" inline>

      <el-form-item label="开始时间">
        <el-date-picker
            v-model="filters.startTime"
            type="datetime"
            placeholder="选择开始时间"
            value-format="YYYY-MM-DDTHH:mm:ss[Z]"
        />
      </el-form-item>
      <el-form-item label="结束时间">
        <el-date-picker
            v-model="filters.endTime"
            type="datetime"
            placeholder="选择结束时间"
            value-format="YYYY-MM-DDTHH:mm:ss[Z]"
        />
      </el-form-item>
      <el-form-item label="店铺名称">
        <el-input v-model="filters.shopName" placeholder="输入店铺名称"/>
      </el-form-item>
      <el-form-item label="商品ID">
        <el-input v-model="filters.vendorItemId" placeholder="输入商品ID"/>
      </el-form-item>
      <el-form-item label="SKU编码">
        <el-input v-model="filters.externalSkuCode" placeholder="输入SKU编码"/>
      </el-form-item>
      <el-form-item label="商品名称">
        <el-input v-model="filters.productName" placeholder="输入商品名称"/>
      </el-form-item>
      <el-form-item>
        <el-button
            type="primary"
            @click="loadData"
            :loading="loading"
            :disabled="isQueryEmpty"
        >
          {{ loading ? '查询中...' : '查询' }}
        </el-button>
        <el-button @click="resetFilters">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 加载状态显示 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton animated>
        <template #template>
          <el-skeleton-item variant="rect" style="width: 100%; height: 200px;" />
        </template>
      </el-skeleton>
    </div>

    <!-- 错误状态显示 -->
    <el-alert
        v-else-if="error"
        :title="error"
        type="error"
        show-icon
        closable
        @close="error = ''"
    />

    <!-- 内容显示 -->
    <template v-else>
      <OrderSummary :data="orderStatic"/>
      <el-row :gutter="20">
        <el-col :span="12">
          <TopReturnBarChart :data="topProducts"/>
        </el-col>
        <el-col :span="12">
          <ReturnReasonPieChart :data="topReasons"/>
        </el-col>
      </el-row>
      <ProductReasonTable :data="topProductsByReason"/>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import OrderSummary from '@components/echarts/OrderSummary.vue';
import TopReturnBarChart from '@components/echarts/TopReturnBarCharts.vue';
import ReturnReasonPieChart from '@components/echarts/ReturnReasonPieChart.vue';
import ProductReasonTable from '@components/echarts/ProductReasonTable.vue';
import {
  fetchOrderStatics,
  fetchTopProductsByReason,
  fetchTopReturnProducts,
  fetchTopReturnReasons,
} from '@/api/return/static.ts';
import type {
  OrderStaticDTO,
  ReturnClassisStaticDTO,
  ReturnProductStatisticsDTO,
  ReturnReasonStatisticsDTO
} from '@/types/return/static.ts';
import { dayjs } from "element-plus";

// 状态管理
const loading = ref(false);
const error = ref('');

// 数据状态
const orderStatic = ref<OrderStaticDTO>({} as OrderStaticDTO);
const topProducts = ref<ReturnProductStatisticsDTO[]>([]);
const topReasons = ref<ReturnReasonStatisticsDTO[]>([]);
const topProductsByReason = ref<ReturnClassisStaticDTO[]>([]);

// 计算默认日期 - 当前日期前一个月
const getDefaultStartDate = () => {
  return dayjs().subtract(1, 'month').startOf('day').toISOString();
};

const getDefaultEndDate = () => {
  return dayjs().endOf('day').toISOString();
};

// 查询过滤器 - 设置默认日期
const filters = ref({
  startTime: getDefaultStartDate(),
  endTime: getDefaultEndDate(),
  shopName: '',
  vendorItemId: '',
  externalSkuCode: '',
  productName: '',
  deliveryStatus: 'all',
});

// 计算属性
const isQueryEmpty = computed(() => {
  return !filters.value.startTime && !filters.value.endTime;
});

// 重置过滤器
const resetFilters = () => {
  filters.value = {
    startTime: getDefaultStartDate(),
    endTime: getDefaultEndDate(),
    shopName: '',
    vendorItemId: '',
    externalSkuCode: '',
    productName: '',
    deliveryStatus: 'all',
  };
  loadData();
};

const loadData = async () => {
  try {
    loading.value = true;
    error.value = '';

    // 格式化日期参数
    const formattedFilters = {
      ...filters.value,
      startTime: filters.value.startTime,
      endTime: filters.value.endTime
    };

    console.log('开始查询数据:', formattedFilters);

    // 并发请求数据
    const [staticData, topProductsData, topReasonsData, topByReasonData] = await Promise.all([
      fetchOrderStatics(formattedFilters),
      fetchTopReturnProducts(formattedFilters),
      fetchTopReturnReasons(formattedFilters),
      fetchTopProductsByReason(formattedFilters),
    ]);

    // 添加调试日志
    console.log('接口返回数据:', {
      staticData: staticData.data,
      topProducts: topProductsData.data,
      topReasons: topReasonsData.data,
      topByReason: topByReasonData.data
    });

    // 更新数据状态
    orderStatic.value = staticData.data;
    topProducts.value = topProductsData.data;
    topReasons.value = topReasonsData.data;
    topProductsByReason.value = topByReasonData.data;

    console.log('数据状态更新完成:', {
      topProducts: topProducts.value,
      topReasons: topReasons.value
    });
  } catch (err) {
    console.error('加载数据失败:', err);
    error.value = err instanceof Error ? err.message : '数据加载失败';
    // 重置数据状态
    orderStatic.value = {} as OrderStaticDTO;
    topProducts.value = [];
    topReasons.value = [];
    topProductsByReason.value = [];
  } finally {
    loading.value = false;
  }
};

// 组件挂载时加载数据
onMounted(() => {
  loadData();
});
</script>

<style scoped lang="scss">
.return-statistics {
  padding: 20px;

  .loading-container {
    margin-top: 20px;
  }

  .el-row {
    margin-top: 20px;
  }
}
</style>
