<script setup>
import { ref, onMounted, watch } from 'vue';
import * as echarts from 'echarts';
import { Thermometer, Wind, Activity } from 'lucide-vue-next';

const chartRef = ref(null);
let chart = null;

const props = defineProps({
  selectedDate: {
    type: String,
    default: '2026-05-13'
  }
});

const healthData = ref([]);
const riskScore = ref(35);
const currentMetrics = ref({
  aqi: 85,
  tempDrop: 'Low',
  sleepStatus: 'Normal'
});

onMounted(async () => {
  try {
    const response = await fetch('/health_dashboard_data.json');
    healthData.value = await response.json();
    updateData();
  } catch (e) {
    console.error('Failed to load risk data:', e);
  }
  
  chart = echarts.init(chartRef.value);
  renderChart();
  window.addEventListener('resize', () => chart && chart.resize());
});

watch(() => props.selectedDate, () => {
  updateData();
});

const updateData = () => {
  if (!healthData.value.length) return;
  
  const currentIndex = healthData.value.findIndex(d => d.Date === props.selectedDate);
  const current = healthData.value[currentIndex] || healthData.value[healthData.value.length - 1];
  const prev = healthData.value[currentIndex - 1] || current;

  // 1. Calculate AQI (mocked based on weather if not present)
  currentMetrics.value.aqi = current.weather === 'Rainy' ? 45 : (current.weather === 'Cloudy' ? 70 : 95);

  // 2. Calculate Temp Drop
  const tempDiff = current.temperature - prev.temperature;
  currentMetrics.value.tempDrop = tempDiff < -3 ? '大幅降温' : (tempDiff < 0 ? '微降' : '平稳');

  // 3. Sleep Status
  currentMetrics.value.sleepStatus = current.sleep_score < 70 ? '睡眠不佳' : '睡眠良好';

  // 4. Calculate Risk Score (0-100)
  let score = 20; // base risk
  if (currentMetrics.value.aqi > 80) score += 20;
  if (currentMetrics.value.tempDrop === '大幅降温') score += 30;
  if (currentMetrics.value.sleepStatus === '睡眠不佳') score += 20;
  
  riskScore.value = Math.min(100, score);
  
  renderChart();
};

const renderChart = () => {
  if (!chart) return;
  
  const option = {
    tooltip: {
      formatter: '{a} <br/>{b} : {c}%'
    },
    series: [
      {
        name: 'Risk Level',
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        center: ['50%', '75%'],
        radius: '100%',
        min: 0,
        max: 100,
        splitNumber: 2,
        axisLine: {
          lineStyle: {
            width: 12,
            color: [
              [0.3, '#10b981'], // Low risk: Green
              [0.7, '#f59e0b'], // Medium risk: Yellow
              [1, '#ef4444']    // High risk: Red
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 16,
          offsetCenter: [0, '-60%'],
          itemStyle: { color: '#334155' }
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        title: { show: false },
        detail: {
          offsetCenter: [0, '25%'],
          fontSize: 16,
          fontWeight: '900',
          color: '#1e293b',
          formatter: '{value}%',
        },
        data: [{ value: riskScore.value }]
      }
    ]
  };

  chart.setOption(option);
};
</script>

<template>
  <div class="bg-white rounded-[2rem] p-4 border border-slate-100 shadow-sm h-full flex flex-col relative overflow-hidden">
    <!-- Header -->
    <div class="flex justify-between items-start shrink-0">
      <div>
        <h3 class="font-bold text-slate-800 text-sm leading-tight">健康风险</h3>
        <p class="text-[10px] text-slate-400 mt-0.5">未来 3 天预测</p>
      </div>
      <div class="p-1.5 bg-orange-50 rounded-xl">
        <Thermometer class="w-3.5 h-3.5 text-orange-500" />
      </div>
    </div>
    
    <!-- Chart Area -->
    <div class="flex-1 relative w-full my-1 min-h-0">
      <div ref="chartRef" class="w-full h-full absolute inset-0"></div>
    </div>
    
    <!-- Stats Row -->
    <div class="grid grid-cols-3 gap-2 mt-auto shrink-0">
      <div class="bg-slate-50/80 px-1 py-2 rounded-2xl text-center border border-slate-100/50">
        <Wind class="w-3 h-3 mx-auto text-slate-400 mb-1" />
        <p class="text-[10px] text-slate-600 font-black leading-none">空气质量 {{ currentMetrics.aqi }}</p>
      </div>
      <div class="bg-slate-50/80 px-1 py-2 rounded-2xl text-center border border-slate-100/50">
        <Thermometer class="w-3 h-3 mx-auto text-slate-400 mb-1" />
        <p class="text-[10px] text-slate-600 font-black leading-none">{{ currentMetrics.tempDrop }}</p>
      </div>
      <div class="bg-slate-50/80 px-1 py-2 rounded-2xl text-center border border-slate-100/50">
        <Activity class="w-3 h-3 mx-auto text-slate-400 mb-1" />
        <p class="text-[10px] text-slate-600 font-black leading-none">{{ currentMetrics.sleepStatus }}</p>
      </div>
    </div>
  </div>
</template>
