<script setup>
import { ref } from 'vue';
import { Activity, Mail, Lock, ArrowRight, UserPlus, Fingerprint } from 'lucide-vue-next';

const emit = defineEmits(['login']);
const isLoginMode = ref(true);
const isLoading = ref(false);

const email = ref('');
const password = ref('');

const handleAuth = () => {
  isLoading.value = true;
  setTimeout(() => {
    isLoading.value = false;
    emit('login');
  }, 800);
};

const oneClickLogin = () => {
  isLoading.value = true;
  setTimeout(() => {
    isLoading.value = false;
    emit('login');
  }, 600);
};
</script>

<template>
  <div class="flex items-center justify-center w-full h-full bg-slate-100 p-4">
    <div class="bg-white p-8 md:p-12 rounded-[3rem] shadow-2xl w-full max-w-md border border-slate-100 relative overflow-hidden">
      <!-- Decorative BG -->
      <div class="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
      
      <div class="relative z-10">
        <div class="flex flex-col items-center mb-10">
          <div class="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-6">
            <Activity class="w-8 h-8 text-white" />
          </div>
          <h1 class="font-black text-3xl tracking-tight text-slate-900 mb-2">Health<span class="text-indigo-500">OS</span></h1>
          <p class="text-sm font-medium text-slate-500">
            {{ isLoginMode ? 'Welcome back, sign in to continue' : 'Create an account to start tracking' }}
          </p>
        </div>

        <form @submit.prevent="handleAuth" class="space-y-5">
          <div v-if="!isLoginMode" class="space-y-1">
            <label class="text-xs font-bold text-slate-700 uppercase tracking-wider">Full Name</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <UserPlus class="h-5 w-5 text-slate-400" />
              </div>
              <input type="text" placeholder="John Doe" class="block w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" />
            </div>
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-slate-700 uppercase tracking-wider">Email</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail class="h-5 w-5 text-slate-400" />
              </div>
              <input v-model="email" type="email" required placeholder="you@example.com" class="block w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" />
            </div>
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-slate-700 uppercase tracking-wider">Password</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock class="h-5 w-5 text-slate-400" />
              </div>
              <input v-model="password" type="password" required placeholder="••••••••" class="block w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" />
            </div>
          </div>

          <button type="submit" :disabled="isLoading" class="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-2xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors mt-8 disabled:opacity-70">
            <svg v-if="isLoading" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            <span v-else>{{ isLoginMode ? 'Sign In' : 'Create Account' }}</span>
            <ArrowRight v-if="!isLoading" class="w-4 h-4" />
          </button>
        </form>

        <div v-if="isLoginMode" class="mt-6">
          <div class="relative">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-slate-200"></div>
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-2 bg-white text-slate-500 font-medium">Or</span>
            </div>
          </div>

          <button @click="oneClickLogin" :disabled="isLoading" class="mt-6 w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-slate-200 rounded-2xl shadow-sm text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 transition-colors disabled:opacity-70">
            <Fingerprint class="w-5 h-5 text-indigo-500" />
            One-Click Login (Main Account)
          </button>
        </div>

        <p class="mt-8 text-center text-sm text-slate-500 font-medium">
          {{ isLoginMode ? "Don't have an account?" : "Already have an account?" }}
          <button @click="isLoginMode = !isLoginMode" class="font-bold text-indigo-600 hover:text-indigo-500 transition-colors">
            {{ isLoginMode ? 'Sign up' : 'Log in' }}
          </button>
        </p>
      </div>
    </div>
  </div>
</template>