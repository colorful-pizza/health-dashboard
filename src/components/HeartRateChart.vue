<script setup>
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import { ref, watch, onMounted } from 'vue'

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent])

const props = defineProps({
  hrData: {
    type: Array,
    default: () => [65, 68, 62, 75, 71, 64, 66] // fallback
  },
  currentHr: {
    type: Number,
    default: 66
  }
});

const option = ref({});

const updateChart = () => {
  option.value = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderColor: '#eee',
      textStyle: { color: '#333' }
    },
    grid: {
      left: '0%',
      right: '0%',
      bottom: '0%',
      top: '10%',
      containLabel: false
    },
    xAxis: {
      type: 'category',
      show: false,
      data: Array.from({length: props.hrData.length}, (_, i) => i) // mock timeline
    },
    yAxis: {
      type: 'value',
      show: false,
      min: 'dataMin'
    },
    series: [
      {
        data: props.hrData,
        type: 'line',
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#0ea5e9' // brand-blue-dark 高亮色
        },
        itemStyle: {
          color: '#0ea5e9'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{
                offset: 0, color: 'rgba(14, 165, 233, 0.2)' 
            }, {
                offset: 1, color: 'rgba(14, 165, 233, 0)'
            }]
          }
        },
        symbol: 'none'
      }
    ]
  };
};

watch(() => props.hrData, updateChart, { deep: true });
onMounted(updateChart);
</script>

<template>
  <div class="bg-blue-50/50 p-6 rounded-[2.5rem] h-full flex flex-col relative overflow-hidden shadow-sm">
    <div class="z-10 relative">
      <h3 class="text-sm font-medium text-slate-500 mb-1">Heart Rate Trend</h3>
      <div class="flex items-baseline gap-2">
        <span class="text-4xl font-bold text-slate-900 tracking-tight">{{ currentHr || '--' }}</span>
        <span class="text-sm font-medium text-slate-500">bpm (avg)</span>
      </div>
    </div>
    
    <div class="flex-1 mt-4 -mx-6 -mb-6 relative z-0 min-h-[100px]">
      <v-chart class="w-full h-full" :option="option" autoresize />
    </div>
  </div>
</template>