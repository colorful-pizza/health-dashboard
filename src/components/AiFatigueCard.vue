<script setup>
import { ref, onMounted, nextTick, watch } from 'vue';
import { Sparkles, Bot, Send, RefreshCw, ScanLine } from 'lucide-vue-next';

const props = defineProps({
  selectedDate: {
    type: String,
    default: '2026-05-13'
  }
});

const fixedInsights = ref([]);
const userInput = ref('');
const isTyping = ref(false);
const chatContainer = ref(null);
const isInsightsCollapsed = ref(false);
const systemPrompt = ref('你是一个健康助手。');

const isSyncing = ref(false);
const syncStatusText = ref('');

const DEEPSEEK_API_KEY = 'sk-aba572c8587a40fa92f9f153b648a6b4';

const chatHistory = ref([
  { role: 'assistant', content: '你好！我是你的专属 AI 健康分析师。我已经阅读了你今日的各项健康数据，随时可以为你提供建议或解答疑问，想聊点什么？' }
]);

let fullHealthData = [];
let fullScreenData = [];

const scrollToBottom = async () => {
  await nextTick();
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight;
  }
};

const generateInsights = () => {
  if (!fullHealthData.length || !fullScreenData.length) return;

  const targetIndex = fullHealthData.findIndex(d => d.Date === props.selectedDate);
  if (targetIndex === -1) return;

  const todayHealth = fullHealthData[targetIndex];
  const yesterdayHealth = targetIndex > 0 ? fullHealthData[targetIndex - 1] : todayHealth;
  const dayBeforeYesterdayHealth = targetIndex > 1 ? fullHealthData[targetIndex - 2] : yesterdayHealth;

  const todayScreen = fullScreenData.find(s => s.date === todayHealth.Date);
  const yesterdayScreen = fullScreenData.find(s => s.date === yesterdayHealth.Date);

  const newInsights = [];

  // 1. Screen Time vs Fatigue Insight
  if (yesterdayScreen) {
    const yesterdayHours = (yesterdayScreen.total_time_minutes / 60).toFixed(1);
    const fatigueText = todayHealth.fatigue_score > 70 ? `高达 ${todayHealth.fatigue_score}` : `为 ${todayHealth.fatigue_score}`;
    newInsights.push(`因为昨天屏幕时间达 ${yesterdayHours} 小时，今天疲劳指数${fatigueText}。`);
  } else {
    newInsights.push(`今天疲劳指数为 ${todayHealth.fatigue_score}，请注意劳逸结合。`);
  }

  // 2. Weather vs Risk Insight
  const tempDiff = todayHealth.temperature - (yesterdayHealth.temperature || todayHealth.temperature);
  let aqi = todayHealth.weather === 'Rainy' ? '优秀' : (todayHealth.weather === 'Cloudy' ? '良好' : '一般');
  let riskLevel = Math.abs(tempDiff) > 3 ? '增加' : '较低';
  newInsights.push(`由于空气质量${aqi}与温度适中，未来3天感冒与鼻炎风险${riskLevel}。`);

  // 3. Night Screen Time vs Sleep Insight
  if (yesterdayScreen && yesterdayScreen.hourly_usage) {
    const nightMins = (yesterdayScreen.hourly_usage[21] || 0) + (yesterdayScreen.hourly_usage[22] || 0) + (yesterdayScreen.hourly_usage[23] || 0);
    const sleepDiff = todayHealth.sleep_score - yesterdayHealth.sleep_score;
    const impactText = sleepDiff >= 0 ? `改善 ${sleepDiff}%` : `影响加重 ${Math.abs(sleepDiff)}%`;
    newInsights.push(`昨晚睡前使用了 ${nightMins} 分钟手机，与前天相比对睡眠${impactText}。`);
  } else {
    newInsights.push(`昨晚睡眠评分为 ${todayHealth.sleep_score}分，继续保持健康的作息规律。`);
  }

  // 4. Random Local Insight (Rule Engine)
  const rules = [];
  const hour = new Date().getHours();
  
  // 基于时间的建议
  if (hour >= 23 || hour < 5) {
    rules.push("夜深了，为了明天的精神，请尽快放下手机休息哦。");
  } else if (hour >= 6 && hour < 10) {
    rules.push("早上好！新的一天开始了，记得吃顿营养的早餐。");
  } else if (hour >= 12 && hour < 14) {
    rules.push("午休时间，可以尝试闭目养神 20 分钟，下午效率更高。");
  } else if (hour >= 15 && hour < 18) {
    rules.push("下午如果感到疲倦，不妨站起来走动一下，伸展身体。");
  }
  
  // 基于饮食和习惯的建议
  rules.push("如果最近经常犯困，建议今晚尝试低碳水晚餐，减少糖分摄入。");
  rules.push("睡前一小时远离蓝光屏幕，有助于褪黑素分泌，提升深度睡眠。");
  rules.push("今天记得多喝水哦，充足的水分能帮助身体更好地代谢。");
  rules.push("研究表明，每天进行 15 分钟的冥想可以有效降低压力指数。");
  rules.push("不要久坐，每工作 45 分钟建议起身活动一下眼睛和颈椎。");

  // 随机抽取一条作为第 4 条建议
  const randomRule = rules[Math.floor(Math.random() * rules.length)];
  newInsights.push(randomRule);

  fixedInsights.value = [...newInsights];

  // 更新大模型 System Prompt，加入准确的现实时间认知，并指示其作为全能AI
  systemPrompt.value = `你是一个全能的AI助手，同时也是用户的专属健康分析师。
你可以回答用户的任何问题（包括日常聊天、写代码、写文章等）。
【系统设定】：今天是 ${props.selectedDate}。请严格按照这个日期来理解“今天”、“昨天”等时间概念，绝不能搞错日期。
请不要拒绝回答用户的非健康类问题，你必须尽可能提供全方位的帮助。
用户的当前健康数据（${props.selectedDate}）如下：
- 睡眠得分：${todayHealth.sleep_score || '--'}（昨天：${yesterdayHealth.sleep_score || '--'}）
- 疲劳指数：${todayHealth.fatigue_score || '--'}
- 屏幕使用时间：${todayScreen ? todayScreen.total_time_minutes : '--'}分钟
- 天气/温度：${todayHealth.weather || '--'} / ${todayHealth.temperature || '--'}℃
- 平均心率：${todayHealth.avg_hr || '--'} bpm
- 平均压力值：${todayHealth.avg_stress || todayHealth.stress_score || '--'}
请在用户询问健康问题时参考这些数据，并在日常其他问题中展现你的全能性，不要说自己只能分析健康数据。`;
};

watch(() => props.selectedDate, generateInsights);

onMounted(async () => {
  try {
    const [healthRes, screenRes] = await Promise.all([
      fetch('/health_dashboard_data.json'),
      fetch('/Xiaomi_HyperOS_April_ScreenTime_Full.json')
    ]);
    
    fullHealthData = await healthRes.json();
    fullScreenData = await screenRes.json();
    
    generateInsights();
  } catch (error) {
    console.error('Failed to initialize AI Analyst:', error);
    fixedInsights.value = ["保持好心情，注意劳逸结合，多喝水哦！"];
  }
});

// === 暴露给全局的快捷指令数据导入接口 ===
const triggerSyncAnimation = async () => {
  if (isSyncing.value) return;
  isSyncing.value = true;
  
  // 模拟各个阶段的酷炫动画与状态
  syncStatusText.value = '接收 iPhone 截图数据...';
  await new Promise(r => setTimeout(r, 1200));
  
  syncStatusText.value = 'DeepSeek Vision 提取中...';
  await new Promise(r => setTimeout(r, 1500));
  
  syncStatusText.value = '多模态特征融合中...';
  await new Promise(r => setTimeout(r, 1000));
  
  syncStatusText.value = '同步完成';
  // 模拟重新生成洞察（未来这里会接收真实的 JSON 数据并合并）
  generateInsights(); 
  
  await new Promise(r => setTimeout(r, 600));
  isSyncing.value = false;
};

// 挂载到 window 对象，方便外部后端或控制台触发
if (typeof window !== 'undefined') {
  window.triggerDataSync = triggerSyncAnimation;
}

const sendMessage = async () => {
  const text = userInput.value.trim();
  if (!text || isTyping.value) return;

  isInsightsCollapsed.value = true;
  // 添加用户消息
  chatHistory.value.push({ role: 'user', content: text });
  userInput.value = '';
  isTyping.value = true;
  await scrollToBottom();

  try {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt.value },
          // 优化：仅发送最近的 8 条历史记录，节省 Token
          ...chatHistory.value.slice(-8).map(m => ({ role: m.role, content: m.content }))
        ],
        // 限制 AI 回复长度，进一步节省额度
        max_tokens: 500
      })
    });

    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    
    const data = await response.json();
    if (data.choices && data.choices.length > 0) {
      chatHistory.value.push({ role: 'assistant', content: data.choices[0].message.content });
    }
  } catch (error) {
    console.error('Deepseek API error:', error);
    chatHistory.value.push({ 
      role: 'assistant', 
      content: '抱歉，我现在连接不到大脑（网络错误），但我依然建议你多喝水、早休息！' 
    });
  } finally {
    isTyping.value = false;
    await scrollToBottom();
  }
};
</script>

<template>
  <div class="bg-gradient-to-br from-indigo-950 to-slate-900 p-6 rounded-[2.5rem] shadow-xl h-full flex flex-col relative overflow-hidden group">
    <!-- 背景装饰 -->
    <div class="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/30 transition-all duration-700"></div>

    <!-- Header -->
    <div class="flex items-center gap-3 mb-4 shrink-0 relative z-10">
      <div class="p-2 bg-indigo-500/20 rounded-2xl border border-indigo-400/20 backdrop-blur-md">
        <Bot class="w-5 h-5 text-indigo-300" />
      </div>
      <div>
        <h3 class="font-bold text-white tracking-wide">Ai Analyst</h3>
        <p class="text-[10px] text-emerald-400 uppercase tracking-widest font-bold mt-0.5 flex items-center gap-1">
          <span class="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span> Online
        </p>
      </div>
      <!-- 快捷导入模拟按钮 -->
      <button 
        @click="triggerSyncAnimation" 
        class="ml-auto p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-300 border border-white/10 group/btn relative overflow-hidden"
        title="模拟一键导入数据"
      >
        <div class="absolute inset-0 bg-gradient-to-r from-fuchsia-500/20 to-indigo-500/20 opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
        <RefreshCw class="w-4 h-4 text-emerald-400 relative z-10" :class="{ 'animate-spin': isSyncing }" />
      </button>
    </div>

    <!-- 酷炫的数据同步覆盖层 (Sync Animation Overlay) -->
    <div 
      v-if="isSyncing" 
      class="absolute inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center overflow-hidden transition-all duration-300"
    >
      <!-- 激光扫描线动画 (利用 Tailwind custom) -->
      <div class="absolute top-0 left-0 w-full h-1 bg-fuchsia-500 shadow-[0_0_20px_rgba(217,70,239,1)] animate-[scan_2s_ease-in-out_infinite]"></div>
      
      <!-- 核心旋转光环 -->
      <div class="relative w-24 h-24 mb-6">
        <div class="absolute inset-0 border-4 border-t-fuchsia-500 border-r-indigo-500 border-b-emerald-500 border-l-transparent rounded-full animate-[spin_1s_linear_infinite]"></div>
        <div class="absolute inset-2 bg-indigo-500/20 rounded-full flex items-center justify-center backdrop-blur-xl border border-indigo-400/30">
          <ScanLine class="w-10 h-10 text-fuchsia-300 animate-pulse" />
        </div>
      </div>
      
      <h3 class="text-lg font-black text-white tracking-widest animate-pulse drop-shadow-md">
        {{ syncStatusText }}
      </h3>
      <p class="text-xs text-indigo-300 mt-3 font-medium tracking-widest uppercase">
        Neural Link Active
      </p>

      <!-- 背景矩阵漂浮粒子效果 (简单实现) -->
      <div class="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.8)_0,transparent_50%)]"></div>
    </div>

    <!-- 主动式建议区域 (Daily Insight) -->
    <div 
      class="bg-white/10 rounded-2xl p-4 shrink-0 border border-white/5 relative z-10 transition-all duration-500 overflow-hidden"
      :class="isInsightsCollapsed ? 'max-h-0 opacity-0 mb-0 py-0' : 'max-h-[300px] opacity-100 mb-4'"
    >
      <div class="flex items-center justify-between mb-3">
        <div class="flex items-center gap-2">
          <Sparkles class="w-4 h-4 text-fuchsia-400" />
          <span class="text-xs font-bold text-fuchsia-200 uppercase tracking-wider">今日洞察</span>
        </div>
        <button 
          v-if="!isInsightsCollapsed"
          @click="isInsightsCollapsed = true"
          class="text-[10px] text-white/40 hover:text-white transition-colors"
        >
          折叠
        </button>
      </div>
      <ul class="space-y-2">
        <li v-for="(insight, index) in fixedInsights" :key="index" class="flex items-start gap-2">
          <span class="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0"></span>
          <p class="text-xs text-slate-200 leading-relaxed font-medium">
            {{ insight }}
          </p>
        </li>
      </ul>
    </div>

    <!-- 当建议折叠时显示的微型指示器 -->
    <div 
      v-if="isInsightsCollapsed" 
      @click="isInsightsCollapsed = false"
      class="mb-4 py-2 px-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl flex items-center justify-between cursor-pointer transition-all animate-in fade-in slide-in-from-top-2"
    >
      <div class="flex items-center gap-2">
        <Sparkles class="w-3 h-3 text-fuchsia-400" />
        <span class="text-[10px] font-bold text-fuchsia-200 uppercase tracking-widest">今日洞察已折叠</span>
      </div>
      <span class="text-[10px] text-white/40">点击展开</span>
    </div>

    <!-- 聊天记录区域 -->
    <div 
      class="flex-1 overflow-y-auto custom-scrollbar mb-4 space-y-4 pr-2 relative z-10" 
      ref="chatContainer"
    >
      <div v-for="(msg, i) in chatHistory" :key="i" :class="['flex', msg.role === 'user' ? 'justify-end' : 'justify-start']">
        <div 
          :class="[
            'max-w-[85%] p-3 text-sm leading-relaxed shadow-sm', 
            msg.role === 'user' 
              ? 'bg-indigo-500 text-white rounded-2xl rounded-br-sm' 
              : 'bg-slate-800/80 backdrop-blur text-slate-200 border border-slate-700/50 rounded-2xl rounded-bl-sm'
          ]"
        >
          {{ msg.content }}
        </div>
      </div>
      
      <!-- 打字动画 -->
      <div v-if="isTyping" class="flex justify-start">
        <div class="bg-slate-800/80 backdrop-blur p-4 rounded-2xl rounded-bl-sm border border-slate-700/50 flex gap-1.5 items-center">
          <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
          <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 150ms"></span>
          <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 300ms"></span>
        </div>
      </div>
    </div>

    <!-- 输入框区域 -->
    <div class="shrink-0 relative z-10">
      <input 
        v-model="userInput" 
        @keyup.enter="sendMessage"
        @focus="isInsightsCollapsed = true"
        type="text" 
        placeholder="向 AI 咨询你的健康数据..."
        class="w-full bg-slate-900/80 border border-slate-700 text-white text-sm rounded-full py-3 pl-4 pr-12 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-500 shadow-inner"
        :disabled="isTyping"
      />
      <button 
        @click="sendMessage"
        :disabled="isTyping || !userInput.trim()"
        class="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:hover:bg-indigo-500 text-white rounded-full transition-colors"
      >
        <Send class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>
