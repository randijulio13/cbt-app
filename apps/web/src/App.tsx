import { Routes, Route } from 'react-router-dom'
import { Home } from './pages/home'
import { Login } from './pages/login'
import { TokenEntry } from './pages/token-entry'
import { ExamOverview } from './pages/exam-overview'
import { ExamInterface } from './pages/exam-interface'
import { History } from './pages/history'
import { HistoryDetail } from './pages/history/detail'
import { AdminDashboard } from './pages/admin/dashboard'
import { EditExam } from './pages/admin/edit-exam'
import { ProtectedRoute } from './components/ProtectedRoute'
import { GlobalAntiCheat } from './components/GlobalAntiCheat'
import { SessionGuard } from './components/SessionGuard'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <GlobalAntiCheat />
      <SessionGuard />
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/exam/join" element={<ProtectedRoute><TokenEntry /></ProtectedRoute>} />
        <Route path="/exam/:examId/overview" element={<ProtectedRoute><ExamOverview /></ProtectedRoute>} />
        <Route path="/exam/:examId" element={<ProtectedRoute><ExamInterface /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
        <Route path="/history/:sessionId" element={<ProtectedRoute><HistoryDetail /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/exams/:id" element={<ProtectedRoute><EditExam /></ProtectedRoute>} />
      </Routes>
    </div>
  )
}

export default App

