export type TaskCategory = 'work' | 'personal' | 'health' | 'finance' | 'education';

export type TaskPriority = 'low' | 'medium' | 'high';

export type RepeatOption = 'none' | 'daily' | 'weekly' | 'monthly';

export interface Attachment {
  name: string;
  size: string;
  type: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  reminder: boolean;
  priority: TaskPriority;
  repeat: RepeatOption;
  location?: string;
  attachments?: Attachment[];
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  current: number;
  target: number;
  category: TaskCategory;
}

export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
  type: 'holiday' | 'important';
}

export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
}

