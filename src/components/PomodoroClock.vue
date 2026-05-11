<script setup lang="ts">
import { ref, computed, onUnmounted } from "vue";
import { Button, Progress } from "ant-design-vue";
import { addRecord } from "@/services/pomodoroStore";
import type { PomodoroType } from "@/types/pomodoro";

const emit = defineEmits<{
  (e: 'record-added'): void;
}>();

type TimerMode = PomodoroType;

const mode = ref<TimerMode>("work");
const isRunning = ref(false);
const workMinutes = ref(25);
const breakMinutes = ref(5);
const timeLeft = ref(workMinutes.value * 60);
const sessionCount = ref(0);
const startTime = ref<number | null>(null);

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

const modeColor = computed<string>(() => 
  mode.value === "work" ? "var(--work-color)" : "var(--break-color)"
);

async function startTimer() {
  if (isRunning.value) return;
  
  isRunning.value = true;
  startTime.value = Date.now();
  
  timerInterval = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--;
    } else {
      handleTimerComplete();
    }
  }, 1000);
}

async function pauseTimer() {
  isRunning.value = false;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  
  if (startTime.value) {
    const duration = Math.floor((Date.now() - startTime.value) / 1000);
    const totalDuration = totalSeconds.value;
    const completed = duration >= totalDuration * 0.9;
    
    await addRecord({
      type: mode.value,
      startTime: new Date(startTime.value).toISOString(),
      duration: completed ? totalDuration : duration,
      completed,
    });
    
    startTime.value = null;
    emit('record-added');
  }
}

function resetTimer() {
  pauseTimer();
  timeLeft.value = totalSeconds.value;
}

async function handleTimerComplete() {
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
  <div class="pomodoro-container">
    <div class="pomodoro-header">
      <h1 class="title">🍅 番茄时钟</h1>
      <p class="subtitle">专注工作，高效休息</p>
    </div>

    <div class="mode-tabs">
      <a-button 
        type="primary"
        :class="{ active: mode === 'work' }"
        :style="{ backgroundColor: mode === 'work' ? modeColor : 'var(--bg-card)', color: mode === 'work' ? '#fff' : modeColor, borderColor: modeColor }"
        @click="switchMode('work')"
      >
        专注
      </a-button>
      <a-button 
        type="primary"
        :class="{ active: mode === 'break' }"
        :style="{ backgroundColor: mode === 'break' ? modeColor : 'var(--bg-card)', color: mode === 'break' ? '#fff' : modeColor, borderColor: modeColor }"
        @click="switchMode('break')"
      >
        休息
      </a-button>
    </div>

    <div class="timer-display">
      <Progress
        type="circle"
        :percent="progress"
        :stroke-color="modeColor as string"
        :size="260"
        :stroke-width="8"
        :show-info="false"
      />
      <div class="time-circle-content">
        <div class="time-text" :style="{ color: modeColor }">
          {{ formattedTime }}
        </div>
        <div class="mode-indicator">{{ modeText }}</div>
      </div>
    </div>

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
  </div>
</template>

<style>
.pomodoro-container {
  width: 100%;
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pomodoro-header {
  text-align: center;
  margin-bottom: 32px;
}

.title {
  font-size: 32px;
  font-weight: bold;
  margin: 0 0 8px 0;
  color: var(--text-primary);
}

.subtitle {
  color: var(--text-secondary);
  margin: 0;
}

.mode-tabs {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 32px;
}

.mode-tabs .ant-btn {
  border-radius: 24px;
  transition: all 0.3s ease;
}

.mode-tabs .ant-btn.active {
  transform: scale(1.05);
}

.timer-display {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 32px;
}

.time-circle-content {
  position: absolute;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.time-text {
  font-size: 56px;
  font-weight: bold;
  font-family: 'SF Mono', 'Courier New', monospace;
}

.mode-indicator {
  font-size: 18px;
  color: var(--text-muted);
  margin-top: 8px;
}

.controls {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 8px;
}

.controls .ant-btn {
  border-radius: 24px;
}

.session-info {
  text-align: center;
  margin-top: 32px;
  font-size: 18px;
  color: var(--text-primary);
}

.session-count {
  font-size: 28px;
  font-weight: bold;
}

.settings {
  display: flex;
  justify-content: center;
  gap: 32px;
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--border-color);
}

.setting-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.setting-item label {
  font-size: 14px;
  color: var(--text-secondary);
}

.setting-item input {
  width: 70px;
  padding: 10px;
  text-align: center;
  border: 2px solid var(--input-border);
  border-radius: 10px;
  font-size: 18px;
  outline: none;
  background: var(--input-bg);
  color: var(--text-primary);
  transition: border-color 0.3s ease;
}

.setting-item input:focus {
  border-color: var(--work-color);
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
