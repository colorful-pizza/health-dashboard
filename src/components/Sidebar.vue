<script setup>
import { 
  LayoutDashboard, 
  Activity, 
  Moon, 
  Smartphone,
  Brain,
  TrendingDown,
  LogOut,
  Settings,
  Bot,
  Thermometer,
  Heart
} from 'lucide-vue-next';

const props = defineProps({
  currentTab: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['navigate', 'logout']);

const menuItems = [
  { id: 'overview', label: '仪表盘概览', icon: LayoutDashboard },
  { id: 'ai-insights', label: 'AI 健康洞察', icon: Bot },
  { id: 'fatigue-details', label: '疲劳深度分析', icon: TrendingDown },
  { id: 'health-data', label: '原始健康数据', icon: Heart },
  { id: 'screen-time', label: '屏幕使用时间', icon: Smartphone },
  { id: 'sleep-status', label: '睡眠质量报告', icon: Moon },
  { id: 'body-metrics', label: '身体体征数据', icon: Thermometer },
  { id: 'mental-health', label: '情绪心理健康', icon: Brain },
];
</script>

<template>
  <aside class="w-64 flex flex-col p-6 bg-transparent text-slate-300">
    <!-- 导航菜单 -->
    <nav class="flex-1 space-y-1 overflow-y-auto custom-scrollbar pr-2 mt-4">
      <p class="px-2 text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">主要功能</p>
      <button 
        v-for="item in menuItems" 
        :key="item.id"
        @click="emit('navigate', item.id)"
        :class="[
          'w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all duration-300 group',
          currentTab === item.id 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
            : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
        ]"
      >
        <component :is="item.icon" :class="['w-5 h-5 transition-transform group-hover:scale-110', currentTab === item.id ? 'text-white' : 'text-slate-500 group-hover:text-indigo-400']" />
        <span class="text-sm">{{ item.label }}</span>
      </button>
    </nav>

    <!-- 底部操作 -->
    <div class="pt-6 mt-6 border-t border-white/5 space-y-2">
      <button 
        @click="emit('navigate', 'settings')"
        :class="[
          'w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all group',
          currentTab === 'settings' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-200'
        ]"
      >
        <Settings class="w-5 h-5 group-hover:rotate-45 transition-transform" />
        <span class="text-sm">系统设置</span>
      </button>
      <button @click="emit('logout')" class="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-500 hover:text-red-400 hover:bg-red-400/10 font-bold transition-all group">
        <LogOut class="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span class="text-sm">退出登录</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
</style>