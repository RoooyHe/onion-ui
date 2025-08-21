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
import { ref, onMounted, watch, nextTick } from 'vue';
import * as echarts from 'echarts';
import type { OrderStaticDTO } from '@/types/return/static.ts';

const props = defineProps<{ data: OrderStaticDTO }>();

const chartRef = ref<HTMLElement | null>(null);
let chart: echarts.ECharts | null = null;

const initChart = () => {
  if (!chartRef.value) return;
  chart = echarts.init(chartRef.value);
};

const renderChart = () => {
  if (!chart || !props.data.orderCountByShop) return;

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

  // 转换数据格式
  const chartData = Object.entries(shopData).map(([name, value]) => ({
    name,
    value
  }));

  const option = {
    title: {
      text: '店铺订单分布',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 14,
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      type: 'scroll', // 启用滚动图例
      orient: 'horizontal', // 水平排列
      left: 'center',
      bottom: 10, // 放在底部
      width: '90%',
      pageIconSize: 12,
      pageTextStyle: {
        color: '#333'
      },
      textStyle: {
        fontSize: 11,
        width: 80,
        overflow: 'truncate'
      },
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 8
    },
    series: [
      {
        name: '订单占比',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 5,
          borderColor: '#fff',
          borderWidth: 1
        },
        label: {
          show: true,
          position: 'outside',
          formatter: (params: any) => {
            return `{name|${params.name}}\n{value|${params.percent.toFixed(1)}%}`;
          },
          rich: {
            name: {
              fontSize: 12,
              color: '#333'
            },
            value: {
              fontSize: 11,
              color: '#666',
              align: 'center'
            }
          },
          fontSize: 11,
          lineHeight: 14
        },
        labelLine: {
          show: true,
          length: 15,
          length2: 10
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 12,
            fontWeight: 'bold'
          }
        },
        data: chartData
      }
    ]
  };

  chart.setOption(option, true);
};

onMounted(() => {
  initChart();
  nextTick(() => {
    renderChart();
  });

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
      nextTick(() => {
        renderChart();
      });
    },
    { deep: true, immediate: true }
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
  color: #5470c6;
}

.secondary-color {
  color: #9acd32;
}

.shop-pie-chart {
  width: 100%;
  height: 350px;
}

.stats-item:hover {
  background-color: #f9f9f9;
  border-radius: 4px;
  padding: 8px;
}

/* 自定义滚动图例样式 */
:deep(.echarts legend_SCROLL) {
  position: relative;
}

:deep(.echarts .ec-scrollable-legend-page-btn) {
  width: 12px;
  height: 12px;
}

:deep(.echarts .ec-scrollable-legend-page-text) {
  font-size: 11px;
}
</style>
