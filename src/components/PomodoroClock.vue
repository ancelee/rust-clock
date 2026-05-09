<script setup lang="ts">
import { ref, computed, onUnmounted } from "vue";
import { Button, Progress, Card } from "ant-design-vue";

type TimerMode = "work" | "break";

const mode = ref<TimerMode>("work");
const isRunning = ref(false);
const workMinutes = ref(25);
const breakMinutes = ref(5);
const timeLeft = ref(workMinutes.value * 60);
const sessionCount = ref(0);

let timerInterval: ReturnType<typeof setInterval> | null = null;

const totalSeconds = computed(() => 
  mode.value === "work" ? workMinutes.value * 60 : breakMinutes.value * 60
);

const progress = computed(() => 
  ((totalSeconds.value - timeLeft.value) / totalSeconds.value) * 100
);

const formattedTime = computed(() => {
  const minutes = Math.floor(timeLeft.value / 60);
  const seconds = timeLeft.value % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
});

const modeText = computed(() => 
  mode.value === "work" ? "专注时间" : "休息时间"
);

const modeColor = computed(() => 
  mode.value === "work" ? "#ff6b6b" : "#6bcb77"
);

function startTimer() {
  if (isRunning.value) return;
  
  isRunning.value = true;
  timerInterval = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--;
    } else {
      handleTimerComplete();
    }
  }, 1000);
}

function pauseTimer() {
  isRunning.value = false;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resetTimer() {
  pauseTimer();
  timeLeft.value = totalSeconds.value;
}

function handleTimerComplete() {
  pauseTimer();
  
  if (mode.value === "work") {
    sessionCount.value++;
    mode.value = "break";
  } else {
    mode.value = "work";
  }
  
  timeLeft.value = totalSeconds.value;
}

function switchMode(newMode: TimerMode) {
  if (isRunning.value) pauseTimer();
  mode.value = newMode;
  timeLeft.value = totalSeconds.value;
}

onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval);
  }
});
</script>

<template>
  <Card 
    class="pomodoro-card" 
    :style="{ borderColor: modeColor, boxShadow: `0 4px 20px ${modeColor}30` }"
  >
    <div class="pomodoro-header">
      <h1 class="title">🍅 番茄时钟</h1>
      <p class="subtitle">专注工作，高效休息</p>
    </div>

    <div class="mode-tabs">
      <Button 
        type="primary"
        :class="{ active: mode === 'work' }"
        :style="{ backgroundColor: mode === 'work' ? modeColor : '#fff', color: mode === 'work' ? '#fff' : modeColor, borderColor: modeColor }"
        @click="switchMode('work')"
      >
        专注
      </Button>
      <Button 
        type="primary"
        :class="{ active: mode === 'break' }"
        :style="{ backgroundColor: mode === 'break' ? modeColor : '#fff', color: mode === 'break' ? '#fff' : modeColor, borderColor: modeColor }"
        @click="switchMode('break')"
      >
        休息
      </Button>
    </div>

    <div class="timer-display">
      <div class="time-circle" :style="{ borderColor: modeColor }">
        <div class="time-text" :style="{ color: modeColor }">
          {{ formattedTime }}
        </div>
        <div class="mode-indicator">{{ modeText }}</div>
      </div>
    </div>

    <Progress 
      :percent="progress" 
      :strokeColor="modeColor"
      :showInfo="false"
      :strokeWidth="6"
    />

    <div class="controls">
      <Button 
        type="primary" 
        size="large" 
        :style="{ backgroundColor: modeColor, borderColor: modeColor }"
        @click="isRunning ? pauseTimer() : startTimer()"
      >
        {{ isRunning ? "⏸ 暂停" : "▶ 开始" }}
      </Button>
      <Button 
        size="large" 
        @click="resetTimer"
      >
        ↺ 重置
      </Button>
    </div>

    <div class="session-info">
      <span>已完成番茄数: </span>
      <span class="session-count" :style="{ color: modeColor }">{{ sessionCount }}</span>
    </div>

    <div class="settings">
      <div class="setting-item">
        <label>专注时长 (分钟):</label>
        <input 
          type="number" 
          v-model.number="workMinutes" 
          min="1" 
          max="60"
          @change="mode === 'work' && resetTimer()"
        />
      </div>
      <div class="setting-item">
        <label>休息时长 (分钟):</label>
        <input 
          type="number" 
          v-model.number="breakMinutes" 
          min="1" 
          max="30"
          @change="mode === 'break' && resetTimer()"
        />
      </div>
    </div>
  </Card>
</template>

<style scoped>
.pomodoro-card {
  width: 400px;
  max-width: 90vw;
  margin: 0 auto;
  padding: 32px;
  border-radius: 24px;
}

.pomodoro-header {
  text-align: center;
  margin-bottom: 24px;
}

.title {
  font-size: 28px;
  font-weight: bold;
  margin: 0 0 8px 0;
}

.subtitle {
  color: #666;
  margin: 0;
}

.mode-tabs {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 24px;
}

.mode-tabs .ant-btn {
  border-radius: 20px;
  transition: all 0.3s ease;
}

.mode-tabs .ant-btn.active {
  transform: scale(1.05);
}

.timer-display {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.time-circle {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  border: 8px solid;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  transition: border-color 0.3s ease;
}

.time-text {
  font-size: 48px;
  font-weight: bold;
  font-family: 'Courier New', monospace;
}

.mode-indicator {
  font-size: 16px;
  color: #888;
  margin-top: 8px;
}

.controls {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 24px;
}

.controls .ant-btn {
  border-radius: 20px;
}

.session-info {
  text-align: center;
  margin-top: 24px;
  font-size: 16px;
}

.session-count {
  font-size: 24px;
  font-weight: bold;
}

.settings {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.setting-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.setting-item label {
  font-size: 14px;
  color: #666;
}

.setting-item input {
  width: 60px;
  padding: 8px;
  text-align: center;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  outline: none;
  transition: border-color 0.3s ease;
}

.setting-item input:focus {
  border-color: #ff6b6b;
}

.setting-item input[type="number"]::-webkit-inner-spin-button,
.setting-item input[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  appearance: none;
  margin: 0;
}

.setting-item input[type="number"] {
  -moz-appearance: textfield;
  appearance: textfield;
}
</style>
