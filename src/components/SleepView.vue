<script setup>
import { ref, onMounted, computed, watch, nextTick } from 'vue';
import { Moon, Clock, Bed, Sun, ArrowLeft, ArrowRight, Activity, Calendar } from 'lucide-vue-next';
import * as echarts from 'echarts';

const selectedDate = ref('2026-05-13');
const healthData = ref([]);
const currentData = ref(null);
const chartRef = ref(null);
let chart = null;

onMounted(async () => {
  try {
    const response = await fetch('/health_dashboard_data.json');
    healthData.value = await response.json();
    
    if (healthData.value.length > 0) {
      selectedDate.value = healthData.value[healthData.value.length - 1].Date;
      updateCurrentData();
    }
  } catch (e) {
    console.error('Failed to load health data:', e);
  }
});

const updateCurrentData = async () => {
  currentData.value = healthData.value.find(d => d.Date === selectedDate.value) || null;
  // Use nextTick to ensure the chart container is rendered in the DOM
  await nextTick();
  renderChart();
};

watch(selectedDate, () => {
  updateCurrentData();
});

const prevDay = () => {
  const currentIndex = healthData.value.findIndex(d => d.Date === selectedDate.value);
  if (currentIndex > 0) {
    selectedDate.value = healthData.value[currentIndex - 1].Date;
  }
};

const nextDay = () => {
  const currentIndex = healthData.value.findIndex(d => d.Date === selectedDate.value);
  if (currentIndex >= 0 && currentIndex < healthData.value.length - 1) {
    selectedDate.value = healthData.value[currentIndex + 1].Date;
  }
};

const canGoPrev = computed(() => {
  return healthData.value.findIndex(d => d.Date === selectedDate.value) > 0;
});

const canGoNext = computed(() => {
  const index = healthData.value.findIndex(d => d.Date === selectedDate.value);
  return index >= 0 && index < healthData.value.length - 1;
});

const formatTime = (minutes) => {
  if (minutes === undefined || minutes === null) return '--';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
};

const renderChart = () => {
  if (!chartRef.value || !currentData.value) return;
  
  if (!chart) {
    chart = echarts.init(chartRef.value);
    window.addEventListener('resize', () => chart.resize());
  }

  const stages = currentData.value.sleep_stage_details || [];
  
  // Transform data for ECharts (simplified timeline)
  const categoryData = [];
  const seriesData = [];
  
  // Mapping sleep stages to colors and categories
  const stageMap = {
    'Deep': { index: 0, color: '#4f46e5' },
    'Light': { index: 1, color: '#818cf8' },
    'REM': { index: 2, color: '#c7d2fe' },
    'Awake': { index: 3, color: '#fca5a5' }
  };
  
  const categories = ['Deep', 'Light', 'REM', 'Awake'];
  const displayCategories = ['深睡', '浅睡', '快速眼动', '清醒'];

  let currentTime = 0;
  
  stages.forEach((stage, i) => {
    // If it's just duration array, mock timeline
    const duration = stage.duration || 30; // mock duration if missing
    const stageType = stage.type || categories[i % categories.length];
    
    seriesData.push({
      name: displayCategories[categories.indexOf(stageType)] || stageType,
      value: [
        stageMap[stageType]?.index || 1,
        currentTime,
        currentTime + duration,
        duration
      ],
      itemStyle: {
        color: stageMap[stageType]?.color || '#818cf8'
      }
    });
    
    currentTime += duration;
  });

  const option = {
    tooltip: {
      formatter: function (params) {
        return params.marker + params.name + ': ' + params.value[3] + ' mins';
      }
    },
    title: {
      text: '睡眠阶段',
      left: 'center',
      textStyle: { fontSize: 14, color: '#64748b' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '入睡后分钟数',
      splitLine: { show: false }
    },
    yAxis: {
      type: 'category',
      data: displayCategories,
      axisLabel: { color: '#64748b' }
    },
    series: [
      {
        type: 'custom',
        renderItem: function (params, api) {
          const categoryIndex = api.value(0);
          const start = api.coord([api.value(1), categoryIndex]);
          const end = api.coord([api.value(2), categoryIndex]);
          const height = api.size([0, 1])[1] * 0.6;

          return {
            type: 'rect',
            shape: echarts.graphic.clipRectByRect(
              {
                x: start[0],
                y: start[1] - height / 2,
                width: end[0] - start[0],
                height: height
              },
              {
                x: params.coordSys.x,
                y: params.coordSys.y,
                width: params.coordSys.width,
                height: params.coordSys.height
              }
            ),
            style: api.style()
          };
        },
        encode: {
          x: [1, 2],
          y: 0
        },
        data: seriesData
      }
    ]
  };

  chart.setOption(option);
};
</script>

<template>
  <div class="h-full flex flex-col max-w-5xl mx-auto w-full pb-24 md:pb-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
      <div>
        <h1 class="text-3xl font-bold text-slate-900 tracking-tight">睡眠质量报告</h1>
        <p class="text-slate-500 font-medium mt-1">详细的睡眠周期与质量分析</p>
      </div>
      
      <!-- Date Selector -->
      <div class="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm shrink-0">
        <button @click="prevDay" :disabled="!canGoPrev" class="p-2 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-colors">
          <ArrowLeft class="w-5 h-5 text-slate-600" />
        </button>
        <div class="flex items-center gap-2 px-4 font-bold text-slate-700">
          <Calendar class="w-4 h-4 text-indigo-500" />
          {{ selectedDate }}
        </div>
        <button @click="nextDay" :disabled="!canGoNext" class="p-2 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-colors">
          <ArrowRight class="w-5 h-5 text-slate-600" />
        </button>
      </div>
    </header>

    <div v-if="!currentData" class="flex items-center justify-center h-64">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>

    <div v-if="currentData" class="flex-1 overflow-y-auto pr-2 custom-scrollbar">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">
        <!-- Sleep Score -->
        <div class="bg-indigo-600 p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl text-white shadow-xl shadow-indigo-200">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-white/20 rounded-xl"><Moon class="w-5 h-5 text-white" /></div>
            <span class="text-sm font-bold text-indigo-100">睡眠评分</span>
          </div>
          <div class="flex items-baseline gap-2">
            <span class="text-4xl font-black text-white">{{ currentData.sleep_score || '--' }}</span>
            <span class="text-sm font-bold text-indigo-200">/ 100</span>
          </div>
        </div>

        <!-- Total Duration -->
        <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-indigo-50 rounded-xl"><Clock class="w-5 h-5 text-indigo-500" /></div>
            <span class="text-sm font-bold text-slate-500">总睡眠时长</span>
          </div>
          <div class="text-2xl font-bold text-slate-900">
            {{ formatTime(currentData.sleep_total_duration) }}
          </div>
        </div>

        <!-- Deep Sleep -->
        <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-emerald-50 rounded-xl"><Bed class="w-5 h-5 text-emerald-500" /></div>
            <span class="text-sm font-bold text-slate-500">深睡时长</span>
          </div>
          <div class="text-2xl font-bold text-slate-900">
            {{ formatTime(currentData.sleep_deep_duration) }}
          </div>
        </div>

        <!-- Awake Time -->
        <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-rose-50 rounded-xl"><Sun class="w-5 h-5 text-rose-500" /></div>
            <span class="text-sm font-bold text-slate-500">清醒时长</span>
          </div>
          <div class="text-2xl font-bold text-slate-900">
            {{ formatTime(currentData.sleep_awake_duration) }}
          </div>
        </div>
      </div>

      <!-- Sleep Chart -->
      <div class="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm mt-4 sm:mt-8">
        <h3 class="font-bold text-lg sm:text-xl text-slate-900 mb-4 sm:mb-6">睡眠周期时间线</h3>
        <div ref="chartRef" class="w-full h-[250px] sm:h-[300px]"></div>
      </div>
      
      <!-- Detailed Metrics -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-4 sm:mt-8">
        <div class="bg-slate-50 p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100">
          <h4 class="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Activity class="w-5 h-5 text-indigo-500" /> 睡眠阶段明细
          </h4>
          <ul class="space-y-3 sm:space-y-4">
            <li class="flex justify-between items-center pb-3 border-b border-slate-200">
              <span class="text-slate-500 font-medium">浅睡时长</span>
              <span class="font-bold text-slate-800">{{ formatTime(currentData.sleep_light_duration) }}</span>
            </li>
            <li class="flex justify-between items-center pb-3 border-b border-slate-200">
              <span class="text-slate-500 font-medium">快速眼动 (REM)</span>
              <span class="font-bold text-slate-800">{{ formatTime(currentData.sleep_rem_duration || 0) }}</span>
            </li>
            <li class="flex justify-between items-center">
              <span class="text-slate-500 font-medium">入睡时间</span>
              <span class="font-bold text-slate-800">23:30 (预估)</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
