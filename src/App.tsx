import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { AuthForm } from '@/components/AuthForm'
import KanbanBoardDemo from '@/components/kanban-board-with-auth'
import './App.css'

function AppContent() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <AuthForm />
  }

  return <KanbanBoardDemo />
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
