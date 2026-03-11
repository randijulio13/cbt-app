import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { AuthResponse } from '@cbt/shared'
import { api } from '../../lib/axios'
import { useAuthStore } from '../../hooks/useAuthStore'
import { Lock, User, Eye, EyeOff, Info, HelpCircle, ArrowRight, ShieldCheck, Headphones } from 'lucide-react'
import { useState } from 'react'

interface LoginForm {
  username: string
  password: string
}

export function Login() {
  const { setSession, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'
  const [showPassword, setShowPassword] = useState(false)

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
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="text-center bg-card p-12 rounded-3xl shadow-2xl border border-border max-w-md w-full">
          <p className="text-2xl font-bold text-green-500 mb-6 flex items-center justify-center gap-2">
            <ShieldCheck className="w-8 h-8" /> Already Authenticated
          </p>
          <Link 
            to="/" 
            className="mt-8 block bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity"
          >
            GO TO DASHBOARD
          </Link>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen flex flex-col md:flex-row bg-background">
      {/* Left Side: Brand Block with Heading */}
      <div className="hidden md:flex md:w-1/2 bg-primary relative overflow-hidden items-center justify-center p-12 text-primary-foreground">
        {/* Abstract Background Decoration */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg className="w-full h-full" height="100" viewBox="0 0 100 100" width="100" xmlns="http://www.w3.org/2000/svg">
            <pattern height="20" id="grid-pattern" patternUnits="userSpaceOnUse" width="20">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5"></path>
            </pattern>
            <rect fill="url(#grid-pattern)" height="100%" width="100%"></rect>
          </svg>
        </div>
        
        <div className="relative z-10 max-w-lg space-y-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="size-12 text-primary-foreground">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M24 4C25.7818 14.2173 33.7827 22.2182 44 24C33.7827 25.7818 25.7818 33.7827 24 44C22.2182 33.7827 14.2173 25.7818 4 24C14.2173 22.2182 22.2182 14.2173 24 4Z" fill="currentColor"></path>
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">CBT Exam Portal</h1>
          </div>
          
          <h2 className="text-5xl font-extrabold leading-tight">Empowering Excellence through Digital Assessment</h2>
          <p className="text-xl text-primary-foreground/80 font-light">A secure, streamlined, and intelligent platform designed for modern academic integrity.</p>
          
          <div className="pt-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-foreground/10 backdrop-blur-md rounded-full border border-primary-foreground/20">
              <Lock className="w-4 h-4" />
              <span className="text-xs font-medium">SSL Encrypted Secure Environment</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full md:w-1/2 flex flex-col">
        {/* Mobile Header */}
        <header className="md:hidden w-full flex items-center justify-between px-6 py-4 bg-card border-b border-primary/10">
          <div className="flex items-center gap-3">
            <div className="size-8 text-primary">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M24 4C25.7818 14.2173 33.7827 22.2182 44 24C33.7827 25.7818 25.7818 33.7827 24 44C22.2182 33.7827 14.2173 25.7818 4 24C14.2173 22.2182 22.2182 14.2173 24 4Z" fill="currentColor"></path>
              </svg>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-primary">CBT Portal</h1>
          </div>
          <button className="text-primary hover:opacity-80">
            <HelpCircle className="w-6 h-6" />
          </button>
        </header>

        {/* Form Content */}
        <div className="flex-1 flex items-center justify-center p-6 md:p-12 lg:p-24 bg-background">
          <div className="w-full max-w-[420px] space-y-8">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-foreground">Student Login</h2>
              <p className="text-muted-foreground text-sm">Please authenticate to begin your examination session.</p>
            </div>

            {/* Notification Banner */}
            <div className="bg-primary/5 border border-primary/10 rounded-lg p-4 flex gap-3">
              <Info className="w-5 h-5 text-primary flex-shrink-0" />
              <p className="text-xs text-muted-foreground leading-normal">
                Ensure you are using a supported browser. Your session will be monitored for integrity purposes.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Username Field */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-foreground">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <input 
                    {...register('username', { required: 'Username is required' })}
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:text-muted-foreground"
                    placeholder="e.g. admin"
                  />
                </div>
                {errors.username && <p className="text-destructive text-xs font-bold">{errors.username.message}</p>}
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-foreground">Password</label>
                  <Link to="#" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <input 
                    type={showPassword ? "text" : "password"}
                    {...register('password', { required: 'Password is required' })}
                    className="w-full pl-10 pr-12 py-3 bg-muted/50 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:text-muted-foreground"
                    placeholder="••••••••"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-destructive text-xs font-bold">{errors.password.message}</p>}
              </div>

              {/* Submit Button */}
              <button 
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-lg shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 group"
              >
                <span>Access Examination Room</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            {/* Support Links */}
            <div className="pt-6 border-t border-border">
              <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                <button className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
                  <Headphones className="w-4 h-4" />
                  Contact IT Support
                </button>
                <button className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  Security FAQ
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="w-full py-6 px-12 flex flex-col md:flex-row justify-between items-center gap-4 text-muted-foreground text-[10px] uppercase tracking-wider">
          <p>© 2024 CBT Unified System</p>
          <div className="flex gap-4">
            <Link to="#" className="hover:text-primary transition-colors">Privacy</Link>
            <Link to="#" className="hover:text-primary transition-colors">Rules</Link>
            <Link to="#" className="hover:text-primary transition-colors">Registrar</Link>
          </div>
        </footer>
      </div>
    </main>
  )
}
