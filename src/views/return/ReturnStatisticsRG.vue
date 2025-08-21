<template>
  <div class="return-statistics">
    <el-form :model="filters" inline>
      <el-form-item label="开始时间">
        <el-date-picker v-model="filters.startTime" type="datetime" placeholder="选择开始时间" />
      </el-form-item>
      <el-form-item label="结束时间">
        <el-date-picker v-model="filters.endTime" type="datetime" placeholder="选择结束时间" />
      </el-form-item>
      <el-form-item label="商品ID">
        <el-input v-model="filters.vendorItemId" placeholder="输入商品ID" />
      </el-form-item>
      <el-form-item label="商品名称">
        <el-input v-model="filters.productName" placeholder="输入商品名称" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="loadData">查询</el-button>
      </el-form-item>
    </el-form>

    <OrderSummary :data="orderStatic"/>
    <el-row :gutter="20">
      <el-col :span="12">
        <TopReturnBarChart :data="topProducts"/>
      </el-col>
      <el-col :span="12">
        <ReturnReasonPieChart :data="topReasons"/>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="12">
        <ShopPieChart :data="orderStatic.orderCountByShop"/>
      </el-col>
    </el-row>
    <ProductReasonTable :data="topProductsByReason"/>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from 'vue';
import OrderSummary from '@components/echarts/OrderSummary.vue';
import TopReturnBarChart from '@components/echarts/TopReturnBarCharts.vue';
import ReturnReasonPieChart from '@components/echarts/ReturnReasonPieChart.vue';
import ProductReasonTable from '@components/echarts/ProductReasonTable.vue';
import {
  fetchOrderStaticsRG,
  fetchTopProductsByReasonRG,
  fetchTopReturnProductsRG,
  fetchTopReturnReasonsRG,
} from '@/api/return/staticRG.ts';
import type {
  OrderStaticDTO,
  ReturnClassisStaticDTO,
  ReturnProductStatisticsDTO,
  ReturnReasonStatisticsDTO
} from '@/types/return/static.ts';

// 状态
const orderStatic = ref<OrderStaticDTO>({} as OrderStaticDTO);
const topProducts = ref<ReturnProductStatisticsDTO[]>([]);
const topReasons = ref<ReturnReasonStatisticsDTO[]>([]);
const topProductsByReason = ref<ReturnClassisStaticDTO[]>([]);

// 动态请求参数
const filters = ref({
  startTime: '',
  endTime: '',
  vendorItemId: '',
  productName: '',
});

const loadData = async () => {
  const [staticData, topProductsData, topReasonsData, topByReasonData] = await Promise.all([
    fetchOrderStaticsRG(filters.value),
    fetchTopReturnProductsRG(filters.value),
    fetchTopReturnReasonsRG(filters.value),
    fetchTopProductsByReasonRG(filters.value),
  ]);

  orderStatic.value = staticData.data;
  topProducts.value = topProductsData.data;
  topReasons.value = topReasonsData.data;
  topProductsByReason.value = topByReasonData.data;
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.return-statistics {
  padding: 20px;
}
</style>
