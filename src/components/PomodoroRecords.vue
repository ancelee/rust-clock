<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import {
  List as TList,
  ListItem as TListItem,
  Tag as TTag,
  Empty as TEmpty,
  Button as TButton,
  Popconfirm as TPopconfirm,
  Row as TRow,
  Col as TCol,
} from "tdesign-vue-next";
import { getRecords, deleteRecord, clearRecords } from "@/services/pomodoroStore";
import type { PomodoroRecord } from "@/types/pomodoro";

const records = ref<PomodoroRecord[]>([]);

const workRecords = computed<PomodoroRecord[]>(() => 
  records.value.filter(r => r.type === "work")
);

const totalWorkTime = computed<number>(() => 
  workRecords.value.reduce((sum, r) => sum + r.duration, 0)
);

const completedWorkCount = computed<number>(() => 
  workRecords.value.filter(r => r.completed).length
);

async function loadRecords() {
  records.value = await getRecords();
  records.value.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
}

async function handleDelete(id: string) {
  await deleteRecord(id);
  await loadRecords();
}

async function handleClear() {
  await clearRecords();
  await loadRecords();
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}分${secs}秒`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

onMounted(() => {
  loadRecords();
});
</script>

<template>
  <div class="records-container">
    <TRow :gutter="16" class="stats-row">
      <TCol :span="4">
        <div class="stat-item">
          <span class="stat-label">🍅 专注次数</span>
          <span class="stat-value" style="color: #ff6b6b">{{ workRecords.length }}</span>
        </div>
      </TCol>
      <TCol :span="4">
        <div class="stat-item">
          <span class="stat-label">⏱ 专注时长</span>
          <span class="stat-value">{{ Math.floor(totalWorkTime / 60) }}<span class="stat-unit">分钟</span></span>
        </div>
      </TCol>
      <TCol :span="4">
        <div class="stat-item">
          <span class="stat-label">✅ 完成率</span>
          <span class="stat-value">{{ workRecords.length > 0 ? Math.round((completedWorkCount / workRecords.length) * 100) : 0 }}<span class="stat-unit">%</span></span>
        </div>
      </TCol>
    </TRow>

    <div class="records-info">
      <span>共 {{ records.length }} 条记录</span>
      <TPopconfirm content="确认清空所有记录吗？" @confirm="handleClear">
        <TButton variant="text" theme="danger" :disabled="records.length === 0">
          清空记录
        </TButton>
      </TPopconfirm>
    </div>

    <TList v-if="records.length > 0" class="records-list" split>
      <TListItem v-for="item in records" :key="item.id" class="record-item">
        <div class="record-content">
          <div class="record-left">
            <span class="record-icon">{{ item.type === "work" ? "🍅" : "☕" }}</span>
            <div class="record-detail">
              <div class="record-tags">
                <TTag :theme="item.type === 'work' ? 'danger' : 'success'" size="small" shape="round" variant="light">
                  {{ item.type === "work" ? "专注" : "休息" }}
                </TTag>
                <TTag v-if="item.completed" theme="success" size="small" shape="round" variant="light">已完成</TTag>
                <TTag v-else theme="default" size="small" shape="round" variant="light">未完成</TTag>
              </div>
              <div class="record-meta">
                <span>开始时间：{{ formatDate(item.startTime) }}</span>
                <span>时长：{{ formatDuration(item.duration) }}</span>
              </div>
            </div>
          </div>
          <TPopconfirm content="确认删除这条记录吗？" @confirm="handleDelete(item.id)">
            <TButton variant="text" theme="danger" size="small">
              删除
            </TButton>
          </TPopconfirm>
        </div>
      </TListItem>
    </TList>
    <TEmpty v-else description="暂无记录，开始你的第一个番茄吧！" class="empty-state" />
  </div>
</template>

<style>
.records-container {
  width: 100%;
  height: 500px;
  display: flex;
  flex-direction: column;
}

.stats-row {
  padding: 16px 24px;
  border-bottom: 1px solid rgba(128, 128, 128, 0.15);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.6;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
}

.stat-unit {
  font-size: 14px;
  font-weight: normal;
  opacity: 0.5;
  margin-left: 2px;
}

.records-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  opacity: 0.6;
}

.records-list {
  flex: 1;
  overflow-y: auto;
}

.record-item {
  padding: 12px 24px;
}

.record-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.record-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.record-icon {
  font-size: 24px;
}

.record-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.record-tags {
  display: flex;
  align-items: center;
  gap: 6px;
}

.record-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 13px;
  opacity: 0.6;
}

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
