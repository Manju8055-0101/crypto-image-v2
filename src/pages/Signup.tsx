import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { signupRequest } from '../services/api'
import { trackHistoryEvent } from '../services/historyStorage'

const STEPS = ['Account', 'Profile', 'Confirm']

export default function Signup() {
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const canNext = () => {
    if (step === 0) return email && password.length >= 8
    if (step === 1) return name.trim().length >= 2
    return agree
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1)
      return
    }
    try {
      setLoading(true)
      await signupRequest({ email, password, full_name: name })
      await trackHistoryEvent({
        type: 'auth.signup',
        status: 'success',
        metadata: { email, full_name: name },
      })
      setLoading(false)
      // After creating account, send user to login page
      navigate('/login')
    } catch (err) {
      await trackHistoryEvent({
        type: 'auth.signup',
        status: 'error',
        metadata: { email, message: err instanceof Error ? err.message : 'Signup failed' },
      })
      setLoading(false)
      setError(err instanceof Error ? err.message : 'Signup failed')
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
        <div className="flex gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`flex-1 h-1 rounded-full ${
                i <= step ? 'bg-primary-500' : 'bg-white/10'
              }`}
            />
          ))}
        </div>
        <h1 className="font-display font-bold text-2xl text-white mb-2">
          Create account
        </h1>
        <p className="text-slate-400 text-sm mb-8">Step {step + 1}: {STEPS[step]}</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 0 && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Password (min 8 characters)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Strength: {password.length < 4 ? 'Weak' : password.length < 8 ? 'Medium' : 'Strong'}
                </p>
              </div>
            </>
          )}
          {step === 1 && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Display name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                placeholder="Your name"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          )}
          {step === 2 && (
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-1 rounded border-white/20 bg-white/5 text-primary-500 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-400">
                I agree to the Terms of Service and Privacy Policy.
              </span>
            </label>
          )}

          <div className="flex gap-3 pt-4">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-6 py-3 rounded-xl border border-white/20 text-slate-300 hover:bg-white/5"
              >
                Back
              </button>
            )}
            <button
              type="submit"
              disabled={!canNext() || loading}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? 'Creating...'
                : step < STEPS.length - 1
                  ? 'Continue'
                  : 'Create account'}
            </button>
          </div>
        </form>

        {error && (
          <p className="mt-4 text-sm text-red-400 text-center">
            {error}
          </p>
        )}

        <p className="mt-6 text-center text-slate-400 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">
            Log in
          </Link>
        </p>
      </div>
    </motion.div>
  )
}
