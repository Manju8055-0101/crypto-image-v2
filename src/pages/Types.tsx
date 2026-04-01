import { motion } from 'framer-motion'

const TYPES = [
  {
    category: 'Symmetric',
    items: [
      { name: 'AES', desc: 'Advanced Encryption Standard; block cipher, 128/192/256-bit keys.' },
      { name: 'DES', desc: 'Legacy 56-bit; replaced by AES.' },
      { name: 'ChaCha20', desc: 'Stream cipher; fast on devices without AES-NI.' },
    ],
  },
  {
    category: 'Asymmetric',
    items: [
      { name: 'RSA', desc: 'Public-key encryption and signatures; key exchange.' },
      { name: 'ECC', desc: 'Elliptic curves; smaller keys for same security as RSA.' },
      { name: 'Diffie-Hellman', desc: 'Key exchange over insecure channels.' },
    ],
  },
  {
    category: 'Hashing',
    items: [
      { name: 'SHA-256', desc: 'Widely used; 256-bit output.' },
      { name: 'Bcrypt', desc: 'Password hashing; slow by design.' },
      { name: 'MD5', desc: 'Deprecated; do not use for security.' },
    ],
  },
  {
    category: 'Steganography',
    items: [
      { name: 'LSB', desc: 'Least Significant Bit; hide data in image pixels.' },
      { name: 'PVD', desc: 'Pixel Value Differencing; uses edge regions.' },
      { name: 'DWT', desc: 'Discrete Wavelet Transform; more robust to compression.' },
    ],
  },
]

export default function Types() {
  return (
    <motion.div
      className="max-w-4xl mx-auto px-4 py-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="font-display font-bold text-3xl text-white mb-2">Types of encryption</h1>
      <p className="text-slate-400 mb-12">
        Symmetric, asymmetric, hashing, and steganography.
      </p>

      <div className="grid gap-8">
        {TYPES.map((group, gi) => (
          <motion.div
            key={group.category}
            className="glass-card rounded-2xl p-6 border border-white/10"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: gi * 0.08 }}
          >
            <h2 className="font-display font-semibold text-xl text-white mb-4">{group.category}</h2>
            <ul className="space-y-4">
              {group.items.map((item) => (
                <li key={item.name}>
                  <span className="font-medium text-primary-300">{item.name}</span>
                  <span className="text-slate-400 text-sm ml-2">— {item.desc}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
