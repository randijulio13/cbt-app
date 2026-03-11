import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { AuthResponse } from '@cbt/shared'
import { api } from '../../lib/axios'
import { useAuthStore } from '../../hooks/useAuthStore'

interface LoginForm {
  username: string
  password: string
}

export function Login() {
  const { setSession, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>()

  const onSubmit = async (data: LoginForm) => {
    try {
      const res = await api.post<AuthResponse>('/login', data)
      setSession(res.data.token, res.data.user)
      navigate(from, { replace: true })
    } catch (err) {
      console.error(err)
      alert('Login failed. Make sure the API is running and user exists.')
    }
  }

  // If already authenticated, redirect away
  if (isAuthenticated) {
    return (
      <div className="text-center bg-card p-12 rounded-3xl shadow-2xl border border-border">
        <p className="text-2xl font-bold text-green-500 mb-6 flex items-center justify-center gap-2">
          <span className="text-3xl">✅</span> Already Authenticated
        </p>
        <Link 
          to="/" 
          className="mt-8 block bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity"
        >
          GO TO DASHBOARD
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center bg-card p-12 rounded-3xl shadow-2xl border border-border w-full max-w-md">
      <h1 className="text-4xl font-black mb-8">System Login</h1>
      
      <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
        <div>
          <label className="block text-sm font-bold mb-2 uppercase tracking-tight text-muted-foreground">Username</label>
          <input 
            {...register('username', { required: 'Username is required' })}
            className="w-full bg-muted p-4 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none"
            placeholder="admin"
          />
          {errors.username && <p className="text-destructive text-xs mt-1 font-bold">{errors.username.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold mb-2 uppercase tracking-tight text-muted-foreground">Password</label>
          <input 
            type="password"
            {...register('password', { required: 'Password is required' })}
            className="w-full bg-muted p-4 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none"
            placeholder="••••••••"
          />
          {errors.password && <p className="text-destructive text-xs mt-1 font-bold">{errors.password.message}</p>}
        </div>

        <button 
          type="submit"
          className="w-full bg-primary text-primary-foreground px-10 py-4 rounded-2xl font-bold shadow-xl hover:shadow-primary/40 hover:scale-105 active:scale-95 transition-all mt-6"
        >
          Login
        </button>
      </form>

      <Link to="/" className="mt-8 text-primary hover:underline font-semibold">← Back to Dashboard</Link>
    </div>
  )
}
