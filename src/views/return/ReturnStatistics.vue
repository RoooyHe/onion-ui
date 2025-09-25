<template>
  <div class="return-statistics">
    <el-form :model="filters" inline>
      <el-form-item label="类型选择">
        <el-select v-model="filters.deliveryType" placeholder="请选择类型" @change="onDeliveryTypeChange" style="width: 150px;">
          <el-option label="CGF" value="CGF"></el-option>
          <el-option label="RG" value="RG"></el-option>
          <el-option label="自发货" value="SELF_SHIPMENT"></el-option>
          <el-option label="CGF+自发货" value="CGF_AND_SELF_SHIPMENT"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="开始时间">
        <el-date-picker
            v-model="filters.startTime"
            type="datetime"
            placeholder="选择开始时间"
            value-format="YYYY-MM-DDTHH:mm:ss"
        />
      </el-form-item>
      <el-form-item label="结束时间">
        <el-date-picker
            v-model="filters.endTime"
            type="datetime"
            placeholder="选择结束时间"
            value-format="YYYY-MM-DDTHH:mm:ss"
        />
      </el-form-item>
      <el-form-item label="店铺名称" v-show="filters.deliveryType !== 'RG'">
        <el-select v-model="selectedShop" placeholder="请选择店铺" clearable style="width: 200px;" @change="onShopChange">
          <el-option label="MAIJIN (C00556181)" value="C00556181"/>
          <el-option label="AOZE (C01080988)" value="C01080988"/>
          <el-option label="HAOFANG (C00484556)" value="C00484556"/>
          <el-option label="A (A01165005)" value="A01165005"/>
        </el-select>
      </el-form-item>
      <el-form-item label="VID">
        <el-input v-model="filters.vendorItemId" placeholder="输入VID"/>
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
import { fetchOrderStaticsRG } from '@/api/return/staticRG.ts';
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
  deliveryType: 'CGF_AND_SELF_SHIPMENT', // 默认选择CGF+自发货
  startTime: getDefaultStartDate(),
  endTime: getDefaultEndDate(),
  shopName: '',
  vendorItemId: '',
  externalSkuCode: '',
  productName: '',
  shipmentType: 'CH', // 默认为CGF+自发货
});

// 店铺选择状态
const selectedShop = ref('');

// 计算属性
const isQueryEmpty = computed(() => {
  return !filters.value.startTime && !filters.value.endTime;
});

// 重置过滤器
const resetFilters = () => {
  filters.value = {
    deliveryType: 'CGF_AND_SELF_SHIPMENT', // 默认选择CGF+自发货
    startTime: getDefaultStartDate(),
    endTime: getDefaultEndDate(),
    shopName: '',
    vendorItemId: '',
    externalSkuCode: '',
    productName: '',
    shipmentType: 'CH', // 默认为CGF+自发货
  };
  selectedShop.value = '';
  loadData();
};

// 处理类型选择变化
const onDeliveryTypeChange = () => {
  // 可以在这里添加特定类型选择的处理逻辑
  console.log('类型选择变化:', filters.value.deliveryType);
};

// 处理店铺选择变化
const onShopChange = (value) => {
  // 将选中的店铺ID赋值给filters.shopName
  filters.value.shopName = value || '';
  console.log('店铺选择变化:', value);
};

const loadData = async () => {
  try {
    loading.value = true;
    error.value = '';

    // 根据类型设置 deliveryStatus 参数
    let deliveryStatusValue = '';
    switch (filters.value.deliveryType) {
      case 'CGF':
        deliveryStatusValue = 'CGF';
        break;
      case 'RG':
        deliveryStatusValue = ''; // RG 不传值
        break;
      case 'SELF_SHIPMENT':
        deliveryStatusValue = 'THIRD_PARTY';
        break;
      case 'CGF_AND_SELF_SHIPMENT':
        deliveryStatusValue = 'CH';
        break;
      default:
        deliveryStatusValue = '';
    }

    // 格式化日期参数
    const formattedFilters = {
      ...filters.value,
      startTime: filters.value.startTime,
      endTime: filters.value.endTime,
      shipmentType: deliveryStatusValue
    };

    // RG 类型不传店铺名称
    if (filters.value.deliveryType === 'RG') {
      delete formattedFilters.shopName;
    }

    console.log('开始查询数据:', formattedFilters);

    let staticData, topProductsData, topReasonsData, topByReasonData;

    // 根据选择的类型调用不同的接口
    switch (filters.value.deliveryType) {
      case 'CGF':
      case 'SELF_SHIPMENT':
        // 这里需要补充CGF和自发货的逻辑
        // 暂时使用原接口作为示例
        [staticData, topProductsData, topReasonsData, topByReasonData] = await Promise.all([
          fetchOrderStatics(formattedFilters),
          fetchTopReturnProducts(formattedFilters),
          fetchTopReturnReasons(formattedFilters),
          fetchTopProductsByReason(formattedFilters),
        ]);
        break;
      case 'RG':
        // 这里需要补充RG的逻辑
        // 暂时使用RG接口作为示例
        const rgData = await fetchOrderStaticsRG(formattedFilters);
        // 注意：RG接口返回的数据结构可能不同，需要根据实际情况调整
        staticData = { data: rgData.data.orderStaticDTO };
        topProductsData = { data: rgData.data.returnTop10ProductDTOList };
        topReasonsData = { data: rgData.data.reasonPresentDTOList };
        topByReasonData = { data: rgData.data.returnClassisStaticDTOS };
        break;
      case 'CGF_AND_SELF_SHIPMENT':
      default:
        // 默认使用原接口（CGF+自发货）
        [staticData, topProductsData, topReasonsData, topByReasonData] = await Promise.all([
          fetchOrderStatics(formattedFilters),
          fetchTopReturnProducts(formattedFilters),
          fetchTopReturnReasons(formattedFilters),
          fetchTopProductsByReason(formattedFilters),
        ]);
        break;
    }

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