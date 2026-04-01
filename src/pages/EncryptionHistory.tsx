import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function EncryptionHistory() {
  const items: { id: string; name: string; date: string; algorithm: string }[] = []
  try {
    const raw = localStorage.getItem('crypto-image-history')
    if (raw) {
      const parsed = JSON.parse(raw) as { id: string; name: string; date: string; algorithm: string }[]
      if (Array.isArray(parsed)) items.push(...parsed.slice(-20))
    }
  } catch {
    // ignore
  }

  return (
    <motion.div
      className="max-w-3xl mx-auto px-4 py-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="font-display font-bold text-3xl text-white mb-2">Encryption history</h1>
      <p className="text-slate-400 mb-8">
        Recent encryptions (stored locally). Use Encrypt to add new entries.
      </p>

      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        {items.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <p className="mb-6">No history yet.</p>
            <Link
              to="/encrypt"
              className="inline-block px-6 py-3 rounded-xl bg-primary-500 text-white font-semibold"
            >
              Encrypt your first image
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-white/10">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between px-6 py-4 hover:bg-white/5"
              >
                <span className="text-white font-medium">{item.name}</span>
                <span className="text-slate-500 text-sm">{item.algorithm}</span>
                <span className="text-slate-500 text-sm">{item.date}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.div>
  )
}
