<script setup>
import { ref, onMounted, computed, watch, nextTick } from 'vue';
import { ArrowLeft, ArrowRight, Brain, HeartPulse, Activity, Calendar, Moon, Sparkles } from 'lucide-vue-next';
import * as echarts from 'echarts';

const selectedDate = ref('2026-05-13');
const healthData = ref([]);
const currentData = ref(null);
const pieChartRef = ref(null);
const lineChartRef = ref(null);
let pieChart = null;
let lineChart = null;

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
  renderCharts();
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

const getStressLevelLabel = (score) => {
  if (score < 40) return { label: '放松', color: 'text-emerald-500' };
  if (score < 60) return { label: '轻度压力', color: 'text-blue-500' };
  if (score < 80) return { label: '中度压力', color: 'text-amber-500' };
  return { label: '重度压力', color: 'text-rose-500' };
};

const formatTime = (minutes) => {
  if (minutes === undefined || minutes === null) return '--';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
};

const renderCharts = () => {
  if (!currentData.value) return;

  // 1. Stress Distribution Pie Chart
  if (pieChartRef.value) {
    if (!pieChart) {
      pieChart = echarts.init(pieChartRef.value);
      window.addEventListener('resize', () => pieChart.resize());
    }

    const dist = currentData.value.stress_distribution || { relax: 40, mild: 30, moderate: 20, severe: 10 };
    
    pieChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: '5%', left: 'center', icon: 'circle' },
      series: [
        {
          name: '压力等级',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: { show: false, position: 'center' },
          emphasis: {
            label: { show: true, fontSize: 20, fontWeight: 'bold' }
          },
          labelLine: { show: false },
          data: [
            { value: dist.relax || 0, name: '放松', itemStyle: { color: '#10b981' } },
            { value: dist.mild || 0, name: '轻度', itemStyle: { color: '#3b82f6' } },
            { value: dist.moderate || 0, name: '中度', itemStyle: { color: '#f59e0b' } },
            { value: dist.severe || 0, name: '重度', itemStyle: { color: '#ef4444' } }
          ]
        }
      ]
    });
  }

  // 2. Hourly Stress Line Chart
  if (lineChartRef.value) {
    if (!lineChart) {
      lineChart = echarts.init(lineChartRef.value);
      window.addEventListener('resize', () => lineChart.resize());
    }

    const hours = Array.from({length: 24}, (_, i) => `${i}:00`);
    const hourlyStress = currentData.value.hourly_stress || Array(24).fill(null);

    lineChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '10%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: hours,
        boundaryGap: false,
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: { color: '#64748b' }
      },
      yAxis: {
        type: 'value',
        name: '压力值',
        splitLine: { lineStyle: { type: 'dashed', color: '#f1f5f9' } },
        axisLabel: { color: '#64748b' }
      },
      visualMap: {
        top: 10,
        right: 10,
        pieces: [
          { gt: 0, lte: 39, color: '#10b981' },
          { gt: 39, lte: 59, color: '#3b82f6' },
          { gt: 59, lte: 79, color: '#f59e0b' },
          { gt: 79, color: '#ef4444' }
        ],
        outOfRange: { color: '#999' },
        show: false
      },
      series: [
        {
          name: 'Stress',
          type: 'line',
          smooth: true,
          data: hourlyStress,
          markLine: {
            silent: true,
            lineStyle: { color: '#ef4444', type: 'dashed' },
            data: [{ yAxis: 80, label: { formatter: 'Severe Limit' } }]
          }
        }
      ]
    });
  }
};
</script>

<template>
  <div class="h-full flex flex-col max-w-5xl mx-auto w-full pb-24 md:pb-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
      <div>
        <h1 class="text-3xl font-bold text-slate-900 tracking-tight">情绪心理健康</h1>
        <p class="text-slate-500 font-medium mt-1">压力追踪与情绪健康分析</p>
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
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <!-- Avg Stress -->
        <div class="bg-gradient-to-br from-emerald-500 to-teal-600 p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl text-white shadow-xl shadow-emerald-200">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-white/20 rounded-xl"><Brain class="w-5 h-5 text-white" /></div>
            <span class="text-sm font-bold text-emerald-50">平均压力值</span>
          </div>
          <div class="flex items-baseline gap-2">
            <span class="text-4xl sm:text-5xl font-black text-white">{{ currentData.avg_stress || currentData.stress_score || '--' }}</span>
            <span class="text-sm font-bold text-emerald-100">/ 100</span>
          </div>
          <p class="text-emerald-100 text-sm font-medium mt-2">
            当前状态: <span class="font-bold text-white">{{ getStressLevelLabel(currentData.avg_stress || currentData.stress_score || 0).label }}</span>
          </p>
        </div>

        <!-- Max Stress -->
        <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-rose-50 rounded-xl"><Activity class="w-5 h-5 text-rose-500" /></div>
            <span class="text-sm font-bold text-slate-500">最高压力值</span>
          </div>
          <div class="text-3xl sm:text-4xl font-black text-slate-900">
            {{ currentData.max_stress || '--' }}
          </div>
          <p class="text-slate-400 text-sm font-medium mt-2">今日压力峰值</p>
        </div>

        <!-- Min Stress -->
        <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
          <div class="flex items-center gap-3 mb-3 sm:mb-4">
            <div class="p-2 bg-blue-50 rounded-xl"><HeartPulse class="w-5 h-5 text-blue-500" /></div>
            <span class="text-sm font-bold text-slate-500">最低压力值</span>
          </div>
          <div class="text-3xl sm:text-4xl font-black text-slate-900">
            {{ currentData.min_stress || '--' }}
          </div>
          <p class="text-slate-400 text-sm font-medium mt-2">最放松的时刻</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mt-4 sm:mt-8">
        <!-- Stress Distribution Pie Chart -->
        <div class="col-span-1 bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h3 class="font-bold text-slate-800 mb-2">压力分布</h3>
          <p class="text-xs text-slate-400 font-medium mb-4">在不同压力状态下花费的时间</p>
          <div ref="pieChartRef" class="w-full h-[220px] sm:h-[250px]"></div>
        </div>

        <!-- Linked Sleep Context -->
        <div class="col-span-1 lg:col-span-2 bg-slate-900 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] text-white overflow-hidden relative">
          <div class="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/20 rounded-full blur-3xl"></div>
          <h3 class="font-bold text-lg mb-4 sm:mb-6 relative z-10 text-emerald-300 flex items-center gap-2">
            <Moon class="w-5 h-5" /> 睡眠对情绪的影响
          </h3>
          
          <div class="grid grid-cols-2 gap-4 sm:gap-6 relative z-10">
            <div>
              <p class="text-slate-400 text-sm font-medium mb-1">昨晚睡眠得分</p>
              <div class="text-2xl sm:text-3xl font-black">{{ currentData.sleep_score || '--' }}<span class="text-sm text-slate-500 ml-1">/100</span></div>
            </div>
            <div>
              <p class="text-slate-400 text-sm font-medium mb-1">深睡时长</p>
              <div class="text-2xl sm:text-3xl font-black">{{ formatTime(currentData.sleep_deep_duration) }}</div>
            </div>
          </div>
          
          <div class="mt-4 sm:mt-6 p-4 bg-white/5 rounded-2xl border border-white/10 flex gap-3 sm:gap-4">
            <div class="p-2 bg-emerald-500/20 rounded-xl h-fit shrink-0">
              <Sparkles class="w-5 h-5 text-emerald-400" />
            </div>
            <p class="text-sm text-slate-300 leading-relaxed">
              您的压力水平与睡眠质量密切相关。
              <span v-if="currentData.sleep_score > 75">昨晚良好的睡眠帮助您在今天保持了稳定的情绪状态。</span>
              <span v-else>缺乏恢复性睡眠可能是导致今天压力高峰的原因。建议尝试短暂的冥想或休息。</span>
            </p>
          </div>
        </div>
      </div>

      <!-- Hourly Stress Timeline Chart -->
      <div class="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm mt-4 sm:mt-6">
        <h3 class="font-bold text-lg sm:text-xl text-slate-900 mb-4 sm:mb-6">24小时压力趋势</h3>
        <div ref="lineChartRef" class="w-full h-[250px] sm:h-[300px]"></div>
      </div>
    </div>
  </div>
</template>
