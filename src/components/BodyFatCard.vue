<script setup>
defineProps({
  metrics: {
    type: Object,
    default: () => ({
      weight: 61.5,
      fat_rate: 9.2,
      bmi: 19.2
    })
  }
});
</script>

<template>
  <div class="bg-[#DFDBCD] p-6 rounded-[2.5rem] h-full flex flex-col justify-between shadow-sm relative overflow-hidden">
    <!-- 燕麦色背景风格 -->
    <div>
        <h3 class="text-sm font-medium text-amber-900/60 mb-1">Body Composition</h3>
        <div class="flex items-baseline gap-2">
            <span class="text-4xl font-bold text-amber-950 tracking-tight">{{ metrics.weight }}</span>
            <span class="text-sm font-medium text-amber-900/60">kg</span>
        </div>
    </div>

    <div class="mt-6 flex gap-4">
        <div class="flex-1 bg-white/40 p-4 rounded-2xl">
             <span class="text-xs font-medium text-amber-900/50 block mb-1">Fat Rate</span>
             <span class="font-bold text-amber-950">{{ metrics.fat_rate }}%</span>
        </div>
        <div class="flex-1 bg-white/40 p-4 rounded-2xl">
             <span class="text-xs font-medium text-amber-900/50 block mb-1">BMI</span>
             <span class="font-bold text-amber-950">{{ metrics.bmi }}</span>
        </div>
    </div>
  </div>
</template>