<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { List, Tag, Empty, Button, Popconfirm, Statistic, Row, Col } from "ant-design-vue";
import { ClockCircleOutlined, CoffeeOutlined, DeleteOutlined } from "@ant-design/icons-vue";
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
    <div class="records-header">
      <h2 class="records-title">📊 番茄记录</h2>
    </div>

    <Row :gutter="16" class="stats-row">
      <Col :span="8">
        <Statistic
          title="专注次数"
          :value="workRecords.length"
          prefix="🍅"
          class="stat-work"
        />
      </Col>
      <Col :span="8">
        <Statistic
          title="专注时长"
          :value="Math.floor(totalWorkTime / 60)"
          suffix="分钟"
          prefix="⏱"
        />
      </Col>
      <Col :span="8">
        <Statistic
          title="完成率"
          :value="workRecords.length > 0 ? Math.round((completedWorkCount / workRecords.length) * 100) : 0"
          suffix="%"
          prefix="✅"
        />
      </Col>
    </Row>

    <div class="records-info">
      <span>共 {{ records.length }} 条记录</span>
      <Popconfirm
        title="确认清空所有记录吗？"
        ok-text="确认"
        cancel-text="取消"
        @confirm="handleClear"
      >
        <Button type="text" danger :disabled="records.length === 0">
          <template #icon><DeleteOutlined /></template>
          清空记录
        </Button>
      </Popconfirm>
    </div>

    <List
      :data-source="records"
      v-if="records.length > 0"
      class="records-list"
    >
      <template #renderItem="{ item }">
        <List.Item class="record-item">
          <List.Item.Meta>
            <template #avatar>
              <span class="record-icon">
                <component :is="item.type === 'work' ? ClockCircleOutlined : CoffeeOutlined" />
              </span>
            </template>
            <template #title>
              <span class="record-title">
                <Tag :color="item.type === 'work' ? 'red' : 'green'">
                  {{ item.type === "work" ? "专注" : "休息" }}
                </Tag>
                <Tag v-if="item.completed" color="success">已完成</Tag>
                <Tag v-else color="default">未完成</Tag>
              </span>
            </template>
            <template #description>
              <div class="record-description">
                <span>开始时间：{{ formatDate(item.startTime) }}</span>
                <span>时长：{{ formatDuration(item.duration) }}</span>
              </div>
            </template>
          </List.Item.Meta>
          <Popconfirm
            title="确认删除这条记录吗？"
            ok-text="确认"
            cancel-text="取消"
            @confirm="handleDelete(item.id)"
          >
            <Button type="text" danger size="small">
              <template #icon><DeleteOutlined /></template>
            </Button>
          </Popconfirm>
        </List.Item>
      </template>
    </List>
    <Empty v-else description="暂无记录，开始你的第一个番茄吧！" class="empty-state" />
  </div>
</template>

<style>
.records-container {
  width: 100%;
  height: 568px;
  display: flex;
  flex-direction: column;
  background: var(--bg-card, #fff);
  color: var(--text-primary, #1a1a1a);
}

.records-header {
  padding: 16px 24px;
  border-bottom: 1px solid var(--border-color, #eee);
}

.records-title {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
  color: var(--text-primary, #1a1a1a);
}

.stats-row {
  padding: 16px 24px;
  border-bottom: 1px solid var(--border-color, #eee);
}

.stat-work .ant-statistic-content-value {
  color: var(--work-color, #ff6b6b) !important;
}

.records-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  color: var(--text-secondary, #666);
}

.records-list {
  flex: 1;
  overflow-y: auto;
}

.record-item {
  border-bottom: 1px solid var(--border-light, #f0f0f0);
  padding: 12px 24px;
}

.record-icon {
  font-size: 24px;
  color: var(--text-muted, #888);
}

.record-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.record-description {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--text-secondary, #666);
  font-size: 14px;
}

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
