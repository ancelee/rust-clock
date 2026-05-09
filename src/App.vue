<script setup lang="ts">
import { ref } from "vue";
import { Drawer, Button } from "ant-design-vue";
import { HistoryOutlined } from "@ant-design/icons-vue";
import PomodoroClock from "./components/PomodoroClock.vue";
import PomodoroRecords from "./components/PomodoroRecords.vue";

const refreshRecords = ref(0);
const showDrawer = ref(false);

function handleRecordAdded() {
  refreshRecords.value++;
}

function openDrawer() {
  showDrawer.value = true;
}

function closeDrawer() {
  showDrawer.value = false;
}
</script>

<template>
  <div class="app-container">
    <div class="app-content">
      <PomodoroClock @record-added="handleRecordAdded" />
      
      <div class="view-records-btn">
        <Button 
          type="primary" 
          size="large" 
          style="background-color: #667eea; border-color: #667eea;"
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
      @close="closeDrawer"
    >
      <PomodoroRecords :key="refreshRecords" />
    </Drawer>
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
  background: #f5f5f5;
}

.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.app-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: center;
}

.view-records-btn {
  margin-top: -30px;
}

.view-records-btn .ant-btn {
  border-radius: 24px;
}
</style>
