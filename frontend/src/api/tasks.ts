import axios from 'axios'
import type { Task, TaskStatus, PaginatedResponse, CreateTaskPayload } from '../types/task'

const api = axios.create({ baseURL: '/api' })

export const tasksApi = {
  list: (): Promise<PaginatedResponse<Task>> =>
    api.get<PaginatedResponse<Task>>('/tasks/').then((r) => r.data),

  create: (payload: CreateTaskPayload): Promise<Task> =>
    api.post<Task>('/tasks/', payload).then((r) => r.data),

  updateStatus: (id: number, status: TaskStatus): Promise<Task> =>
    api.patch<Task>(`/tasks/${id}/`, { status }).then((r) => r.data),

  remove: (id: number): Promise<void> =>
    api.delete(`/tasks/${id}/`).then(() => undefined),
}
