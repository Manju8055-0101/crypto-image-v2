import { motion } from 'framer-motion'

const TOOLS = [
  { name: 'Steghide', desc: 'Open-source steganography for images and audio.', link: 'https://steghide.sourceforge.io/', category: 'Image' },
  { name: 'OpenStego', desc: 'Image steganography with watermarking.', link: 'https://www.openstego.com/', category: 'Image' },
  { name: 'GPG', desc: 'GNU Privacy Guard; file and email encryption.', link: 'https://gnupg.org/', category: 'File' },
  { name: 'VeraCrypt', desc: 'Disk encryption; creates encrypted volumes.', link: 'https://www.veracrypt.fr/', category: 'File' },
  { name: 'Signal', desc: 'End-to-end encrypted messaging.', link: 'https://signal.org/', category: 'Messaging' },
]

export default function Tools() {
  return (
    <motion.div
      className="max-w-4xl mx-auto px-4 py-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="font-display font-bold text-3xl text-white mb-2">Similar tools</h1>
      <p className="text-slate-400 mb-12">
        Other encryption and steganography tools you might like.
      </p>

      <div className="grid gap-4">
        {TOOLS.map((tool, i) => (
          <motion.a
            key={tool.name}
            href={tool.link}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card rounded-xl p-5 border border-white/10 flex items-center justify-between gap-4 hover:border-primary-500/30 transition-colors card-interactive"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div>
              <span className="text-xs text-slate-500">{tool.category}</span>
              <h3 className="font-semibold text-white">{tool.name}</h3>
              <p className="text-slate-400 text-sm mt-0.5">{tool.desc}</p>
            </div>
            <span className="text-primary-400 text-sm shrink-0">Visit →</span>
          </motion.a>
        ))}
      </div>
    </motion.div>
  )
}
