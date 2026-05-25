import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TaskForm } from './components/TaskForm'
import { TaskList } from './components/TaskList'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ maxWidth: 640, margin: '2rem auto', fontFamily: 'sans-serif', padding: '0 1rem' }}>
        <h1>TaskFlow</h1>
        <TaskForm />
        <TaskList />
      </div>
    </QueryClientProvider>
  )
}
