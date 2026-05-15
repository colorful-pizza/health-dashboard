<script setup>
import { ref, onMounted, computed } from 'vue';
import { 
  Smartphone, Monitor, Watch, Zap, 
  ArrowUpRight, ArrowDownRight, Clock,
  Gamepad2, MessagesSquare, PlayCircle, AppWindow, Navigation,
  ArrowLeft, ArrowRight, Calendar
} from 'lucide-vue-next';

const allData = ref([]);
const currentIndex = ref(0);
const isLoading = ref(true);

const usageData = computed(() => {
  const day = allData.value[currentIndex.value];
  if (!day) return { total_hours: 0, pickup_count: 0, most_used_app: '-', apps: [] };

  return {
    total_hours: (day.total_time_minutes / 60).toFixed(1),
    pickup_count: 58, // Mock
    most_used_app: day.app_usage?.[0]?.name || '-',
    apps: (day.app_usage || []).slice(0, 5).map(app => ({
      name: app.name,
      time: formatTime(app.duration_minutes),
      duration_minutes: app.duration_minutes,
      ...getAppInfo(app.name)
    }))
  };
});

const selectedDate = computed(() => {
  const day = allData.value[currentIndex.value];
  return day ? day.date : '';
});

const canGoPrev = computed(() => currentIndex.value > 0);
const canGoNext = computed(() => currentIndex.value < allData.value.length - 1);

const prevDay = () => { if (canGoPrev.value) currentIndex.value--; };
const nextDay = () => { if (canGoNext.value) currentIndex.value++; };

const getAppInfo = (appName) => {
  const mapping = {
    '微信': { category: 'Social', icon: MessagesSquare, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    'Chrome': { category: 'Browser', icon: AppWindow, color: 'text-blue-500', bg: 'bg-blue-50' },
    '百度地图': { category: 'Navigation', icon: Navigation, color: 'text-amber-500', bg: 'bg-amber-50' },
    '抖音': { category: 'Entertainment', icon: PlayCircle, color: 'text-slate-900', bg: 'bg-slate-100' },
    '美团': { category: 'Shopping', icon: Smartphone, color: 'text-amber-500', bg: 'bg-amber-50' },
    '淘宝': { category: 'Shopping', icon: Smartphone, color: 'text-orange-500', bg: 'bg-orange-50' },
    'Bilibili': { category: 'Entertainment', icon: PlayCircle, color: 'text-pink-500', bg: 'bg-pink-50' }
  };
  return mapping[appName] || { category: 'Other', icon: AppWindow, color: 'text-indigo-500', bg: 'bg-indigo-50' };
};

const formatTime = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
};

onMounted(async () => {
  try {
    const response = await fetch('/Xiaomi_HyperOS_April_ScreenTime_Full.json');
    const data = await response.json();
    allData.value = data;
    currentIndex.value = data.length - 1;
    isLoading.value = false;
  } catch (e) {
    console.error('Failed to load screen time data:', e);
    isLoading.value = false;
  }
});
</script>

<template>
  <div class="h-full flex flex-col max-w-5xl mx-auto w-full pb-24 md:pb-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
    <header class="flex justify-between items-center mb-6 shrink-0">
      <div>
        <h1 class="text-3xl font-bold text-slate-900 tracking-tight">数字健康</h1>
        <p class="text-slate-500 font-medium mt-1">屏幕使用时间与应用分析</p>
      </div>
      
      <!-- Date Selector -->
      <div class="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <button @click="prevDay" :disabled="!canGoPrev" class="p-2 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-colors">
          <ArrowLeft class="w-5 h-5 text-slate-600" />
        </button>
        <div class="flex items-center gap-2 px-4 font-bold text-slate-700">
          <Calendar class="w-4 h-4 text-sky-500" />
          {{ selectedDate }}
        </div>
        <button @click="nextDay" :disabled="!canGoNext" class="p-2 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-colors">
          <ArrowRight class="w-5 h-5 text-slate-600" />
        </button>
      </div>
    </header>

    <div v-if="isLoading" class="flex-1 flex items-center justify-center">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
    </div>

    <div v-else class="flex-1 overflow-y-auto pr-2 custom-scrollbar">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6">
        <!-- 核心指标统计卡片 -->
        <div class="col-span-1 lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-sky-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-sky-100 flex flex-col justify-between">
            <div class="flex justify-between items-start">
              <div class="p-3 bg-white/20 rounded-2xl">
                <Clock class="w-6 h-6 text-white" />
              </div>
              <span class="text-xs font-bold bg-white/20 px-3 py-1 rounded-full">与平均值持平</span>
            </div>
            <div class="mt-8">
              <p class="text-sky-100 text-sm font-bold uppercase tracking-wider">总使用时间</p>
              <div class="flex items-baseline gap-2">
                <span class="text-5xl font-black">{{ usageData.total_hours }}</span>
                <span class="text-xl font-bold opacity-60">小时</span>
              </div>
            </div>
          </div>

          <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between">
            <div class="flex justify-between items-start">
              <div class="p-3 bg-amber-50 rounded-2xl">
                <Smartphone class="w-6 h-6 text-amber-500" />
              </div>
              <span class="text-xs font-bold text-emerald-500 flex items-center gap-1">
                <ArrowDownRight class="w-3 h-3" /> 频率下降
              </span>
            </div>
            <div class="mt-8">
              <p class="text-slate-400 text-sm font-bold uppercase tracking-wider">解锁次数</p>
              <div class="flex items-baseline gap-2">
                <span class="text-5xl font-black text-slate-900">{{ usageData.pickup_count }}</span>
                <span class="text-xl font-bold text-slate-300">次</span>
              </div>
            </div>
          </div>

          <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between">
            <div class="flex justify-between items-start">
              <div class="p-3 bg-rose-50 rounded-2xl">
                <Zap class="w-6 h-6 text-rose-500" />
              </div>
            </div>
            <div class="mt-8">
              <p class="text-slate-400 text-sm font-bold uppercase tracking-wider">最常使用</p>
              <div class="flex items-baseline gap-2">
                <span class="text-4xl font-black text-slate-900">{{ usageData.most_used_app }}</span>
              </div>
              <p class="text-xs text-rose-500 font-bold mt-1">检测到高疲劳相关性</p>
            </div>
          </div>
        </div>

        <!-- 左侧：趋势图 -->
        <div class="col-span-1 lg:col-span-7 bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div class="flex justify-between items-center mb-10">
            <h3 class="font-bold text-xl text-slate-900">应用使用分布</h3>
            <button class="text-sm font-bold text-indigo-600 hover:underline">自定义限额</button>
          </div>
          <div class="space-y-6">
            <div v-for="app in usageData.apps" :key="app.name" class="flex items-center gap-6 group cursor-pointer">
              <div :class="['p-4 rounded-3xl transition-all group-hover:scale-110', app.bg]">
                <component :is="app.icon" :class="['w-6 h-6', app.color]" />
              </div>
              <div class="flex-1">
                <div class="flex justify-between items-end mb-2">
                  <div>
                    <h4 class="font-bold text-slate-800">{{ app.name }}</h4>
                    <p class="text-xs text-slate-400 font-medium">{{ app.category }}</p>
                  </div>
                  <span class="text-sm font-black text-slate-900">{{ app.time }}</span>
                </div>
                <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    class="h-full bg-slate-900 rounded-full transition-all duration-1000 group-hover:bg-indigo-500" 
                    :style="{ width: Math.min(100, (app.duration_minutes / 180) * 100) + '%' }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧：健康建议 -->
        <div class="col-span-1 lg:col-span-5 space-y-6">
          <div class="bg-slate-900 p-8 rounded-[2.5rem] text-white overflow-hidden relative">
            <div class="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl"></div>
            <h3 class="font-bold text-lg mb-4 relative z-10 text-indigo-300">疲劳相关性</h3>
            <p class="text-slate-400 font-medium leading-relaxed mb-6 relative z-10">
              当前数据显示您的 <span class="text-white font-bold">夜间使用</span> (11PM - 2AM) 导致次日疲劳指数增加了 <span class="text-indigo-400 font-bold">+18 分</span>。
            </p>
            <div class="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
              <div class="h-10 w-10 bg-indigo-500 rounded-full flex items-center justify-center font-bold">!</div>
              <p class="text-xs text-slate-300">建议：在晚上 11:30 后开启灰度模式</p>
            </div>
          </div>

          <div class="bg-indigo-50 p-8 rounded-[2.5rem] border border-indigo-100">
            <h3 class="font-bold text-slate-900 mb-4">设备同步</h3>
            <div class="space-y-4">
              <div class="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm">
                <div class="flex items-center gap-3">
                  <Smartphone class="w-5 h-5 text-indigo-600" />
                  <span class="text-sm font-bold text-slate-700">Mi 14 Pro</span>
                </div>
                <span class="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">已连接</span>
              </div>
              <div class="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm">
                <div class="flex items-center gap-3">
                  <Watch class="w-5 h-5 text-indigo-600" />
                  <span class="text-sm font-bold text-slate-700">Watch S4</span>
                </div>
                <span class="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">已连接</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
</style>
