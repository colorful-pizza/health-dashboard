<script setup>
import { ref, onMounted, watch } from 'vue';
import * as echarts from 'echarts';
import { Activity } from 'lucide-vue-next';

const props = defineProps({
  selectedDate: {
    type: String,
    default: '2026-05-13'
  }
});

const chartRef = ref(null);
const isLoading = ref(true);
let chart = null;
let rawHealthData = [];
let rawScreenData = [];

onMounted(async () => {
  try {
    const [healthRes, screenRes] = await Promise.all([
      fetch('/health_dashboard_data.json'),
      fetch('/Xiaomi_HyperOS_April_ScreenTime_Full.json')
    ]);
    
    rawHealthData = await healthRes.json();
    rawScreenData = await screenRes.json();
    
    isLoading.value = false;
    setTimeout(() => {
      chart = echarts.init(chartRef.value);
      updateChart();
      window.addEventListener('resize', () => chart && chart.resize());
    }, 100);
  } catch (error) {
    console.error("Error loading scatter data", error);
    isLoading.value = false;
  }
});

watch(() => props.selectedDate, () => {
  if (!isLoading.value) updateChart();
});

const updateChart = () => {
  if (!chart || !rawHealthData.length) return;

  const scatterData = [];
  let currentPoint = null;
  
  // Plot historical points up to selectedDate
  const targetIndex = rawHealthData.findIndex(d => d.Date === props.selectedDate);
  const dataSlice = targetIndex !== -1 ? rawHealthData.slice(0, targetIndex + 1) : rawHealthData;

  dataSlice.forEach(hDay => {
    const sDay = rawScreenData.find(s => s.date === hDay.Date);
    if (sDay && hDay.sleep_total_duration && hDay.sleep_total_duration > 0) {
      let nightScreenMins = 0;
      if (sDay.hourly_usage) {
        nightScreenMins = (sDay.hourly_usage[21] || 0) + (sDay.hourly_usage[22] || 0) + (sDay.hourly_usage[23] || 0);
      }
      const deepSleepRatio = (hDay.sleep_deep_duration / hDay.sleep_total_duration) * 100;
      
      const point = [nightScreenMins, deepSleepRatio.toFixed(1)];
      scatterData.push(point);
      
      if (hDay.Date === props.selectedDate) {
        currentPoint = point;
      }
    }
  });

  const option = {
    title: { show: false },
    tooltip: {
      trigger: 'item',
      formatter: function (params) {
        return `睡前屏幕时间: ${params.value[0]} 分钟<br/>深睡比例: ${params.value[1]}%`;
      }
    },
    grid: { left: '15%', right: '10%', bottom: '15%', top: '10%' },
    xAxis: {
      name: '屏幕时间 (分钟)',
      nameLocation: 'middle',
      nameGap: 25,
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed', color: '#f1f5f9' } },
      axisLabel: { color: '#64748b', fontSize: 10 }
    },
    yAxis: {
      name: '深睡 %',
      nameLocation: 'middle',
      nameGap: 30,
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed', color: '#f1f5f9' } },
      axisLabel: { color: '#64748b', fontSize: 10 }
    },
    series: [
      {
        type: 'scatter',
        symbolSize: (data, params) => {
          return currentPoint && data[0] === currentPoint[0] && data[1] === currentPoint[1] ? 16 : 8;
        },
        itemStyle: {
          color: (params) => {
            const isCurrent = currentPoint && params.value[0] === currentPoint[0] && params.value[1] === currentPoint[1];
            return isCurrent ? '#f43f5e' : new echarts.graphic.RadialGradient(0.4, 0.3, 1, [
              { offset: 0, color: '#818cf8' },
              { offset: 1, color: '#4f46e5' }
            ]);
          },
          opacity: 0.8,
          shadowBlur: 10,
          shadowColor: 'rgba(79, 70, 229, 0.3)',
          shadowOffsetY: 5
        },
        data: scatterData
      },
      {
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: { color: '#ef4444', width: 2, type: 'dashed', opacity: 0.5 },
        data: [[0, 30], [120, 20]]
      }
    ]
  };
  
  chart.setOption(option);
};
</script>

<template>
  <div class="bg-white p-4 sm:p-5 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden h-full flex flex-col">
    <div class="flex items-center gap-2 mb-2">
      <div class="p-1.5 bg-indigo-50 rounded-lg hidden sm:block">
        <Activity class="w-4 h-4 text-indigo-500" />
      </div>
      <div>
        <h3 class="font-bold text-slate-800 text-sm">睡眠质量矩阵</h3>
        <p class="text-[9px] sm:text-[10px] text-slate-500 font-medium mt-0.5">屏幕时间影响分析</p>
      </div>
    </div>
    
    <div v-if="isLoading" class="flex-1 flex items-center justify-center">
      <div class="w-6 h-6 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
    </div>
    
    <div v-else class="flex-1 w-full relative min-h-[110px]">
      <div ref="chartRef" class="absolute inset-0 w-full h-full"></div>
    </div>
  </div>
</template>
