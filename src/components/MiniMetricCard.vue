<script setup>
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import VChart from 'vue-echarts';
import { ref, watch, onMounted } from 'vue';
import { Smartphone, Moon, Zap } from 'lucide-vue-next';

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent]);

const props = defineProps({
  type: {
    type: String,
    required: true,
    validator: (value) => ['screen', 'sleep', 'stress'].includes(value)
  },
  value: {
    type: [Number, String],
    required: true
  },
  trendData: {
    type: Array,
    default: () => [0, 0, 0, 0, 0, 0, 0]
  },
  isActive: {
    type: Boolean,
    default: false
  }
});

const option = ref({});

const updateChart = () => {
  const isRed = props.isActive;
  const color = isRed ? '#ffffff' : '#4f46e5';
  const areaColorStart = isRed ? 'rgba(255, 255, 255, 0.4)' : 'rgba(79, 70, 229, 0.15)';
  const areaColorEnd = isRed ? 'rgba(255, 255, 255, 0)' : 'rgba(79, 70, 229, 0)';

  option.value = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      padding: [4, 8],
      textStyle: { fontSize: 10, fontWeight: 'bold' },
      formatter: '{c}'
    },
    grid: {
      left: 0,
      right: 0,
      top: 5,
      bottom: 0,
    },
    xAxis: {
      type: 'category',
      show: false,
      boundaryGap: false
    },
    yAxis: {
      type: 'value',
      show: false,
      min: 'dataMin',
      max: 'dataMax'
    },
    series: [
      {
        data: props.trendData,
        type: 'line',
        smooth: 0.4,
        symbol: 'none',
        lineStyle: {
          width: 2,
          color: color
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: areaColorStart },
              { offset: 1, color: areaColorEnd }
            ]
          }
        }
      }
    ]
  };
};

watch(() => [props.trendData, props.isActive], updateChart, { deep: true });
onMounted(updateChart);

const getIcon = () => {
  if (props.type === 'screen') return Smartphone;
  if (props.type === 'sleep') return Moon;
  return Zap;
};

const getTitle = () => {
  const mapping = {
    screen: '屏幕时间',
    sleep: '睡眠评分',
    stress: '压力指数'
  };
  return mapping[props.type] || props.type;
};

const getUnit = () => {
  const mapping = {
    screen: '小时',
    sleep: '分',
    stress: '分'
  };
  return mapping[props.type] || '';
};
</script>

<template>
  <div 
    :class="[
      'rounded-2xl p-4 sm:p-5 shadow-sm flex justify-between items-center relative overflow-hidden transition-all duration-300',
      isActive ? 'bg-[#ff4d4f] text-white shadow-red-200' : 'bg-white text-slate-800 border border-slate-100'
    ]"
  >
    <div class="z-10 flex flex-col justify-between h-full w-full">
      <div class="flex items-center gap-2 mb-1 sm:mb-2 opacity-80">
        <component :is="getIcon()" class="w-3 h-3 sm:w-4 sm:h-4" />
        <span class="text-[10px] sm:text-xs font-bold tracking-wider uppercase truncate">{{ getTitle() }}</span>
      </div>
      <div class="flex items-baseline gap-1">
        <span class="text-2xl sm:text-3xl font-black">{{ value }}</span>
        <span class="text-xs sm:text-sm font-semibold opacity-70">{{ getUnit() }}</span>
      </div>
    </div>
    
    <!-- Mini Chart -->
    <div class="absolute right-0 bottom-0 w-24 sm:w-32 h-12 sm:h-16 z-0">
      <VChart class="w-full h-full" :option="option" autoresize />
    </div>
  </div>
</template>
