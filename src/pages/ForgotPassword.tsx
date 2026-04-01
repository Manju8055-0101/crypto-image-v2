import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { forgotPasswordRequest } from '../services/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    try {
      setLoading(true)
      const res = await forgotPasswordRequest(email)
      setMessage(res.detail)
      setLoading(false)
    } catch (err) {
      setLoading(false)
      setError(err instanceof Error ? err.message : 'Unable to request reset link')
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
        <h1 className="font-display font-bold text-2xl text-white mb-2">Forgot password</h1>
        <p className="text-slate-400 text-sm mb-8">
          Enter your account email. We will send a password reset link.
        </p>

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
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-success text-center">{message}</p>}
        {error && <p className="mt-4 text-sm text-red-400 text-center">{error}</p>}

        <p className="mt-6 text-center text-slate-400 text-sm">
          Back to{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">
            Login
          </Link>
        </p>
      </div>
    </motion.div>
  )
}

