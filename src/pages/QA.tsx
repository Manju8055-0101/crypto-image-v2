import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const FAQ = [
  {
    q: 'How do I encrypt a message into an image?',
    a: 'Go to Encrypt, upload an image (PNG works best), type your message, optionally set a password, and click Encrypt. Download the resulting image.',
  },
  {
    q: 'How do I decrypt an image?',
    a: 'Go to Decrypt, upload the image that contains the hidden message, enter the same password if you used one, and click Decrypt. The message will appear below.',
  },
  {
    q: 'Is my message secure?',
    a: 'Messages are hidden using LSB steganography. If you set a password, the payload is XORed with a key derived from it. For high security, use strong passwords and avoid sharing the image in public.',
  },
  {
    q: 'What image formats are supported?',
    a: 'Upload supports PNG, JPG, BMP, and WebP. For best results with LSB, use PNG or BMP because they are lossless. JPEG compression can corrupt hidden data.',
  },
  {
    q: 'Why does decryption fail?',
    a: 'Common causes: wrong password, image was re-saved with lossy compression, or the image does not contain a message created by this app.',
  },
]

export default function QA() {
  const [open, setOpen] = useState<number | null>(0)
  const [search, setSearch] = useState('')

  const filtered = search.trim()
    ? FAQ.filter((item) => item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase()))
    : FAQ

  return (
    <motion.div
      className="max-w-3xl mx-auto px-4 py-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="font-display font-bold text-3xl text-white mb-2">Q&A</h1>
      <p className="text-slate-400 mb-8">
        Frequently asked questions and answers.
      </p>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search questions..."
        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 mb-8"
      />

      <div className="space-y-2">
        {filtered.map((item, i) => {
          const idx = FAQ.indexOf(item)
          const isOpen = open === idx
          return (
            <motion.div
              key={item.q}
              className="glass-card rounded-xl border border-white/10 overflow-hidden"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : idx)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4"
              >
                <span className="font-medium text-white">{item.q}</span>
                <span className="text-slate-400 shrink-0">{isOpen ? '−' : '+'}</span>
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-5 pb-4 text-slate-400 text-sm"
                  >
                    {item.a}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <p className="text-slate-500 text-center py-8">No questions match your search.</p>
      )}
    </motion.div>
  )
}
