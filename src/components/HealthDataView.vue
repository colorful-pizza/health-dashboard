<script setup>
import { ref, onMounted } from 'vue';
import { 
  Heart, Activity, TrendingUp, Calendar, Filter, 
  ArrowUpRight, ArrowDownRight, Search
} from 'lucide-vue-next';

const healthData = ref([]);
const stats = ref({
  avg_hr: 0,
  max_stress: 0,
  avg_sleep: 0,
  total_steps: 0
});

onMounted(async () => {
  try {
    const response = await fetch('/health_dashboard_data.json');
    const data = await response.json();
    // 取最近10条数据展示在表格
    healthData.value = data.slice(-10).reverse();
    
    // 计算简易统计
    const last7 = data.slice(-7);
    stats.value = {
      avg_hr: Math.round(last7.reduce((acc, curr) => acc + (curr.avg_hr || 70), 0) / 7),
      max_stress: Math.max(...last7.map(d => d.stress_score || 0)),
      avg_sleep: Math.round(last7.reduce((acc, curr) => acc + (curr.sleep_score || 0), 0) / 7),
      total_steps: "42.5k" // 模拟聚合数据
    };
  } catch (e) {
    console.error('Failed to load health data:', e);
  }
});

const getStressColor = (score) => {
  if (score > 70) return 'text-rose-600';
  if (score > 40) return 'text-amber-600';
  return 'text-emerald-600';
};
</script>

<template>
  <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-slate-900 tracking-tight">原始健康数据</h1>
        <p class="text-slate-500 font-medium mt-1">健康数据明细与多模态同步日志</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="搜索日期..." 
            class="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-64 shadow-sm"
          />
        </div>
        <button class="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
          <Filter class="w-5 h-5 text-slate-600" />
        </button>
      </div>
    </header>

    <!-- 顶部核心指标卡片 -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
      <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
        <div class="flex items-center gap-3 mb-3 sm:mb-4">
          <div class="p-2 bg-rose-50 rounded-lg"><Heart class="w-5 h-5 text-rose-500" /></div>
          <span class="text-sm font-bold text-slate-500">平均心率</span>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold text-slate-900">{{ stats.avg_hr }}</span>
          <span class="text-xs font-bold text-emerald-500 flex items-center"><ArrowDownRight class="w-3 h-3"/> 2%</span>
        </div>
      </div>
      <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
        <div class="flex items-center gap-3 mb-3 sm:mb-4">
          <div class="p-2 bg-amber-50 rounded-lg"><Activity class="w-5 h-5 text-amber-500" /></div>
          <span class="text-sm font-bold text-slate-500">最高压力</span>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold text-slate-900">{{ stats.max_stress }}</span>
          <span class="text-xs font-bold text-rose-500 flex items-center"><ArrowUpRight class="w-3 h-3"/> 5%</span>
        </div>
      </div>
      <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
        <div class="flex items-center gap-3 mb-3 sm:mb-4">
          <div class="p-2 bg-indigo-50 rounded-lg"><Calendar class="w-5 h-5 text-indigo-500" /></div>
          <span class="text-sm font-bold text-slate-500">平均睡眠得分</span>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold text-slate-900">{{ stats.avg_sleep }}%</span>
          <span class="text-xs font-bold text-emerald-500 flex items-center"><ArrowUpRight class="w-3 h-3"/> 1.4%</span>
        </div>
      </div>
      <div class="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-3xl border border-slate-100 shadow-sm">
        <div class="flex items-center gap-3 mb-3 sm:mb-4">
          <div class="p-2 bg-blue-50 rounded-lg"><TrendingUp class="w-5 h-5 text-blue-500" /></div>
          <span class="text-sm font-bold text-slate-500">本周步数</span>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold text-slate-900">{{ stats.total_steps }}</span>
        </div>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="bg-white rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden text-slate-800">
      <div class="p-6 sm:p-8 border-b border-slate-50 flex justify-between items-center">
        <h3 class="font-bold text-lg text-slate-900">最近记录</h3>
        <button class="text-indigo-600 text-sm font-bold hover:underline">导出 CSV</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left min-w-[600px]">
          <thead>
            <tr class="bg-slate-50/50 text-[11px] font-black text-slate-400 uppercase tracking-widest">
              <th class="px-6 sm:px-8 py-4">日期</th>
              <th class="px-6 sm:px-8 py-4">睡眠质量</th>
              <th class="px-6 sm:px-8 py-4">平均心率</th>
              <th class="px-6 sm:px-8 py-4">压力指数</th>
              <th class="px-6 sm:px-8 py-4">天气</th>
              <th class="px-6 sm:px-8 py-4 text-right">疲劳指数</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-for="item in healthData" :key="item.Date" class="hover:bg-slate-50/50 transition-colors group">
              <td class="px-6 sm:px-8 py-4 sm:py-5 font-bold text-slate-600 text-sm">{{ item.Date }}</td>
              <td class="px-6 sm:px-8 py-4 sm:py-5">
                <div class="flex items-center gap-2">
                  <div class="w-12 sm:w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full bg-indigo-400" :style="{ width: item.sleep_score + '%' }"></div>
                  </div>
                  <span class="text-sm font-bold text-slate-700">{{ item.sleep_score }}%</span>
                </div>
              </td>
              <td class="px-6 sm:px-8 py-4 sm:py-5 text-sm font-bold text-slate-600">{{ item.avg_hr }} <span class="text-[10px] text-slate-400">bpm</span></td>
              <td class="px-6 sm:px-8 py-4 sm:py-5">
                <span :class="['text-sm font-bold', getStressColor(item.stress_score)]">
                  {{ item.stress_score || 42 }}
                </span>
              </td>
              <td class="px-6 sm:px-8 py-4 sm:py-5 text-sm font-medium text-slate-500 whitespace-nowrap">
                {{ item.temperature }}°C / {{ item.weather }}
              </td>
              <td class="px-6 sm:px-8 py-4 sm:py-5 text-right">
                <span class="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-900 text-white font-bold text-sm shadow-lg group-hover:scale-110 transition-transform">
                  {{ item.fatigue_score }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="p-4 sm:p-6 bg-slate-50/30 text-center">
        <button class="text-slate-400 text-xs font-bold hover:text-indigo-600 transition-colors">加载更多历史数据</button>
      </div>
    </div>
  </div>
</template>