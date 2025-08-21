<!-- views/ad/AdStrategyView.vue -->

<template>
  <div class="ad-strategy-view">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon">
              <DataLine/>
            </el-icon>
            <span class="card=title">广告组监控策略管理</span>
          </div>
          <div class="action-buttons">
            <el-button
                type="primary"
                @click="dialogVisible = true"
                :icon="Plus"
            >
              新增关键词
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="strategies" border style="width: 100%">
        <el-table-column prop="strategyName" label="策略名称"></el-table-column>
        <el-table-column prop="adGroup" label="广告组"></el-table-column>
        <el-table-column prop="strategyType" label="策略类型"></el-table-column>
        <el-table-column prop="enabled" label="是否启用">
          <template #default="scope">
            <el-tag :type="scope.row.enabled ? 'success' : 'danger'">
              {{ scope.row.enabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间"></el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="editStrategy(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteStrategy(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
          layout="prev, pager, next"
          :total="total"
          :page-size="pageSize"
          @current-change="fetchData"
      />

    </el-card>




    <!-- 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" title="编辑/添加策略" width="50%">
      <el-form :model="currentStrategy" label-width="120px">
        <el-form-item label="策略名称">
          <el-input v-model="currentStrategy.strategyName"/>
        </el-form-item>
        <el-form-item label="广告组">
          <el-input v-model="currentStrategy.adGroup"/>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="currentStrategy.strategyType">
            <el-option label="默认策略" value="DEFAULT"/>
            <el-option label="自定义策略" value="CUSTOM"/>
            <el-option label="模板策略" value="TEMPLATE"/>
          </el-select>
        </el-form-item>
        <el-form-item label="CTR 最小">
          <el-input-number v-model="currentStrategy.ctrMinThreshold"/>
        </el-form-item>
        <el-form-item label="CTR 最大">
          <el-input-number v-model="currentStrategy.ctrMaxThreshold"/>
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="currentStrategy.enabled"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveStrategy">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from 'vue';
import {ElMessage} from 'element-plus';
import type {AdGroupMonitorStrategy,} from '@/types/ad/AdGroupMonitorStrategy';
import {createStrategy, getStrategies, updateStrategy} from "@api/ad/strategy.ts";
import {DataLine, Plus} from "@element-plus/icons-vue";

const strategies = ref<AdGroupMonitorStrategy[]>([]);
const total = ref(0);
const pageSize = ref(10);
const dialogVisible = ref(false);
const currentStrategy = ref<Partial<AdGroupMonitorStrategy>>({});

// 获取数据
const fetchData = async (page = 1) => {
  const res = await getStrategies(page - 1, pageSize.value);
  strategies.value = res.content;
  total.value = res.totalElements;
};

onMounted(() => {
  fetchData();
});

// 编辑策略
const editStrategy = (row: AdGroupMonitorStrategy) => {
  currentStrategy.value = {...row};
  dialogVisible.value = true;
};

// 保存策略
const saveStrategy = async () => {
  if (currentStrategy.value.id) {
    await updateStrategy(currentStrategy.value.id, currentStrategy.value as AdGroupMonitorStrategy);
  } else {
    await createStrategy(currentStrategy.value as AdGroupMonitorStrategy);
  }
  dialogVisible.value = false;
  fetchData();
  ElMessage.success('保存成功');
};

// 删除策略
const deleteStrategy = async (id: string) => {
  await deleteStrategy(id);
  fetchData();
  ElMessage.success('删除成功');
};
</script>

<style scoped>
.ad-strategy-view {
  padding: 20px;
}
</style>
