import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { fetchMe, loginRequest } from '../services/api'
import { syncUnsyncedHistory, trackHistoryEvent } from '../services/historyStorage'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
   const [loading, setLoading] = useState(false)
   const [error, setError] = useState<string | null>(null)
   const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      setLoading(true)
      const tokenRes = await loginRequest(email, password)
      const token = tokenRes.access_token
      localStorage.setItem('crypto-image-token', token)
      if (remember) {
        localStorage.setItem('crypto-image-remember', email)
      } else {
        localStorage.removeItem('crypto-image-remember')
      }
      const me = await fetchMe(token)
      localStorage.setItem(
        'crypto-image-user',
        JSON.stringify({
          id: me.id,
          email: me.email,
          name: me.full_name,
          loggedIn: true,
        }),
      )
      await trackHistoryEvent({
        type: 'auth.login',
        status: 'success',
        metadata: { email: me.email },
      })
      await syncUnsyncedHistory()
      setLoading(false)
      navigate('/')
    } catch (err) {
      await trackHistoryEvent({
        type: 'auth.login',
        status: 'error',
        metadata: { email, message: err instanceof Error ? err.message : 'Login failed' },
      })
      setLoading(false)
      setError(err instanceof Error ? err.message : 'Login failed')
    }
  }

  return (
    <motion.div
      className="max-w-md mx-auto px-4 py-16"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="glass-card rounded-2xl p-8 border border-white/10">
        <h1 className="font-display font-bold text-2xl text-white mb-2">Welcome back</h1>
        <p className="text-slate-400 text-sm mb-8">Sign in to your Crypto Image account.</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-white/20 bg-white/5 text-primary-500 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-400">Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-sm text-primary-400 hover:text-primary-300">
              Forgot password?
            </Link>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {error && (
          <p className="mt-4 text-sm text-red-400 text-center">
            {error}
          </p>
        )}

        <p className="mt-6 text-center text-slate-400 text-sm">
          Don't have an account?{' '}
          <Link to="/signup" className="text-primary-400 hover:text-primary-300 font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </motion.div>
  )
}
