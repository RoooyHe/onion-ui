<template>
  <div class="price-monitor">
    <el-card class="el-card">
      <template #header>
        <div class="header-right">
          <el-icon class="ui-icon">
            <DataLine/>
          </el-icon>
          <span class="page-title">价格监控数据</span>
        </div>
      </template>

      <el-table
          :data="tableData"
          height="auto"
          v-loading="loading"
          style="width: 100%;margin-top: 20px;"
          row-key="id"
          border
          stripe
      >
        <el-table-column prop="sellerProductId" label="注册商品id" min-width="100" align="center"/>
        <el-table-column prop="vendorItemId" label="选项id" min-width="100" align="center"/>
        <el-table-column prop="vendorId" label="商铺id" min-width="100" align="center"/>
        <el-table-column prop="sellerProductName" label="注册商品名" min-width="120" align="center"/>
        <el-table-column prop="itemName" label="选项名称" min-width="100" align="center"/>
        <el-table-column prop="msrp" label="MSRP" min-width="70" align="center"/>
        <el-table-column prop="asp" label="ASP" min-width="70" align="center"/>
        <el-table-column prop="lowestPrice" label="最低到手价" min-width="70" align="center"/>
        <el-table-column prop="instantDiscountedPrice" label="立减后到手价" min-width="70" align="center"/>
        <el-table-column prop="currentPrice" label="当前到手价" min-width="70" align="center"/>
        <el-table-column prop="historyLowestPrice" label="历史最低价" min-width="70" align="center"/>
        <el-table-column prop="discountRateTag" label="折扣率标记" min-width="10" align="center"/>
        <el-table-column prop="reductionConditions" label="立减满减条件" min-width="10" align="center"/>
        <el-table-column prop="immediateReductionPresent" label="立减折扣率" min-width="10" align="center"/>
        <el-table-column prop="immediateReductionPrice" label="立减最大折扣金额" min-width="10" align="center"/>
        <el-table-column prop="downloadConditions" label="下载满减条件" min-width="10" align="center"/>
        <el-table-column prop="downloadReductionRates" label="下载折扣率" min-width="10" align="center"/>
        <el-table-column prop="downloadReductionPrice" label="下载最大折扣金额" min-width="10" align="center"/>
        <el-table-column prop="downloadMinUsePrice" label="下载最低使用金额" min-width="10" align="center"/>
        <el-table-column prop="sku" label="SKU" min-width="10" align="center"/>


      </el-table>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import {DataLine} from "@element-plus/icons-vue";
import type {PriceMonitor} from "@/types/price/priceMonitor.ts";
import {onMounted, ref} from "vue";
import {priceAnalyzeData} from "@api/price/priceMonitor.ts";

const tableData = ref<PriceMonitor[]>([]);
const loading = ref(false)

const priceAnalyze = async () => {
  loading.value = true
  try {
    const response = await priceAnalyzeData();
    if (response.success) {
      tableData.value = response.data || [];
    } else {
      ElMessage.error(response.msg || '获取价格监控数据失败')
    }
  } catch (err: any) {
    ElMessage.error('获取价格监控数据失败');
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  priceAnalyze()
})
</script>