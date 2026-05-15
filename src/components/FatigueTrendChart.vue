<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import * as echarts from 'echarts';
import { Brain, Info, AlertTriangle, CheckCircle2 } from 'lucide-vue-next';

const props = defineProps({
  // 选中的日期，默认为 2026-05-13
  selectedDate: {
    type: String,
    default: '2026-05-13'
  }
});

const chartRef = ref(null);
const allData = ref([]);
const todayScore = ref(0);
const todayRemark = ref('');
const weekTrend = ref([]); // 存储本周 7 天的数据（包含预测）

// 监听日期变化
watch(() => props.selectedDate, () => {
  updateSelectedDateData();
});

// 加载数据
const loadData = async () => {
  try {
    const response = await fetch('/health_dashboard_data.json'); // 假设文件在 public 目录下或已被正确映射
    const data = await response.json();
    allData.value = data;
    updateSelectedDateData();
  } catch (e) {
    console.error('Failed to load health data:', e);
  }
};

const updateSelectedDateData = () => {
  const todayEntry = allData.value.find(d => d.Date === props.selectedDate);
  if (todayEntry) {
    todayScore.value = todayEntry.fatigue_score || 0;
    todayRemark.value = todayEntry.fatigue_remark || '数据不足';
  }

  // 获取本周趋势 (前 5 天历史 + 今天 + 1 天预测)
  // 为了简化展示，我们直接取 selectedDate 前后的数据
  const currentIndex = allData.value.findIndex(d => d.Date === props.selectedDate);
  if (currentIndex !== -1) {
    const start = Math.max(0, currentIndex - 5);
    const end = Math.min(allData.value.length, currentIndex + 2);
    weekTrend.value = allData.value.slice(start, end).map((item, idx, arr) => ({
      date: item.Date,
      score: item.fatigue_score,
      isPredicted: item.Date > props.selectedDate
    }));
    initChart();
  }
};

const initChart = () => {
  if (!chartRef.value) return;
  
  const myChart = echarts.init(chartRef.value);
  
  const dates = weekTrend.value.map(d => d.date.split('-').slice(1).join('/'));
  const scores = weekTrend.value.map(d => ({
    value: d.score,
    isForecast: d.isPredicted
  }));

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e2e8f0',
      textStyle: { color: '#1e293b', fontWeight: 'bold' },
      formatter: (params) => {
        const data = params[0].data;
        return `${params[0].name}<br/>
                <span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:${params[0].color};"></span>
                Score: ${data.value}${data.isForecast ? ' (预测)' : ''}`;
      }
    },
    grid: {
      left: '4%',
      right: '4%',
      bottom: '12%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#94a3b8',
        fontWeight: 'bold',
        fontSize: 10,
        margin: 10
      }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: '#f1f5f9'
        }
      },
      axisLabel: {
        color: '#94a3b8',
        fontWeight: 'bold',
        fontSize: 10
      }
    },
    series: [
      {
        name: 'Fatigue Score',
        data: scores,
        type: 'line',
        smooth: 0.5,
        symbol: 'none', // 移除圆点，追求极致线条美感
        lineStyle: {
          width: 4,
          color: '#4f46e5',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(79, 70, 229, 0.25)' },
            { offset: 1, color: 'rgba(79, 70, 229, 0)' }
          ])
        }
      }
    ]
  };

  myChart.setOption(option);
  setTimeout(() => myChart.resize(), 100);
  window.addEventListener('resize', () => myChart.resize());
};

onMounted(() => {
  loadData();
});

const translatedRemark = computed(() => {
  const map = {
    'Optimal': '状态极佳',
    'Good': '状态良好',
    'Moderate': '轻微疲劳',
    'High Fatigue': '高度疲劳',
    'Severe Fatigue': '极度疲劳',
    'Low': '状态极佳',
    'Normal': '状态良好',
    'Elevated': '轻微疲劳',
    'High': '高度疲劳',
  };
  return map[todayRemark.value] || todayRemark.value;
});

const statusColor = computed(() => {
  if (todayScore.value > 75) return 'text-rose-500 bg-rose-50 border-rose-100';
  if (todayScore.value > 55) return 'text-amber-600 bg-amber-50 border-amber-100';
  return 'text-emerald-600 bg-emerald-50 border-emerald-100';
});

const StatusIcon = computed(() => {
  if (todayScore.value > 75) return AlertTriangle;
  if (todayScore.value > 55) return Info;
  return CheckCircle2;
});

</script>

<template>
  <div class="bg-indigo-50/30 p-6 rounded-[2rem] border border-indigo-100 shadow-sm h-full flex flex-col relative overflow-hidden">
    <!-- 文本内容层 -->
    <div class="z-10 relative">
      <div class="flex justify-between items-start mb-4 relative z-10">
        <div>
          <h3 class="font-bold text-slate-400 text-xs tracking-widest uppercase mb-1">疲劳指数</h3>
          <div class="flex items-baseline gap-3">
            <span class="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter">{{ todayScore }}</span>
            <span :class="['text-xs sm:text-sm font-bold px-3 py-1 rounded-full border whitespace-nowrap', statusColor]">
              {{ translatedRemark }}
            </span>
          </div>
        </div>
        <div class="p-2 bg-indigo-50 rounded-xl text-indigo-500">
          <Brain class="w-5 h-5" />
        </div>
      </div>
    </div>

    <!-- 极简背景曲线层 -->
    <div class="absolute inset-0 top-16 sm:top-20 z-0" ref="chartRef"></div>
  </div>
</template>
