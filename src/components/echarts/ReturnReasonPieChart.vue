<template>
  <div ref="pieChartRef" style="width: 100%; height: 400px"></div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, nextTick } from 'vue';
import * as echarts from 'echarts';
import type { ReturnReasonStatisticsDTO } from '@/types/return/static.ts';

const props = defineProps<{ data: ReturnReasonStatisticsDTO[] }>();

const pieChartRef = ref<HTMLElement | null>(null);
let pieChartInstance: echarts.ECharts | null = null;

const initChart = () => {
  if (!pieChartRef.value) return;
  pieChartInstance = echarts.init(pieChartRef.value);
};

const renderChart = () => {
  if (!pieChartInstance || !props.data || props.data.length === 0) {
    console.log('饼图数据为空或实例未初始化:', props.data);
    return;
  }

  const chartData = props.data.map(item => ({
    name: item.reasonText,
    value: item.reasonCount
  }));

  const option = {
    title: {
      text: '退货原因分布',
      left: 'center',
      top: 10
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      type: 'scroll',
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
        name: '退货原因',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'], // 饼图居中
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
            return `${params.name}\n${params.value}`;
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

  pieChartInstance.setOption(option, true);
};

watch(
    () => props.data,
    (newData) => {
      console.log('饼图数据更新:', newData);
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
    if (pieChartInstance) {
      pieChartInstance.resize();
    }
  };

  window.addEventListener('resize', handleResize);
});
</script>
