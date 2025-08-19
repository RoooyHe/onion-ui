<template>
  <div ref="chartRef" style="width: 100%; height: 400px"></div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, nextTick } from 'vue';
import * as echarts from 'echarts';
import type { ReturnProductStatisticsDTO } from '@/types/return/static.ts';

const props = defineProps<{ data: ReturnProductStatisticsDTO[] }>();

const chartRef = ref<HTMLElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

const initChart = () => {
  if (!chartRef.value) return;
  chartInstance = echarts.init(chartRef.value);
};

const renderChart = () => {
  if (!chartInstance || !props.data.length) {
    console.log('图表数据为空或实例未初始化');
    return;
  }

  // 处理数据：退货数转为负数以实现双向效果
  const returnCountData = props.data.map(item => -item.returnCount);
  // 退货率也放大100倍显示
  const returnRateData = props.data.map(item => item.returnRate * 100);

  const option = {
    title: {
      text: '退货商品分布',
      left: 'center',
      top: 10
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: any[]) => {
        const productName = params[0].name;
        const returnCount = Math.abs(params[0].value);
        // 还原退货率的实际值
        const returnRate = (params[1].value / 100).toFixed(4);
        return `${productName}<br/>
               退货数: ${returnCount}<br/>
               退货率: ${(parseFloat(returnRate) * 100).toFixed(2)}%`;
      }
    },
    legend: {
      data: ['退货数', '退货率'],
      bottom: 10, // 移到底部
      left: 'center'
    },
    grid: {
      left: '150',
      right: '100',
      top: '60', // 调整顶部边距，为标题留出空间
      bottom: '60' // 增加底部边距，为图例留出空间
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => {
          return Math.abs(value).toString();
        }
      }
    },
    yAxis: {
      type: 'category',
      data: props.data.map(item => item.productName),
      axisLabel: {
        interval: 0,
        fontSize: 12
      }
    },
    series: [
      {
        name: '退货数',
        type: 'bar',
        stack: '总量',
        label: {
          show: true,
          position: 'left',
          formatter: (params: any) => Math.abs(params.value).toString(),
          color: '#5470c6' // 左边柱子保持白色
        },
        itemStyle: {
          color: '#5470c6'
        },
        data: returnCountData
      },
      {
        name: '退货率',
        type: 'bar',
        stack: '总量',
        label: {
          show: true,
          position: 'right',
          formatter: (params: any) => `${params.value.toFixed(1)}%`,
          color: '#9acd32' // 黄绿色 (YellowGreen)
        },
        itemStyle: {
          color: '#91cc75'
        },
        data: returnRateData
      }
    ]
  };

  chartInstance.setOption(option, true);
};

watch(
    () => props.data,
    (newData) => {
      console.log('柱状图数据更新:', newData);
      if (newData && newData.length > 0) {
        nextTick(() => {
          renderChart();
        });
      }
    },
    { deep: true, immediate: true }
);

onMounted(() => {
  initChart();
  nextTick(() => {
    renderChart();
  });

  const handleResize = () => {
    if (chartInstance) {
      chartInstance.resize();
    }
  };

  window.addEventListener('resize', handleResize);

  // 组件卸载时清理
  // onUnmounted(() => {
  //   window.removeEventListener('resize', handleResize);
  //   chartInstance?.dispose();
  // });
});
</script>
