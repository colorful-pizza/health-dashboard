<script setup>
import { ref, onMounted } from 'vue';
import { User, Key, Bell, Shield, Database, Smartphone, Activity } from 'lucide-vue-next';

const apiKey = ref('');

onMounted(() => {
  const savedKey = localStorage.getItem('deepseek_api_key');
  if (savedKey) apiKey.value = savedKey;
});

const saveKey = () => {
  localStorage.setItem('deepseek_api_key', apiKey.value);
  alert('API Key saved successfully!');
};
</script>

<template>
  <div class="h-full flex flex-col max-w-4xl mx-auto w-full pb-24 md:pb-0">
    <header class="mb-8 shrink-0">
      <h1 class="text-3xl font-bold text-slate-900 tracking-tight">系统设置</h1>
      <p class="text-slate-500 font-medium mt-2">管理您的偏好和连接</p>
    </header>

    <div class="flex-1 overflow-y-auto pr-2 custom-scrollbar">
      <div class="space-y-6">
        
        <!-- API Configuration -->
        <div class="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <div class="flex items-center gap-3 mb-6">
            <div class="p-2 bg-indigo-50 rounded-xl">
              <Key class="w-5 h-5 text-indigo-600" />
            </div>
            <h2 class="text-xl font-bold text-slate-800">AI 模型配置</h2>
          </div>
          
          <div class="space-y-4 max-w-2xl">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2">Deepseek API 密钥</label>
              <div class="flex gap-3">
                <input 
                  v-model="apiKey"
                  type="password" 
                  placeholder="sk-..."
                  class="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                />
                <button @click="saveKey" class="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-sm">
                  保存
                </button>
              </div>
              <p class="text-xs text-slate-500 mt-2">您的密钥仅保存在本地浏览器中，绝不会发送到我们的服务器。</p>
            </div>
          </div>
        </div>

        <!-- Data Sources -->
        <div class="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <div class="flex items-center gap-3 mb-6">
            <div class="p-2 bg-emerald-50 rounded-xl">
              <Database class="w-5 h-5 text-emerald-600" />
            </div>
            <h2 class="text-xl font-bold text-slate-800">数据连接</h2>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="flex items-center justify-between p-4 border border-slate-100 rounded-2xl bg-slate-50">
              <div class="flex items-center gap-3">
                <Smartphone class="w-8 h-8 text-slate-400" />
                <div>
                  <h4 class="font-bold text-slate-800">小米澎湃 OS</h4>
                  <p class="text-xs text-emerald-500 font-bold mt-0.5">已连接 (本地 JSON)</p>
                </div>
              </div>
              <button class="text-xs font-bold text-slate-400 hover:text-slate-600">断开连接</button>
            </div>
            
            <div class="flex items-center justify-between p-4 border border-slate-100 rounded-2xl bg-slate-50">
              <div class="flex items-center gap-3">
                <Activity class="w-8 h-8 text-slate-400" />
                <div>
                  <h4 class="font-bold text-slate-800">健康手环</h4>
                  <p class="text-xs text-emerald-500 font-bold mt-0.5">已连接 (本地 JSON)</p>
                </div>
              </div>
              <button class="text-xs font-bold text-slate-400 hover:text-slate-600">断开连接</button>
            </div>
          </div>
        </div>

        <!-- Preferences -->
        <div class="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-sm mb-8">
          <div class="flex items-center gap-3 mb-6">
            <div class="p-2 bg-orange-50 rounded-xl">
              <User class="w-5 h-5 text-orange-600" />
            </div>
            <h2 class="text-xl font-bold text-slate-800">个性化偏好</h2>
          </div>
          
          <div class="space-y-4 max-w-xl">
            <div class="flex items-center justify-between py-3 border-b border-slate-100">
              <div>
                <h4 class="font-bold text-slate-800">推送通知</h4>
                <p class="text-xs text-slate-500">当疲劳指数过高时接收警报</p>
              </div>
              <div class="w-12 h-6 bg-indigo-500 rounded-full relative cursor-pointer shadow-inner">
                <div class="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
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