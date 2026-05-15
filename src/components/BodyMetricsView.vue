<script setup>
import { ref, onMounted, computed, watch, nextTick } from 'vue';
import { ArrowLeft, ArrowRight, Flame, Footprints, Droplets, Dumbbell, Activity, Calendar } from 'lucide-vue-next';
import HeartRateChart from './HeartRateChart.vue';
import BodyFatCard from './BodyFatCard.vue';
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
  await nextTick();
  renderActivityChart();
};

watch(selectedDate, updateCurrentData);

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

const canGoPrev = computed(() => healthData.value.findIndex(d => d.Date === selectedDate.value) > 0);
const canGoNext = computed(() => {
  const index = healthData.value.findIndex(d => d.Date === selectedDate.value);
  return index >= 0 && index < healthData.value.length - 1;
});

// Mock body composition if missing
const bodyMetrics = computed(() => {
  return {
    weight: currentData.value?.weight || 61.5,
    fat_rate: currentData.value?.fat_rate || 9.2,
    bmi: currentData.value?.bmi || 19.2,
    moisture_rate: currentData.value?.moisture_rate || 65.4,
    bone_mass: currentData.value?.bone_mass || 2.8,
    protein_rate: currentData.value?.protein_rate || 18.5,
    basal_metabolism: currentData.value?.basal_metabolism || 1450
  };
});

const renderActivityChart = () => {
  if (!chartRef.value || !currentData.value) return;
  
  if (!chart) {
    chart = echarts.init(chartRef.value);
    window.addEventListener('resize', () => chart.resize());
  }

  const hours = Array.from({length: 24}, (_, i) => `${i}:00`);
  const steps = currentData.value.hourly_steps || Array(24).fill(0);
  const calories = currentData.value.hourly_calories || Array(24).fill(0);

  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['步数', '卡路里 (kcal)'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '5%', containLabel: true },
    xAxis: {
      type: 'category',
      data: hours,
      axisLabel: { color: '#64748b' },
      axisLine: { lineStyle: { color: '#e2e8f0' } }
    },
    yAxis: [
      {
        type: 'value',
        name: '步数',
        position: 'left',
        splitLine: { lineStyle: { type: 'dashed', color: '#f1f5f9' } },
        axisLabel: { color: '#64748b' }
      },
      {
        type: 'value',
        name: '卡路里',
        position: 'right',
        splitLine: { show: false },
        axisLabel: { color: '#64748b' }
      }
    ],
    series: [
      {
        name: '步数',
        type: 'bar',
        data: steps,
        itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] }
      },
      {
        name: '卡路里 (kcal)',
        type: 'line',
        yAxisIndex: 1,
        data: calories,
        smooth: true,
        itemStyle: { color: '#f59e0b' },
        lineStyle: { width: 3 }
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
        <h1 class="text-3xl font-bold text-slate-900 tracking-tight">身体体征数据</h1>
        <p class="text-slate-500 font-medium mt-1">身体活动与体脂成分分析</p>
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

    <div v-else class="flex-1 overflow-y-auto pr-2 custom-scrollbar">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">
        <!-- Daily Steps -->
        <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-blue-50 rounded-xl"><Footprints class="w-5 h-5 text-blue-500" /></div>
            <span class="text-sm font-bold text-slate-500">今日步数</span>
          </div>
          <div class="text-3xl font-black text-slate-900">
            {{ currentData.steps || '--' }}
          </div>
        </div>

        <!-- Calories -->
        <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-amber-50 rounded-xl"><Flame class="w-5 h-5 text-amber-500" /></div>
            <span class="text-sm font-bold text-slate-500">消耗热量</span>
          </div>
          <div class="flex items-baseline gap-2">
            <span class="text-3xl font-black text-slate-900">{{ currentData.calories || '--' }}</span>
            <span class="text-sm font-bold text-slate-400">千卡</span>
          </div>
        </div>

        <!-- Heart Rate Range -->
        <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm col-span-1 lg:col-span-2">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-rose-50 rounded-xl"><Activity class="w-5 h-5 text-rose-500" /></div>
            <span class="text-sm font-bold text-slate-500">心率范围 (最低 - 最高)</span>
          </div>
          <div class="flex items-center justify-between mt-2">
            <div class="text-center">
              <span class="text-2xl font-black text-slate-900">{{ currentData.min_hr || '--' }}</span>
              <p class="text-xs text-slate-400 font-bold uppercase">Min</p>
            </div>
            <div class="flex-1 px-4 sm:px-6">
              <div class="h-2 w-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-400 rounded-full"></div>
            </div>
            <div class="text-center">
              <span class="text-2xl font-black text-slate-900">{{ currentData.max_hr || '--' }}</span>
              <p class="text-xs text-slate-400 font-bold uppercase">Max</p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <!-- Heart Rate Chart (Migrated from Overview) -->
        <div class="col-span-1 h-[250px] sm:h-[280px]">
          <HeartRateChart 
            :hrData="currentData.hourly_heart_rate?.filter(v => v !== null) || []" 
            :currentHr="currentData.avg_hr" 
          />
        </div>
        
        <!-- Body Fat Card (Migrated from Overview) -->
        <div class="col-span-1 h-[250px] sm:h-[280px]">
          <BodyFatCard :metrics="bodyMetrics" />
        </div>

        <!-- Detailed Body Composition -->
        <div class="col-span-1 bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-center">
          <h3 class="font-bold text-slate-800 mb-4 sm:mb-6 flex items-center gap-2">
            <Dumbbell class="w-5 h-5 text-amber-500" /> 体脂成分明细
          </h3>
          <div class="space-y-4 sm:space-y-5">
            <div class="flex justify-between items-center">
              <div class="flex items-center gap-2 text-slate-500 font-medium text-sm">
                <Droplets class="w-4 h-4 text-blue-400" /> 水分率
              </div>
              <span class="font-bold text-slate-800">{{ bodyMetrics.moisture_rate }}%</span>
            </div>
            <div class="flex justify-between items-center">
              <div class="flex items-center gap-2 text-slate-500 font-medium text-sm">
                <Dumbbell class="w-4 h-4 text-slate-400" /> 骨量
              </div>
              <span class="font-bold text-slate-800">{{ bodyMetrics.bone_mass }}kg</span>
            </div>
            <div class="flex justify-between items-center">
              <div class="flex items-center gap-2 text-slate-500 font-medium text-sm">
                <Activity class="w-4 h-4 text-emerald-400" /> 蛋白质率
              </div>
              <span class="font-bold text-slate-800">{{ bodyMetrics.protein_rate }}%</span>
            </div>
            <div class="flex justify-between items-center pt-2 border-t border-slate-100">
              <div class="flex items-center gap-2 text-slate-500 font-medium text-sm">
                <Flame class="w-4 h-4 text-rose-400" /> 基础代谢
              </div>
              <span class="font-bold text-slate-800 text-sm">{{ bodyMetrics.basal_metabolism }} kcal</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Activity Timeline Chart -->
      <div class="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm mt-4 sm:mt-8">
        <h3 class="font-bold text-lg sm:text-xl text-slate-900 mb-4 sm:mb-6">24小时活动记录</h3>
        <div ref="chartRef" class="w-full h-[250px] sm:h-[300px]"></div>
      </div>
    </div>
  </div>
</template>
