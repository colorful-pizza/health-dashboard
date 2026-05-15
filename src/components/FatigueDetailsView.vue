<script setup>
import { ref, onMounted } from 'vue';
import { 
  ArrowLeft, Brain, Moon, Zap, Cloud, Smartphone, 
  Info, TrendingDown, ChevronRight, Activity 
} from 'lucide-vue-next';

const emit = defineEmits(['back']);

const metrics = ref({
  fatigue_score: 0,
  sleep_score: 0,
  stress_level: 0,
  hr_variability: 0,
  weather_impact: 0,
  screen_time_hours: 0,
  remark: ''
});

const weeklyData = ref([]);

onMounted(async () => {
  try {
    const response = await fetch('/health_dashboard_data.json');
    const data = await response.json();
    
    // 获取最近7天的数据用于展示 Correlation 图表
    weeklyData.value = data.slice(-7).map(d => ({
      score: d.fatigue_score,
      date: d.Date.split('-').slice(1).join('/') // 格式化为 MM/DD
    }));

    const today = data.find(d => d.Date === '2026-05-13') || data[data.length - 1];
    if (today) {
      metrics.value = {
        fatigue_score: today.fatigue_score,
        sleep_score: today.sleep_score,
        stress_level: today.stress_score || 45,
        hr_variability: 58, // 模拟数据
        weather_impact: today.temperature < 15 ? 15 : 5,
        screen_time_hours: parseFloat(today.screen_time_usage_time) || 6.2,
        remark: today.fatigue_remark
      };
    }
  } catch (e) {
    console.error('Failed to load fatigue details:', e);
  }
});

const getScoreColor = (score) => {
  if (score > 80) return 'text-rose-500 bg-rose-50 border-rose-100';
  if (score > 60) return 'text-amber-500 bg-amber-50 border-amber-100';
  return 'text-emerald-500 bg-emerald-50 border-emerald-100';
};
</script>

<template>
  <div class="h-full flex flex-col max-w-5xl mx-auto w-full pb-24 md:pb-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
    <!-- Header -->
    <header class="flex items-center justify-between mb-6 shrink-0">
      <div class="flex items-center gap-4">
        <button 
          @click="$emit('back')"
          class="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
        >
          <ArrowLeft class="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 class="text-3xl font-bold text-slate-900 tracking-tight">疲劳深度分析</h1>
          <p class="text-slate-500 font-medium mt-1">深入了解您当前的身体准备状态</p>
        </div>
      </div>
      
      <div class="hidden md:flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full font-bold text-sm">
        <Activity class="w-4 h-4" /> 实时同步中
      </div>
    </header>

    <div class="flex-1 overflow-y-auto pr-2 custom-scrollbar">
      <!-- Main Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <!-- 左侧：总分与建议 -->
        <div class="col-span-1 lg:col-span-4 space-y-6">
          <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
            <div class="absolute top-0 right-0 p-8">
               <Brain class="w-12 h-12 text-indigo-100" />
            </div>
            <p class="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">综合指数</p>
            <div class="flex items-baseline gap-2 mb-4">
              <span class="text-7xl font-black text-slate-900 leading-none">{{ metrics.fatigue_score }}</span>
              <span class="text-xl font-bold text-slate-300">/100</span>
            </div>
            <div :class="['inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold border', getScoreColor(metrics.fatigue_score)]">
              <TrendingDown class="w-4 h-4" />
              {{ metrics.remark }}
            </div>
            <p class="mt-8 text-slate-500 leading-relaxed font-medium">
              基于您的生物体征信号和环境数据分析，您的神经系统目前显示出中等疲劳迹象。
            </p>
          </div>

          <div class="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-200">
            <div class="flex items-center gap-3 mb-6">
              <div class="p-2 bg-white/20 rounded-xl">
                 <Info class="w-5 h-5" />
              </div>
              <h3 class="font-bold">健康建议</h3>
            </div>
            <p class="text-indigo-50 leading-relaxed font-medium mb-6">
              "您昨天的屏幕时间达到了 8.2 小时且心率变异性较低。建议进行 20 分钟的数字排毒和专注呼吸训练。"
            </p>
            <button class="w-full py-4 bg-white text-indigo-600 font-bold rounded-2xl hover:bg-indigo-50 transition-colors">
              开始恢复训练
            </button>
          </div>
        </div>

        <!-- 右侧：影响因子拆解 -->
        <div class="col-span-1 lg:col-span-8">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- 睡眠维度 -->
            <div class="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
              <div class="flex justify-between items-start mb-6">
                <div class="p-3 bg-blue-100 rounded-2xl group-hover:scale-110 transition-transform">
                  <Moon class="w-6 h-6 text-blue-600" />
                </div>
                <span class="text-2xl font-bold text-slate-900">{{ metrics.sleep_score }}%</span>
              </div>
              <h4 class="font-bold text-slate-800 mb-1">睡眠质量</h4>
              <p class="text-xs text-slate-500 font-medium">影响: -12 分</p>
              <div class="mt-4 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div class="h-full bg-blue-500 transition-all duration-1000" :style="{ width: metrics.sleep_score + '%' }"></div>
              </div>
            </div>

            <!-- 压力维度 -->
            <div class="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
              <div class="flex justify-between items-start mb-6">
                <div class="p-3 bg-rose-100 rounded-2xl group-hover:scale-110 transition-transform">
                  <Zap class="w-6 h-6 text-rose-600" />
                </div>
                <span class="text-2xl font-bold text-slate-900">{{ metrics.stress_level }}%</span>
              </div>
              <h4 class="font-bold text-slate-800 mb-1">精神压力</h4>
              <p class="text-xs text-slate-500 font-medium">影响: +24 分</p>
              <div class="mt-4 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div class="h-full bg-rose-500 transition-all duration-1000" :style="{ width: metrics.stress_level + '%' }"></div>
              </div>
            </div>

            <!-- 环境维度 -->
            <div class="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
              <div class="flex justify-between items-start mb-6">
                <div class="p-3 bg-amber-100 rounded-2xl group-hover:scale-110 transition-transform">
                  <Cloud class="w-6 h-6 text-amber-600" />
                </div>
                <span class="text-2xl font-bold text-slate-900">较低</span>
              </div>
              <h4 class="font-bold text-slate-800 mb-1">天气与环境</h4>
              <p class="text-xs text-slate-500 font-medium">影响: +5 分</p>
              <div class="mt-4 flex gap-1">
                <div v-for="i in 5" :key="i" :class="['h-1.5 flex-1 rounded-full', i <= 2 ? 'bg-amber-400' : 'bg-slate-200']"></div>
              </div>
            </div>

            <!-- 设备使用维度 -->
            <div class="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
              <div class="flex justify-between items-start mb-6">
                <div class="p-3 bg-indigo-100 rounded-2xl group-hover:scale-110 transition-transform">
                  <Smartphone class="w-6 h-6 text-indigo-600" />
                </div>
                <span class="text-2xl font-bold text-slate-900">{{ metrics.screen_time_hours }}小时</span>
              </div>
              <h4 class="font-bold text-slate-800 mb-1">设备使用</h4>
              <p class="text-xs text-slate-500 font-medium">影响: +18 分</p>
              <div class="mt-4 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div class="h-full bg-indigo-500 transition-all duration-1000" :style="{ width: '80%' }"></div>
              </div>
            </div>
          </div>

          <!-- 历史趋势小图 -->
          <div class="mt-8 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <div class="flex items-center justify-between mb-8">
              <div class="flex items-center gap-3">
                <Activity class="w-5 h-5 text-indigo-500" />
                <h3 class="font-bold text-slate-900">每周相关性趋势</h3>
              </div>
              <button class="text-sm font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                查看完整报告 <ChevronRight class="w-4 h-4" />
              </button>
            </div>
            <div class="flex items-end justify-between h-40 gap-3">
              <div v-for="(item, i) in weeklyData" :key="i" class="flex-1 flex flex-col items-center gap-3 group h-full justify-end">
                <div class="relative w-full flex flex-col justify-end items-center h-full">
                  <!-- 悬浮数值提示 -->
                  <div class="absolute -top-8 px-2 py-0.5 bg-slate-800 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                    {{ item.score }} 分
                  </div>
                  <!-- 柱状图主体 -->
                  <div 
                    class="w-full bg-slate-100 rounded-xl group-hover:bg-indigo-100 transition-all relative overflow-hidden flex flex-col justify-end" 
                    :style="{ height: item.score + '%' }"
                  >
                    <div class="w-full bg-indigo-500 opacity-20 group-hover:opacity-100 transition-all duration-500" :style="{ height: '100%' }"></div>
                  </div>
                </div>
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{{ item.date }}</span>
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
