import { motion } from 'framer-motion'

export default function EvenjoHome() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#05010b] via-[#05010b] to-black text-white">
      <div className="max-w-6xl mx-auto px-4 pt-10 pb-16">
        {/* Top badges */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          {['Prototype', 'Style guide', 'Autolayout', 'Component'].map((label) => (
            <span
              key={label}
              className="px-3 py-1 rounded-full border border-purple-500/40 bg-purple-900/20 text-xs uppercase tracking-wide text-purple-200"
            >
              {label}
            </span>
          ))}
        </div>

        {/* Hero section */}
        <div className="grid gap-10 lg:grid-cols-[1.4fr,1fr] items-center">
          <div>
            <p className="text-sm text-pink-400 font-semibold mb-3 uppercase tracking-[0.2em]">
              Crypto Image
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl leading-tight mb-4">
              <span className="text-slate-100">What&nbsp;</span>
              <span className="text-[#e879f9]">Secret</span>
              <span className="text-slate-100">&nbsp;would you like to hide?</span>
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl mb-8">
              Hide encrypted messages inside images using modern steganography. Share your photos —
              only trusted people can reveal the real story.
            </p>

            {/* Category pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              {['Images', 'Education', 'Quizzes', 'Support'].map((pill) => (
                <button
                  key={pill}
                  type="button"
                  className={`px-4 py-2 rounded-full text-xs font-medium ${
                    pill === 'Images'
                      ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                      : 'bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {pill}
                </button>
              ))}
            </div>

            {/* Search card style CTA */}
            <div className="glass-card rounded-2xl border border-white/15 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1 text-left text-xs sm:text-sm">
                <div>
                  <div className="text-slate-500 mb-1 uppercase tracking-wide">what</div>
                  <div className="text-slate-100 font-medium">Encryption type</div>
                </div>
                <div>
                  <div className="text-slate-500 mb-1 uppercase tracking-wide">where</div>
                  <div className="text-slate-100 font-medium">Image carrier</div>
                </div>
                <div>
                  <div className="text-slate-500 mb-1 uppercase tracking-wide">when</div>
                  <div className="text-slate-100 font-medium">Anytime</div>
                </div>
                <div>
                  <div className="text-slate-500 mb-1 uppercase tracking-wide">security</div>
                  <div className="text-slate-100 font-medium">AES + LSB</div>
                </div>
              </div>
              <button
                type="button"
                className="h-12 w-12 rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-fuchsia-500/40 shrink-0"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M12.9 14.32a8 8 0 111.414-1.414l3.387 3.387a1 1 0 01-1.414 1.414l-3.387-3.387zM14 8a6 6 0 11-12 0 6 6 0 0112 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {/* Footer badges */}
            <div className="mt-6 flex flex-wrap gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Secure by design
              </span>
              <span>Reversible encryption</span>
              <span>Smart keys</span>
            </div>
          </div>

          {/* Right side mock browser preview */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className="relative rounded-3xl overflow-hidden border border-purple-500/20 bg-gradient-to-b from-purple-900/40 via-black to-black shadow-[0_40px_120px_rgba(0,0,0,0.9)]"
          >
            <div className="h-8 bg-black/70 flex items-center justify-between px-4 text-xs text-slate-400">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
                crypto-image.app
              </span>
            </div>
            <div className="p-5 pb-6">
              <div className="h-32 rounded-2xl bg-[radial-gradient(circle_at_top,_#f97316_0,_transparent_45%),radial-gradient(circle_at_bottom,_#a855f7_0,_transparent_55%)] flex items-center justify-center text-center text-sm text-slate-100">
                Encrypted image preview
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-[11px] text-slate-300">
                <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                  <div className="text-slate-400 mb-1">Algorithm</div>
                  <div className="font-semibold text-slate-100">LSB steganography</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                  <div className="text-slate-400 mb-1">Security</div>
                  <div className="font-semibold text-slate-100">AES-256 + key</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                  <div className="text-slate-400 mb-1">Max size</div>
                  <div className="font-semibold text-slate-100">10MB image</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                  <div className="text-slate-400 mb-1">History</div>
                  <div className="font-semibold text-slate-100">Saved to dashboard</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

