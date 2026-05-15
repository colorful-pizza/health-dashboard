﻿﻿<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { Calendar, ArrowLeft, ArrowRight } from 'lucide-vue-next'
import Sidebar from './components/Sidebar.vue'
import AiFatigueCard from './components/AiFatigueCard.vue'
import FatigueTrendChart from './components/FatigueTrendChart.vue'
import FatigueDetailsView from './components/FatigueDetailsView.vue'
import HealthDataView from './components/HealthDataView.vue'
import ScreenTimeView from './components/ScreenTimeView.vue'
import RiskPredictionCard from './components/RiskPredictionCard.vue'
import SleepView from './components/SleepView.vue'
import BodyMetricsView from './components/BodyMetricsView.vue'
import MentalHealthView from './components/MentalHealthView.vue'
import SleepCorrelationChart from './components/SleepCorrelationChart.vue'
import MiniMetricCard from './components/MiniMetricCard.vue'
import AiInsightsView from './components/AiInsightsView.vue'
import SettingsView from './components/SettingsView.vue'
import AuthView from './components/AuthView.vue'

const currentTab = ref('overview')
const isAuthenticated = ref(false)
const selectedDate = ref('')
const healthDataList = ref([])
const screenDataList = ref([])

const topMetrics = ref({
  screen: { value: 0, trend: [] },
  sleep: { value: 0, trend: [] },
  stress: { value: 0, trend: [] }
})

onMounted(async () => {
  // Check auth status
  const savedAuth = localStorage.getItem('is_authenticated')
  if (savedAuth === 'true') {
    isAuthenticated.value = true
  }

  try {
    const [healthRes, screenRes] = await Promise.all([
      fetch('/health_dashboard_data.json'),
      fetch('/Xiaomi_HyperOS_April_ScreenTime_Full.json')
    ]);
    healthDataList.value = await healthRes.json();
    screenDataList.value = await screenRes.json();

    if (healthDataList.value.length > 0) {
      // 默认选中当前真实的日期，如果数据中没有今天，就用最新的一天
      const today = new Date();
      // Adjusting for local timezone correctly
      const tzOffset = today.getTimezoneOffset() * 60000;
      const localISOTime = (new Date(Date.now() - tzOffset)).toISOString().split('T')[0];
      
      const todayExists = healthDataList.value.find(d => d.Date === localISOTime);
      selectedDate.value = todayExists ? localISOTime : healthDataList.value[healthDataList.value.length - 1].Date;
      updateMetrics();
    }
  } catch (e) {
    console.error("Failed to load metrics", e);
  }
});

watch(selectedDate, () => {
  updateMetrics();
});

const updateMetrics = () => {
  const currentHealth = healthDataList.value.find(d => d.Date === selectedDate.value);
  const currentScreen = screenDataList.value.find(d => d.date === selectedDate.value);

  // Get last 7 days for trends
  const dateIndex = healthDataList.value.findIndex(d => d.Date === selectedDate.value);
  const last7Health = healthDataList.value.slice(Math.max(0, dateIndex - 6), dateIndex + 1);

  const screenIndex = screenDataList.value.findIndex(d => d.date === selectedDate.value);
  const last7Screen = screenDataList.value.slice(Math.max(0, screenIndex - 6), screenIndex + 1);

  topMetrics.value = {
    screen: {
      value: currentScreen ? (currentScreen.total_time_minutes / 60).toFixed(1) : '0.0',
      trend: last7Screen.map(d => (d.total_time_minutes / 60).toFixed(1))
    },
    sleep: {
      value: last7Health[last7Health.length - 1]?.sleep_score || 0,
      trend: last7Health.map(d => d.sleep_score)
    },
    stress: {
      value: last7Health[last7Health.length - 1]?.stress_score ?? last7Health[last7Health.length - 1]?.avg_stress ?? 0,
      trend: last7Health.map(d => d.stress_score ?? d.avg_stress ?? 0)
    }
  };
};

const prevDay = () => {
  const currentIndex = healthDataList.value.findIndex(d => d.Date === selectedDate.value);
  if (currentIndex > 0) {
    selectedDate.value = healthDataList.value[currentIndex - 1].Date;
  }
};

const nextDay = () => {
  const currentIndex = healthDataList.value.findIndex(d => d.Date === selectedDate.value);
  if (currentIndex >= 0 && currentIndex < healthDataList.value.length - 1) {
    selectedDate.value = healthDataList.value[currentIndex + 1].Date;
  }
};

const canGoPrev = computed(() => healthDataList.value.findIndex(d => d.Date === selectedDate.value) > 0);
const canGoNext = computed(() => {
  const index = healthDataList.value.findIndex(d => d.Date === selectedDate.value);
  return index >= 0 && index < healthDataList.value.length - 1;
});

const setTab = (tab) => {
  currentTab.value = tab
}

const handleLogin = () => {
  isAuthenticated.value = true
  localStorage.setItem('is_authenticated', 'true')
}

const handleLogout = () => {
  isAuthenticated.value = false
  localStorage.setItem('is_authenticated', 'false')
  currentTab.value = 'overview'
}
</script>

<template>
  <div class="h-screen w-full bg-gradient-to-br from-slate-50 to-slate-200 flex items-center justify-center p-0 md:p-4 lg:p-6 font-sans text-slate-900 overflow-hidden">
    <div v-if="!isAuthenticated" class="w-full h-full flex items-center justify-center">
      <AuthView @login="handleLogin" />
    </div>
    
    <div v-else class="max-w-[1600px] w-full mx-auto h-full flex flex-col sm:flex-row overflow-hidden relative bg-[#1e2335] md:rounded-[3.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)]">
      <div class="hidden sm:flex bg-[#1e2335] h-full shrink-0 relative z-0">
        <Sidebar :currentTab="currentTab" @navigate="setTab" @logout="handleLogout" class="relative z-10" />
      </div>

      <main class="flex-1 overflow-hidden p-4 md:p-6 lg:p-8 w-full bg-slate-50 md:rounded-l-[3.5rem] relative z-10 shadow-[-10px_0_30px_rgba(0,0,0,0.05)]">
        <!-- Dashboard Overview Tab -->
        <template v-if="currentTab === 'overview'">
          <div class="flex flex-col h-full animate-in fade-in duration-500 overflow-hidden">
            <header class="mb-4 sm:mb-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
              <div>
                <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">数据概览</h1>
                <p class="text-slate-500 text-xs sm:text-sm font-medium mt-0.5">一目了然地掌握您的健康与福祉</p>
              </div>
              <div class="flex items-center bg-white rounded-2xl p-1 shadow-sm border border-slate-100 sm:ml-8 w-full sm:w-auto justify-between sm:justify-start">
                <button 
                  @click="prevDay"
                  :disabled="!canGoPrev"
                  class="p-1.5 hover:bg-slate-50 rounded-xl transition-colors disabled:opacity-30"
                >
                  <ArrowLeft class="w-4 h-4 text-slate-600" />
                </button>
                <div class="flex items-center gap-2 px-3 border-x border-slate-100 flex-1 sm:flex-none justify-center">
                  <Calendar class="w-3.5 h-3.5 text-indigo-500" />
                  <span class="text-xs font-bold text-slate-700 min-w-[80px] text-center">
                    {{ selectedDate }}
                  </span>
                </div>
                <button 
                  @click="nextDay"
                  :disabled="!canGoNext"
                  class="p-1.5 hover:bg-slate-50 rounded-xl transition-colors disabled:opacity-30"
                >
                  <ArrowRight class="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </header>
            
            <div class="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-4 sm:gap-6">
              <!-- Left & Middle Column (Main Content) -->
              <div class="col-span-1 lg:col-span-8 flex flex-col gap-4 sm:gap-6 min-h-0 h-full overflow-hidden">
                <!-- Top Mini Cards -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 shrink-0">
                  <MiniMetricCard type="screen" :value="topMetrics.screen.value" :trendData="topMetrics.screen.trend" />
                  <MiniMetricCard type="sleep" :value="topMetrics.sleep.value" :trendData="topMetrics.sleep.trend" />
                  <MiniMetricCard type="stress" :value="topMetrics.stress.value" :trendData="topMetrics.stress.trend" :isActive="true" />
                </div>

                <!-- Main Fatigue Trend -->
                <div class="flex-1 min-h-0 cursor-pointer overflow-hidden" @click="setTab('fatigue-details')">
                  <FatigueTrendChart :selectedDate="selectedDate" />
                </div>

                <!-- Bottom Analysis Cards -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 h-[210px] lg:h-[230px] shrink-0">
                  <RiskPredictionCard :selectedDate="selectedDate" />
                  <SleepCorrelationChart :selectedDate="selectedDate" />
                </div>
              </div>

              <!-- Right Column (AI Sidebar) -->
              <div class="col-span-1 lg:col-span-4 min-h-0 lg:h-full">
                 <AiFatigueCard :selectedDate="selectedDate" />
              </div>
            </div>
          </div>
        </template>

        <!-- Fatigue Details Tab -->
        <template v-else-if="currentTab === 'fatigue-details'">
          <FatigueDetailsView @back="setTab('overview')" />
        </template>

        <!-- Health Data Tab -->
        <template v-else-if="currentTab === 'health-data'">
          <HealthDataView />
        </template>

        <!-- Screen Time Tab -->
        <template v-else-if="currentTab === 'screen-time'">
          <ScreenTimeView />
        </template>

        <!-- Sleep Status Tab -->
        <template v-else-if="currentTab === 'sleep-status'">
          <SleepView />
        </template>

        <!-- Body Metrics Tab -->
        <template v-else-if="currentTab === 'body-metrics'">
          <BodyMetricsView />
        </template>

        <!-- Mental Health Tab -->
        <template v-else-if="currentTab === 'mental-health'">
          <MentalHealthView />
        </template>

        <!-- AI Insights Tab -->
        <template v-else-if="currentTab === 'ai-insights'">
          <AiInsightsView />
        </template>

        <!-- Settings Tab -->
        <template v-else-if="currentTab === 'settings'">
          <SettingsView />
        </template>

        <!-- Other placeholders -->
        <template v-else>
          <div class="h-full flex flex-col items-center justify-center space-y-4 text-slate-400">
            <h2 class="text-2xl font-bold">Content under construction</h2>
            <button @click="setTab('overview')" class="text-indigo-600 font-bold hover:underline">Return to Overview</button>
          </div>
        </template>
      </main>

      <!-- Mobile Bottom Navigation -->
      <nav class="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around items-center p-3 pb-safe z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <button @click="setTab('overview')" :class="['flex flex-col items-center gap-1 transition-colors', currentTab === 'overview' ? 'text-indigo-600' : 'text-slate-400']">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
          <span class="text-[10px] font-bold">主页</span>
        </button>
        <button @click="setTab('screen-time')" :class="['flex flex-col items-center gap-1 transition-colors', currentTab === 'screen-time' ? 'text-indigo-600' : 'text-slate-400']">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/></svg>
          <span class="text-[10px] font-bold">屏幕</span>
        </button>
        <button @click="setTab('ai-insights')" :class="['flex flex-col items-center gap-1 transition-colors relative -top-3', currentTab === 'ai-insights' ? 'text-fuchsia-600' : 'text-slate-400']">
          <div :class="['p-3 rounded-full shadow-lg text-white', currentTab === 'ai-insights' ? 'bg-fuchsia-600 shadow-fuchsia-200' : 'bg-slate-800 shadow-slate-200']">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
          </div>
        </button>
        <button @click="setTab('sleep-status')" :class="['flex flex-col items-center gap-1 transition-colors', currentTab === 'sleep-status' ? 'text-indigo-600' : 'text-slate-400']">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          <span class="text-[10px] font-bold">睡眠</span>
        </button>
        <button @click="setTab('body-metrics')" :class="['flex flex-col items-center gap-1 transition-colors', currentTab === 'body-metrics' ? 'text-indigo-600' : 'text-slate-400']">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
          <span class="text-[10px] font-bold">体征</span>
        </button>
      </nav>
    </div>
  </div>
</template>
