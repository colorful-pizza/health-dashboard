<script setup>
import { ref } from 'vue';
import { Bot, Sparkles, BrainCircuit, Activity, Zap } from 'lucide-vue-next';

const aiReports = ref([
  {
    date: '2026年05月13日',
    title: '每周健康总结',
    content: '您的整体疲劳水平正在稳步下降。然而，深夜的屏幕使用时间仍然影响着您的深睡比例。建议在晚上10点后设定数字宵禁。',
    icon: BrainCircuit,
    color: 'text-fuchsia-500',
    bg: 'bg-fuchsia-50'
  },
  {
    date: '2026年05月10日',
    title: '压力警报',
    content: '周末检测到您的静息心率和压力指数出现异常峰值。这与气温骤降以及您较低的睡眠评分有很强的相关性。',
    icon: Activity,
    color: 'text-orange-500',
    bg: 'bg-orange-50'
  },
  {
    date: '2026年05月05日',
    title: '最佳恢复状态',
    content: '做得好！您最近转向低碳水化合物晚餐，这对您的晨间准备就绪得分产生了积极影响。请继续保持这种饮食结构。',
    icon: Zap,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50'
  }
]);
</script>

<template>
  <div class="h-full flex flex-col max-w-5xl mx-auto w-full pb-24 md:pb-0">
    <header class="mb-8 shrink-0">
      <h1 class="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
        <Bot class="w-8 h-8 text-indigo-600" />
        AI 健康洞察
      </h1>
      <p class="text-slate-500 font-medium mt-2">对您的长期健康模式进行深度学习分析</p>
    </header>

    <div class="flex-1 overflow-y-auto pr-2 custom-scrollbar">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        
        <!-- Current Assessment -->
        <div class="bg-gradient-to-br from-indigo-900 to-slate-900 p-6 sm:p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden md:col-span-2">
          <div class="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/30 rounded-full blur-3xl"></div>
          <div class="relative z-10">
            <div class="flex items-center gap-2 mb-3 sm:mb-4">
              <Sparkles class="w-5 h-5 text-fuchsia-400" />
              <span class="font-bold text-fuchsia-200 tracking-wider text-xs sm:text-sm">月度评估</span>
            </div>
            <h2 class="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">您正处于恢复期</h2>
            <p class="text-slate-300 leading-relaxed max-w-3xl text-sm sm:text-base">
              基于对您过去30天多模态数据的分析，您的身体正在适应最近睡眠周期的变化。您的屏幕使用时间与深睡时长之间的相关性已经增强。AI模型预测，如果您在减少深夜数字屏幕暴露的同时保持当前的活动量，您的基础能量水平将提升15%。
            </p>
            <button class="mt-4 sm:mt-6 px-6 py-3 bg-white text-indigo-900 rounded-full font-bold hover:bg-indigo-50 transition-colors shadow-lg text-sm">
              生成详细报告
            </button>
          </div>
        </div>

        <!-- Historical Reports -->
        <div v-for="report in aiReports" :key="report.title" 
             class="bg-white p-5 sm:p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-start justify-between mb-4">
            <div :class="['p-3 rounded-2xl', report.bg]">
              <component :is="report.icon" :class="['w-6 h-6', report.color]" />
            </div>
            <span class="text-xs font-bold text-slate-400">{{ report.date }}</span>
          </div>
          <h3 class="font-bold text-slate-900 mb-2">{{ report.title }}</h3>
          <p class="text-sm text-slate-500 leading-relaxed">{{ report.content }}</p>
          <button class="mt-4 text-sm font-bold text-indigo-600 hover:underline">查看全文 →</button>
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