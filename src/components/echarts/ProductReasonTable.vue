<template>
  <el-table :data="props.data" border style="width: 100%">
    <el-table-column prop="productName" label="商品名称"/>
    <el-table-column prop="reasonCodeText" label="退货原因"/>
    <el-table-column prop="returnCount" label="退货数量"/>
  </el-table>
</template>

<script setup lang="ts">
import type {ReturnClassisStaticDTO} from '@/types/return/static.ts';

const props = defineProps<{ data: ReturnClassisStaticDTO[] }>();
</script>
