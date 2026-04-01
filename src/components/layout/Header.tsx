import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Logo from '../common/Logo'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/encrypt', label: 'Encrypt' },
  { to: '/decrypt', label: 'Decrypt' },
  { to: '/history', label: 'History' },
  {
    label: 'Learn',
    children: [
      { to: '/learn/history', label: 'History of Encryption' },
      { to: '/learn/types', label: 'Types of Encryption' },
      { to: '/learn/tools', label: 'Similar Tools' },
    ],
  },
  { to: '/quiz', label: 'Quiz' },
  { to: '/qa', label: 'Q&A' },
  { to: '/contact', label: 'Contact' },
]

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [learnOpen, setLearnOpen] = useState(false)
  const [user, setUser] = useState<{ email?: string; name?: string; loggedIn?: boolean } | null>(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    try {
      const raw = localStorage.getItem('crypto-image-user')
      if (!raw) {
        setUser(null)
        return
      }
      const parsed = JSON.parse(raw) as { email?: string; name?: string; loggedIn?: boolean } | null
      setUser(parsed?.loggedIn ? parsed : null)
    } catch {
      setUser(null)
    }
  }, [location.pathname])

  const handleLogout = () => {
    localStorage.removeItem('crypto-image-user')
    localStorage.removeItem('crypto-image-token')
    setUser(null)
    setMobileOpen(false)
    navigate('/login')
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <header className="sticky top-0 z-50 glass-card border-0 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <Logo className="h-9 w-auto" />
            <span className="font-display font-bold text-lg text-white hidden sm:inline">
              Crypto Image
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) =>
              'children' in item ? (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setLearnOpen(true)}
                  onMouseLeave={() => setLearnOpen(false)}
                >
                  <button
                    type="button"
                    className="px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors font-medium"
                  >
                    {item.label}
                  </button>
                  <AnimatePresence>
                    {learnOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute top-full left-0 mt-1 py-2 w-48 rounded-xl glass-card border border-white/10 shadow-xl"
                      >
                        {(item.children ?? []).map((child) => (
                          <Link
                            key={child.to}
                            to={child.to}
                            className={`block px-4 py-2 text-sm transition-colors ${
                              isActive(child.to)
                                ? 'text-primary-400 bg-white/5'
                                : 'text-slate-300 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isActive(item.to)
                      ? 'text-primary-400 bg-white/5'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 text-slate-200"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-500/20 text-primary-300 text-sm font-semibold">
                    {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                  <span className="text-sm max-w-[140px] truncate">{user.name || user.email}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-lg border border-white/20 text-slate-300 hover:bg-white/5 text-sm font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-slate-300 hover:text-white font-medium transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold hover:opacity-90 transition-opacity"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-white/5"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((item) =>
                'children' in item ? (
                  <div key={item.label}>
                    <span className="block px-4 py-2 text-slate-500 text-sm font-medium">{item.label}</span>
                    {(item.children ?? []).map((child) => (
                      <Link
                        key={child.to}
                        to={child.to}
                        onClick={() => setMobileOpen(false)}
                        className={`block px-6 py-2 rounded-lg ${
                          isActive(child.to) ? 'text-primary-400 bg-white/5' : 'text-slate-300'
                        }`}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-4 py-2 rounded-lg ${
                      isActive(item.to) ? 'text-primary-400 bg-white/5' : 'text-slate-300'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              )}
              <div className="pt-4 border-t border-white/10 flex gap-2">
                {user ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 py-2 text-center rounded-lg border border-white/20 text-slate-200"
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex-1 py-2 text-center rounded-lg bg-white/10 border border-white/20 text-slate-200"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 py-2 text-center rounded-lg border border-white/20 text-slate-300"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 py-2 text-center rounded-lg bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold"
                    >
                      Sign up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
