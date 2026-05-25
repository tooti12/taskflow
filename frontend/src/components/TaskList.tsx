import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tasksApi } from '../api/tasks'
import type { Task } from '../types/task'

const STATUS_LABELS: Record<Task['status'], string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
}

export function TaskList() {
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['tasks'],
    queryFn: tasksApi.list,
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: Task['status'] }) =>
      tasksApi.updateStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  })

  if (isLoading) return <p>Loading tasks…</p>
  if (isError) return <p style={{ color: 'red' }}>Failed to load tasks.</p>

  const tasks = data?.results ?? []

  return (
    <section>
      <h2>Tasks ({data?.count ?? 0})</h2>
      {tasks.length === 0 && <p>No tasks yet. Add one above.</p>}
      {tasks.map((task) => (
        <div
          key={task.id}
          style={{
            border: '1px solid #ddd',
            borderRadius: 6,
            padding: '0.75rem 1rem',
            marginBottom: '0.5rem',
          }}
        >
          <strong>{task.title}</strong>
          {task.description && (
            <p style={{ margin: '0.25rem 0', color: '#555' }}>{task.description}</p>
          )}
          <select
            value={task.status}
            onChange={(e) =>
              statusMutation.mutate({ id: task.id, status: e.target.value as Task['status'] })
            }
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      ))}
    </section>
  )
}
