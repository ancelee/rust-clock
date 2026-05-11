<script setup lang="ts">
import { ref, computed, watchEffect } from "vue";
import { Drawer, Button, ConfigProvider, theme } from "ant-design-vue";
import { HistoryOutlined } from "@ant-design/icons-vue";
import PomodoroClock from "./components/PomodoroClock.vue";
import PomodoroRecords from "./components/PomodoroRecords.vue";

const refreshRecords = ref(0);
const showDrawer = ref(false);
const isDark = ref(false);

const { darkAlgorithm, defaultAlgorithm } = theme;

const currentTheme = computed(() => ({
  algorithm: isDark.value ? darkAlgorithm : defaultAlgorithm,
  token: {
    colorPrimary: '#ff6b6b',
  },
}));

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
  } else {
    document.documentElement.classList.remove('dark');
  }
});
</script>

<template>
  <ConfigProvider :theme="currentTheme">
    <div class="app-container" :class="{ 'dark': isDark }">
      <div class="app-content">
        <div class="header">
          <Button 
            type="text" 
            size="large" 
            @click="toggleDarkMode"
            class="theme-toggle-btn"
          >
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
          </Button>
        </div>
        
        <PomodoroClock @record-added="handleRecordAdded" />
        
        <div class="view-records-btn">
          <Button 
            type="text" 
            size="large" 
            @click="openDrawer"
          >
            <template #icon><HistoryOutlined /></template>
            查看记录
          </Button>
        </div>
      </div>

      <Drawer
        v-model:open="showDrawer"
        placement="bottom"
        :height="600"
        :closable="false"
        :body-style="{ padding: 0, background: 'var(--bg-card, #fff)' }"
        :header-style="{ background: 'var(--bg-card, #fff)' }"
        root-class-name="records-drawer"
        @close="closeDrawer"
      >
        <PomodoroRecords :key="refreshRecords" />
      </Drawer>
    </div>
  </ConfigProvider>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --bg-primary: #f5f5f5;
  --bg-card: #ffffff;
  --text-primary: #1a1a1a;
  --text-secondary: #666666;
  --text-muted: #999999;
  --border-color: #eeeeee;
  --border-light: #f0f0f0;
  --input-border: #dddddd;
  --input-bg: #ffffff;
  --work-color: #ff6b6b;
  --break-color: #6bcb77;
  --drawer-header-border: #eeeeee;
}

html.dark {
  --bg-primary: #141414;
  --bg-card: #1f1f1f;
  --text-primary: #e8e8e8;
  --text-secondary: #a0a0a0;
  --text-muted: #6a6a6a;
  --border-color: #303030;
  --border-light: #2a2a2a;
  --input-border: #3a3a3a;
  --input-bg: #2a2a2a;
  --work-color: #ff8787;
  --break-color: #7dd893;
  --drawer-header-border: #303030;
}

html, body, #app {
  width: 100%;
  height: 100%;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: background 0.3s ease, color 0.3s ease;
}

.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: background 0.3s ease, color 0.3s ease;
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

.theme-toggle-btn {
  color: var(--text-muted);
}

.view-records-btn {
  margin-top: -30px;
}

.view-records-btn .ant-btn {
  border-radius: 24px;
  color: var(--text-muted);
}

.records-drawer .ant-drawer-content {
  background: var(--bg-card, #fff) !important;
}

.records-drawer .ant-drawer-header {
  background: var(--bg-card, #fff) !important;
  border-bottom-color: var(--border-color, #eee) !important;
}
</style>
