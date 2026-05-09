export type PomodoroType = 'work' | 'break';

export interface PomodoroRecord {
  id: string;
  type: PomodoroType;
  startTime: string; // ISO string
  duration: number; // 秒
  completed: boolean;
}

export interface PomodoroStore {
  records: PomodoroRecord[];
}
