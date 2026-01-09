// frontend/src/types/task.ts
export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  status_display: string;
  priority: number;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  user: number;
}

export interface TaskCreate {
  title: string;
  description?: string;
  priority?: number;
  due_date?: string | null;
}

export interface TaskUpdate extends Partial<TaskCreate> {
  status?: 'todo' | 'in-progress' | 'done';
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}

export interface AuthResponse {
  refresh: string;
  access: string;
  user: User;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  email: string;
}