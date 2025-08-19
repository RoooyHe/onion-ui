<template>
  <el-card>
    <el-row :gutter="20">
      <!-- 左侧：订单统计数据 -->
      <el-col :span="12">
        <h3 class="stats-title">订单统计数据</h3>
        <div class="stats-item">
          <span class="stats-label">总订单数:</span>
          <span class="stats-value primary-color">{{ props.data.orderCount }}</span>
        </div>
        <div class="stats-item">
          <span class="stats-label">销售总量:</span>
          <span class="stats-value primary-color">{{ props.data.orderSales }}</span>
        </div>
        <div class="stats-item">
          <span class="stats-label">退货数:</span>
          <span class="stats-value secondary-color">{{ props.data.returnCount }}</span>
        </div>
        <div class="stats-item">
          <span class="stats-label">退货总量:</span>
          <span class="stats-value secondary-color">{{ props.data.returnSales }}</span>
        </div>
        <div class="stats-item">
          <span class="stats-label">退货率:</span>
          <span class="stats-value secondary-color">{{ (props.data.returnRate * 100).toFixed(2) }}%</span>
        </div>
      </el-col>

      <!-- 右侧：店铺订单分布饼图 -->
      <el-col :span="12">
        <div ref="chartRef" class="shop-pie-chart"></div>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import * as echarts from 'echarts';
import type { OrderStaticDTO } from '@/types/return/static.ts';

// 修复：只定义一次props，使用正确的类型
const props = defineProps<{ data: OrderStaticDTO }>();

const chartRef = ref<HTMLElement | null>(null);
let chart: echarts.ECharts | null = null;

const renderChart = () => {
  // 修复：使用正确的数据路径
  if (!chartRef.value || !props.data.orderCountByShop) return;

  if (!chart) {
    chart = echarts.init(chartRef.value);
  }

  // 修复：使用 orderCountByShop 数据
  const shopData = props.data.orderCountByShop;

  // 检查是否有数据
  if (Object.keys(shopData).length === 0) {
    chart.clear();
    chart.setOption({
      title: {
        text: '暂无店铺数据',
        left: 'center',
        top: 'center'
      }
    });
    return;
  }

  const option = {
    title: {
      text: '店铺订单分布',
      left: 'center',
      textStyle: {
        fontSize: 14,
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    legend: {
      show: false, // 在卡片中隐藏图例以节省空间
    },
    series: [
      {
        name: '订单数',
        type: 'pie',
        radius: ['40%', '70%'], // 环形饼图更节省空间
        center: ['50%', '55%'],
        data: Object.entries(shopData).map(([name, value]) => ({
          name,
          value,
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
        label: {
          show: true,
          position: 'outside',
          formatter: '{b}\n{c}',
          fontSize: 10,
          color: '#333'
        },
        labelLine: {
          show: true
        },
        // 使用主题色
        itemStyle: {
          color: (params: any) => {
            // 为不同的扇区使用不同的颜色
            const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de'];
            return colors[params.dataIndex % colors.length];
          }
        }
      },
    ],
  };

  chart.setOption(option, true); // 强制更新
};

onMounted(() => {
  renderChart();

  // 添加窗口大小调整监听
  const handleResize = () => {
    if (chart) {
      chart.resize();
    }
  };
  window.addEventListener('resize', handleResize);
});

watch(
    () => props.data.orderCountByShop,
    () => {
      renderChart();
    },
    { deep: true }
);
</script>

<style scoped>
.stats-title {
  color: #333;
  margin-bottom: 20px;
  font-size: 18px;
  font-weight: 600;
}

.stats-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.stats-item:last-child {
  border-bottom: none;
}

.stats-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.stats-value {
  font-size: 16px;
  font-weight: 600;
}

.primary-color {
  color: #5470c6; /* 主要颜色 - 蓝色 */
}

.secondary-color {
  color: #9acd32; /* 次要颜色 - 黄绿色 */
}

.shop-pie-chart {
  width: 100%;
  height: 250px; /* 调整高度适应卡片 */
}

/* 悬停效果 */
.stats-item:hover {
  background-color: #f9f9f9;
  border-radius: 4px;
  padding: 8px;
}
</style>
