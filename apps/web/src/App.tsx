import { useState } from 'react'
import { AuthResponse } from '@cbt/shared'
import axios from 'axios'
import { Routes, Route, Link } from 'react-router-dom'

function Home() {
  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold mb-8">Home Page</h1>
      <p className="mb-4">Welcome to the CBT App Stack.</p>
      <Link to="/login" className="text-primary hover:underline">Go to Login</Link>
    </div>
  )
}

function Login() {
  const [auth, setAuth] = useState<AuthResponse | null>(null)

  const handleLogin = async () => {
    try {
      const res = await axios.post<AuthResponse>('http://localhost:3001/login', {
        username: 'admin',
        password: 'admin'
      })
      setAuth(res.data)
    } catch (err) {
      console.error(err)
      alert('Login failed')
    }
  }

  return (
    <div className="flex flex-col items-center">
      <h1 className="text-4xl font-bold mb-8">Login Page</h1>
      {!auth ? (
        <button 
          onClick={handleLogin}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-md hover:opacity-90 transition-opacity"
        >
          Check API Connectivity (Login as Admin)
        </button>
      ) : (
        <div className="text-center">
          <p className="text-xl text-green-600 mb-4">Auth Successful!</p>
          <pre className="bg-muted p-4 rounded-md text-left">
            {JSON.stringify(auth, null, 2)}
          </pre>
        </div>
      )}
      <Link to="/" className="mt-4 text-primary hover:underline">Back to Home</Link>
    </div>
  )
}

function App() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  )
}

export default App
