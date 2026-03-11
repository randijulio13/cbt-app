import { Routes, Route } from 'react-router-dom'
import { Home } from './pages/home'
import { Login } from './pages/login'
import { TokenEntry } from './pages/token-entry'
import { ExamOverview } from './pages/exam-overview'
import { ExamInterface } from './pages/exam-interface'
import { AdminDashboard } from './pages/admin/dashboard'
import { EditExam } from './pages/admin/edit-exam'
import { ProtectedRoute } from './components/ProtectedRoute'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 selection:bg-primary selection:text-primary-foreground">
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/exam/join" element={<ProtectedRoute><TokenEntry /></ProtectedRoute>} />
        <Route path="/exam/:examId/overview" element={<ProtectedRoute><ExamOverview /></ProtectedRoute>} />
        <Route path="/exam/:examId" element={<ProtectedRoute><ExamInterface /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/exams/:id" element={<ProtectedRoute><EditExam /></ProtectedRoute>} />
      </Routes>
    </div>
  )
}

export default App

