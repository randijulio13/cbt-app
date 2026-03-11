import { Link } from 'react-router-dom'
import { useAuthStore } from '../../hooks/useAuthStore'

export function Home() {
  const { user, logout, isAuthenticated } = useAuthStore()

  return (
    <div className="text-center bg-card p-12 rounded-3xl shadow-2xl border border-border max-w-2xl w-full">
      <h1 className="text-5xl font-black mb-6 bg-gradient-to-br from-primary to-primary/40 bg-clip-text text-transparent">
        CBT Portal
      </h1>
      
      {isAuthenticated && user ? (
        <div className="mb-10">
          <p className="text-xl text-muted-foreground mb-2">
            Welcome back, <span className="text-foreground font-bold">{user.username}</span>!
          </p>
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase">
            {user.role}
          </span>
        </div>
      ) : (
        <p className="text-xl text-muted-foreground mb-10 max-w-md mx-auto">
          Welcome to the premium Computer Based Testing platform.
        </p>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {user?.role === 'admin' && (
          <Link 
            to="/admin" 
            className="bg-primary text-primary-foreground px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-primary/40 hover:scale-105 transition-all text-center"
          >
            Admin Dashboard
          </Link>
        )}
        <Link 
          to="/exam/join" 
          className="bg-accent text-accent-foreground px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-accent/40 hover:scale-105 transition-all text-center"
        >
          Join Exam
        </Link>
        
        {isAuthenticated ? (
          <button 
            onClick={logout}
            className="md:col-span-2 border-2 border-destructive text-destructive hover:bg-destructive hover:text-white px-8 py-3 rounded-2xl font-bold transition-all text-center mt-4"
          >
            Logout session
          </button>
        ) : (
          <Link 
            to="/login" 
            className="md:col-span-2 bg-primary text-primary-foreground px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-primary/40 hover:scale-105 transition-all text-center"
          >
            Go to Login
          </Link>
        )}
      </div>
    </div>
  )
}
