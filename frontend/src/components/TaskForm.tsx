import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tasksApi } from '../api/tasks'
import type { Task, PaginatedResponse } from '../types/task'

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export function TaskForm() {
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: tasksApi.create,

    onMutate: async (newTask) => {
      // cancel in-flight refetches so they don't overwrite the optimistic entry
      await queryClient.cancelQueries({ queryKey: ['tasks'] })

      const previous = queryClient.getQueryData<PaginatedResponse<Task>>(['tasks'])

      queryClient.setQueryData<PaginatedResponse<Task>>(['tasks'], (old) => {
        if (!old) return old
        const optimistic: Task = {
          id: Date.now(),           // temporary id replaced on settle
          title: newTask.title,
          description: newTask.description ?? '',
          status: 'todo',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        return { ...old, count: old.count + 1, results: [optimistic, ...old.results] }
      })

      return { previous }
    },

    onError: (_err, _vars, context) => {
      // roll back to the snapshot taken before the optimistic update
      if (context?.previous) {
        queryClient.setQueryData(['tasks'], context.previous)
      }
    },

    onSettled: () => {
      // always sync with the server after success or error
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },

    onSuccess: () => reset(),
  })

  return (
    <form
      onSubmit={handleSubmit((data) => mutation.mutate(data))}
      style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
    >
      <h2>Add Task</h2>

      <div>
        <input
          {...register('title')}
          placeholder="Task title (min. 3 chars)"
          style={{ width: '100%', padding: '0.4rem', boxSizing: 'border-box' }}
        />
        {errors.title && (
          <p style={{ color: 'red', margin: '0.25rem 0 0', fontSize: '0.85rem' }}>
            {errors.title.message}
          </p>
        )}
      </div>

      <textarea
        {...register('description')}
        placeholder="Description (optional)"
        rows={3}
        style={{ width: '100%', padding: '0.4rem', boxSizing: 'border-box' }}
      />

      <button type="submit" disabled={mutation.isPending} style={{ alignSelf: 'flex-start' }}>
        {mutation.isPending ? 'Adding…' : 'Add Task'}
      </button>

      {mutation.isError && (
        <p style={{ color: 'red', fontSize: '0.85rem' }}>Failed to save — please try again.</p>
      )}
    </form>
  )
}
