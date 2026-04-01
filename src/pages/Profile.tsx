import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

type User = { email?: string; name?: string; loggedIn?: boolean } | null

export default function Profile() {
  const [user, setUser] = useState<User>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('crypto-image-user')
      const u = raw ? (JSON.parse(raw) as User) : null
      setUser(u?.loggedIn ? u : null)
    } catch {
      setUser(null)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('crypto-image-user')
    localStorage.removeItem('crypto-image-token')
    setUser(null)
    window.location.href = '/'
  }

  if (user === null) {
    return (
      <motion.div
        className="max-w-md mx-auto px-4 py-16 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="glass-card rounded-2xl p-8">
          <p className="text-slate-400 mb-6">You are not logged in.</p>
          <Link
            to="/login"
            className="inline-block px-6 py-3 rounded-xl bg-primary-500 text-white font-semibold"
          >
            Log in
          </Link>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      className="max-w-2xl mx-auto px-4 py-16"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-primary-600/30 to-accent-600/30" />
        <div className="px-8 pb-8 -mt-12 relative">
          <div className="w-24 h-24 rounded-2xl glass-card border-2 border-white/20 flex items-center justify-center text-3xl font-bold text-primary-400 bg-slate-900/80">
            {(user.name || user.email || 'U').charAt(0).toUpperCase()}
          </div>
          <h1 className="font-display font-bold text-2xl text-white mt-4">
            {user.name || 'User'}
          </h1>
          <p className="text-slate-400">{user.email}</p>

          <div className="mt-8 space-y-4">
            <div>
              <label className="block text-sm text-slate-500 mb-1">Display name</label>
              <p className="text-white">{user.name || '—'}</p>
            </div>
            <div>
              <label className="block text-sm text-slate-500 mb-1">Email</label>
              <p className="text-white">{user.email || '—'}</p>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <Link
              to="/encrypt"
              className="px-6 py-3 rounded-xl bg-primary-500/20 border border-primary-500/40 text-primary-300 hover:bg-primary-500/30"
            >
              Encrypt
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-6 py-3 rounded-xl border border-white/20 text-slate-400 hover:bg-white/5"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
