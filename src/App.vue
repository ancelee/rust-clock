<script setup lang="ts">
import { ref, watchEffect } from "vue";
import {
  Button as TButton,
  Drawer as TDrawer,
} from "tdesign-vue-next";
import PomodoroClock from "./components/PomodoroClock.vue";
import PomodoroRecords from "./components/PomodoroRecords.vue";

const refreshRecords = ref(0);
const showDrawer = ref(false);
const isDark = ref(false);

function handleRecordAdded() {
  refreshRecords.value++;
}

function openDrawer() {
  showDrawer.value = true;
}

function closeDrawer() {
  showDrawer.value = false;
}

function toggleDarkMode() {
  isDark.value = !isDark.value;
}

watchEffect(() => {
  if (isDark.value) {
    document.documentElement.classList.add('dark');
    document.documentElement.setAttribute('theme-mode', 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('theme-mode');
  }
});
</script>

<template>
  <div class="app-container">
    <div class="app-content">
      <div class="header">
        <TButton variant="text" size="large" shape="circle" @click="toggleDarkMode">
          <template #icon>
            <svg v-if="!isDark" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          </template>
        </TButton>
      </div>

      <PomodoroClock @record-added="handleRecordAdded" />

      <div class="view-records-btn">
        <TButton variant="text" size="medium" @click="openDrawer">
          <template #icon>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </template>
          查看记录
        </TButton>
      </div>
    </div>

    <TDrawer
      v-model:visible="showDrawer"
      placement="bottom"
      size="600px"
      header="📊 番茄记录"
      :close-btn="true"
      :footer="false"
      @close-btn-click="closeDrawer"
    >
      <PomodoroRecords :key="refreshRecords" />
    </TDrawer>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  width: 100%;
  height: 100%;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--td-bg-color-container);
  color: var(--td-text-color-primary);
  transition: background-color 0.3s, color 0.3s;
}

.app-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}

.header {
  position: absolute;
  top: 16px;
  right: 16px;
}

.view-records-btn {
  margin-top: -30px;
}
</style>
