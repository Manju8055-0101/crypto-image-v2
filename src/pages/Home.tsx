import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'

/* ─── Particle Canvas Hook ─── */
function useParticleCanvas(canvasRef: React.RefObject<HTMLCanvasElement>) {
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    let W = 0,
      H = 0,
      raf: number

    type Particle = { x: number; y: number; vx: number; vy: number; r: number; c: number[] }
    let pts: Particle[] = []

    const resize = () => {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
      pts = []
      const n = Math.min(Math.floor((W * H) / 7500), 120)
      for (let i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: Math.random() * 1.4 + 0.4,
          c: Math.random() > 0.5 ? [0, 229, 255] : [168, 85, 247],
        })
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      for (const p of pts) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = W
        if (p.x > W) p.x = 0
        if (p.y < 0) p.y = H
        if (p.y > H) p.y = 0

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.c.join(',')},0.75)`
        ctx.fill()

        for (const q of pts) {
          const dx = p.x - q.x,
            dy = p.y - q.y,
            d = Math.sqrt(dx * dx + dy * dy)
          if (d < 140 && d > 0) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.strokeStyle = `rgba(${p.c.join(',')},${(1 - d / 140) * 0.28})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }

    window.addEventListener('resize', resize)
    resize()
    draw()
    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf)
    }
  }, [canvasRef])
}

/* ─── Typing Effect ─── */
function useTyping(messages: string[], speed = 80, deleteSpeed = 40) {
  const [text, setText] = useState('')
  useEffect(() => {
    let mi = 0,
      ci = 0,
      dir = 1,
      timer: ReturnType<typeof setTimeout>
    const go = () => {
      const m = messages[mi]
      setText(m.slice(0, ci))
      if (dir === 1) {
        ci++
        if (ci > m.length) {
          dir = -1
          timer = setTimeout(go, 900)
          return
        }
      } else {
        ci--
        if (ci < 0) {
          ci = 0
          mi = (mi + 1) % messages.length
          dir = 1
          timer = setTimeout(go, 300)
          return
        }
      }
      timer = setTimeout(go, dir === 1 ? speed : deleteSpeed)
    }
    go()
    return () => clearTimeout(timer)
  }, [messages, speed, deleteSpeed])
  return text
}

/* ─── Scroll Reveal ─── */
function ScrollReveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}: {
  children: React.ReactNode
  delay?: number
  direction?: 'up' | 'left' | 'right'
  className?: string
}) {
  const variants = {
    hidden: {
      opacity: 0,
      y: direction === 'up' ? 32 : 0,
      x: direction === 'left' ? -32 : direction === 'right' ? 32 : 0,
    },
    visible: { opacity: 1, y: 0, x: 0 },
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      variants={variants}
    >
      {children}
    </motion.div>
  )
}

/* ─── Section Eyebrow ─── */
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-8 h-px bg-cyan-400" />
      <span className="font-mono text-[.72rem] text-cyan-400 tracking-[.2em] uppercase">{children}</span>
    </div>
  )
}

/* ─── Feature Card ─── */
function FeatCard({
  icon,
  title,
  desc,
  tag,
  tagColor,
  delay,
}: {
  icon: string
  title: string
  desc: string
  tag: string
  tagColor: string
  delay: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current!.getBoundingClientRect()
    ref.current!.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%')
    ref.current!.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%')
  }

  return (
    <ScrollReveal delay={delay}>
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        whileHover={{ y: -6 }}
        className="glass card-interactive relative rounded-2xl p-7 overflow-hidden h-full"
        style={{ borderRadius: 16 }}
      >
        {/* glow on hover */}
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background:
              'radial-gradient(400px circle at var(--mx,50%) var(--my,50%), rgba(0,229,255,.08) 0%, transparent 60%)',
          }}
        />
        <div className="relative z-10">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-5 ${
              tagColor === 'cyan'
                ? 'bg-cyan-400/10 border border-cyan-400/20'
                : tagColor === 'violet'
                  ? 'bg-violet-500/10 border border-violet-500/20'
                  : 'bg-blue-500/10 border border-blue-500/20'
            }`}
          >
            {icon}
          </div>
          <h3 className="font-display font-bold text-white text-[1.1rem] mb-2">{title}</h3>
          <p className="text-slate-400 text-sm leading-relaxed font-light">{desc}</p>
          <span
            className={`inline-block mt-4 px-3 py-1 rounded-md text-[.7rem] font-mono tracking-wider ${
              tagColor === 'cyan'
                ? 'bg-cyan-400/10 text-cyan-400'
                : tagColor === 'violet'
                  ? 'bg-violet-400/10 text-violet-400'
                  : 'bg-blue-400/10 text-blue-400'
            }`}
          >
            {tag}
          </span>
        </div>
      </motion.div>
    </ScrollReveal>
  )
}

/* ─── Step Item ─── */
function Step({
  n,
  title,
  desc,
  delay,
}: {
  n: string
  title: string
  desc: string
  delay: number
}) {
  return (
    <motion.div
      className="flex gap-4 py-5 border-b border-white/[.07] last:border-none group cursor-default"
      initial={{ opacity: 0, x: -24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="w-9 h-9 rounded-[10px] flex-shrink-0 flex items-center justify-center font-mono text-[.78rem] font-medium border border-white/[.09] text-slate-500 transition-all group-hover:bg-cyan-400/15 group-hover:text-cyan-400 group-hover:border-cyan-400/40">
        {n}
      </div>
      <div>
        <div className="font-display font-bold text-white text-[.95rem] mb-1">{title}</div>
        <div className="text-slate-400 text-sm leading-relaxed font-light">{desc}</div>
      </div>
    </motion.div>
  )
}

/* ─── Algo Bar ─── */
function AlgoCard({
  name,
  desc,
  pct,
  color,
  delay,
}: {
  name: string
  desc: string
  pct: number
  color: string
  delay: number
}) {
  return (
    <ScrollReveal delay={delay}>
      <motion.div
        whileHover={{ borderColor: 'rgba(168,85,247,.35)', boxShadow: '0 0 30px rgba(168,85,247,.1)' }}
        className="glass rounded-xl p-5 mb-3 cursor-default"
      >
        <div className="font-display font-bold text-white text-[.95rem] mb-1">{name}</div>
        <div className="text-slate-400 text-sm leading-relaxed font-light">{desc}</div>
        <div className="h-[3px] rounded-full overflow-hidden bg-white/[.08] mt-4">
          <motion.div
            className="h-full rounded-full"
            style={{ background: color }}
            initial={{ width: 0 }}
            whileInView={{ width: `${pct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: delay + 0.1 }}
          />
        </div>
      </motion.div>
    </ScrollReveal>
  )
}

/* ─── MAIN COMPONENT ─── */
export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  useParticleCanvas(canvasRef as React.RefObject<HTMLCanvasElement>)

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const typedText = useTyping(['Meet at midnight', 'The key is 7alpha', 'Invoice attached', 'Do not forward this'])

  const [capPct, setCapPct] = useState(12)
  useEffect(() => {
    let v = 12,
      d = 1
    const t = window.setInterval(() => {
      v += d * (Math.random() * 2)
      if (v > 45) d = -1
      if (v < 5) d = 1
      setCapPct(Math.round(v))
    }, 250)
    return () => window.clearInterval(t)
  }, [])

  const features = [
    {
      icon: '🔐',
      title: 'AES-256 Encryption',
      desc: "Your message is encrypted before it's hidden. Even if data is extracted, it remains unreadable without the key.",
      tag: 'MILITARY-GRADE',
      tagColor: 'cyan',
    },
    {
      icon: '👁',
      title: 'Invisible by Design',
      desc: 'Steganography modifies the least significant bits — changes imperceptible to the human eye.',
      tag: 'LSB STEGANOGRAPHY',
      tagColor: 'violet',
    },
    {
      icon: '📊',
      title: 'Encrypted History',
      desc: 'Full audit trail of every operation. Track encryptions, timestamps, and key holders — stored securely.',
      tag: 'DASHBOARD',
      tagColor: 'blue',
    },
    {
      icon: '🧠',
      title: 'Learn Cryptography',
      desc: 'Interactive lessons on steganography history, cipher types, and modern encryption with quizzes.',
      tag: 'EDUCATIONAL',
      tagColor: 'cyan',
    },
    {
      icon: '⚡',
      title: 'Multi-Algorithm',
      desc: 'Choose between LSB for speed, PVD for capacity, or DWT for robustness. Each has distinct tradeoffs.',
      tag: '3 ALGORITHMS',
      tagColor: 'violet',
    },
    {
      icon: '🤖',
      title: 'AI Assistant',
      desc: 'The built-in AI explains concepts and helps you choose the right steganography approach for your needs.',
      tag: 'AI-POWERED',
      tagColor: 'blue',
    },
  ]

  return (
    <div className="relative bg-[#02060f] text-[#f0f4ff]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* ──────────────── HERO ──────────────── */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Particle canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ opacity: 0.6, zIndex: 0 }}
        />

        {/* Orbs */}
        <motion.div
          className="absolute w-[520px] h-[520px] -top-40 -right-28 rounded-full bg-violet-700/30 blur-[100px]"
          animate={{ y: [0, -30, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute w-[400px] h-[400px] -bottom-20 -left-20 rounded-full bg-cyan-500/20 blur-[100px]"
          animate={{ y: [0, -25, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 8, delay: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute w-64 h-64 top-[38%] left-[30%] rounded-full bg-violet-500/12 blur-[80px]"
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 8, delay: 6, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Content */}
        <motion.div
          className="relative z-10 text-center max-w-3xl px-6"
          style={{ y: heroY, opacity: heroOpacity }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/[.06] font-mono text-[.72rem] text-cyan-400 tracking-[.12em] uppercase mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            LSB · PVD · DWT algorithms
          </motion.div>

          <motion.h1
            className="font-display font-extrabold leading-[1.04] tracking-[-0.04em] mb-6"
            style={{ fontSize: 'clamp(2.8rem, 7vw, 5.8rem)' }}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            Hide secrets{' '}
            <span className="relative inline-block">
              <em className="not-italic">inside</em>
              <span className="absolute bottom-1 left-0 w-full h-[2.5px] rounded-full bg-gradient-to-r from-cyan-400 to-violet-500" />
            </span>{' '}
            <span
              style={{
                background: 'linear-gradient(135deg,#00e5ff,#a855f7)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              images
            </span>
          </motion.h1>

          <motion.p
            className="text-slate-400 text-lg max-w-xl mx-auto leading-[1.72] font-light mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5 }}
          >
            Military-grade steganography meets effortless UX. Encrypt your messages into ordinary images — invisible to the eye, unbreakable by design.
          </motion.p>

          <motion.div
            className="flex gap-4 justify-center flex-wrap"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.65 }}
          >
            <Link
              to="/encrypt"
              className="inline-flex items-center gap-2 px-9 py-4 rounded-[10px] font-semibold text-white text-sm"
              style={{
                background: 'linear-gradient(135deg,#00e5ff,#a855f7)',
                boxShadow: '0 0 40px rgba(0,229,255,.28), 0 4px 24px rgba(0,0,0,.5)',
              }}
            >
              Start Encrypting
            </Link>
            <Link
              to="/learn/types"
              className="inline-flex items-center gap-2 px-9 py-4 rounded-[10px] font-medium text-white text-sm border border-white/[.09] backdrop-blur-md hover:bg-white/[.07] transition-colors"
            >
              Explore Algorithms →
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <span className="font-mono text-[.68rem] text-slate-600 tracking-[.16em]">scroll</span>
          <div className="w-px h-14 relative overflow-hidden bg-white/10">
            <motion.div
              className="absolute top-0 w-full h-3/5 rounded-full"
              style={{ background: 'linear-gradient(to bottom, transparent, #00e5ff)' }}
              animate={{ y: ['-100%', '300%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      </section>

      {/* ──────────────── FEATURES ──────────────── */}
      <section
        className="relative min-h-screen flex items-center justify-center py-24"
        style={{ background: '#060d1e' }}
      >
        {/* Grid bg */}
        <div
          className="absolute inset-0 opacity-100"
          style={{
            backgroundImage:
              'linear-gradient(rgba(0,229,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,229,255,.04) 1px,transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage: 'radial-gradient(ellipse 80% 60% at 50% 50%,black,transparent)',
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 w-full">
          <ScrollReveal>
            <Eyebrow>Core capabilities</Eyebrow>
            <h2 className="font-display font-extrabold text-[clamp(2rem,5vw,3.5rem)] leading-[1.1] tracking-[-0.03em] mb-4">
              Built for the{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg,#00e5ff,#a855f7)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                paranoid
              </span>{' '}
              &amp; the curious
            </h2>
            <p className="text-slate-400 max-w-xl leading-[1.7] mb-14 font-light">
              From casual sharing to zero-knowledge communication — every feature designed with privacy at its core.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <FeatCard key={f.title} {...f} delay={i * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* ──────────────── HOW IT WORKS ──────────────── */}
      <section
        className="relative min-h-screen flex items-center justify-center py-24"
        style={{ background: '#02060f' }}
      >
        <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Steps */}
          <div>
            <ScrollReveal>
              <Eyebrow>Process</Eyebrow>
              <h2 className="font-display font-extrabold text-[clamp(2rem,5vw,3.2rem)] leading-[1.1] tracking-[-0.03em] mb-4">
                Four steps to{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg,#00e5ff,#a855f7)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  invisibility
                </span>
              </h2>
              <p className="text-slate-400 leading-[1.7] mb-8 font-light">
                A seamless pipeline from plaintext to hidden ciphertext, embedded inside any image you choose.
              </p>
            </ScrollReveal>

            <div>
              {[
                {
                  n: '01',
                  title: 'Upload your image',
                  desc: 'Any PNG, JPG, or WebP file works as a carrier. Larger images can hold more data with less distortion.',
                  delay: 0,
                },
                {
                  n: '02',
                  title: 'Write your message',
                  desc: 'Type any text — up to thousands of characters depending on image size and chosen algorithm.',
                  delay: 0.12,
                },
                {
                  n: '03',
                  title: 'Set your secret key',
                  desc: 'Your key enables AES-256 encryption before hiding. Without it, extraction is computationally impossible.',
                  delay: 0.24,
                },
                {
                  n: '04',
                  title: 'Download & share',
                  desc: 'Get your stego-image — visually identical to the original. Share it anywhere. Only the keyholder can decode it.',
                  delay: 0.36,
                },
              ].map((s) => (
                <Step key={s.n} {...s} />
              ))}
            </div>
          </div>

          {/* Demo panel */}
          <ScrollReveal direction="right">
            <motion.div
              className="rounded-2xl overflow-hidden"
              style={{
                background: '#060d1e',
                border: '1px solid rgba(255,255,255,.09)',
                boxShadow: '0 40px 100px rgba(0,0,0,.6)',
              }}
            >
              {/* Top bar */}
              <div
                className="flex items-center gap-2 px-4 py-3"
                style={{
                  background: 'rgba(255,255,255,.03)',
                  borderBottom: '1px solid rgba(255,255,255,.07)',
                }}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#28c941]" />
                <div
                  className="ml-2 flex-1 rounded-md px-2 py-1 text-slate-500 text-[.68rem] font-mono"
                  style={{ background: 'rgba(255,255,255,.05)' }}
                >
                  crypto-image.app/encrypt
                </div>
              </div>
              {/* Body */}
              <div className="p-5">
                <div
                  className="aspect-video rounded-xl mb-4 flex items-center justify-center relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg,rgba(0,229,255,.1),rgba(168,85,247,.15))',
                    border: '1px solid rgba(255,255,255,.09)',
                  }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'repeating-linear-gradient(45deg,transparent,transparent 10px,rgba(255,255,255,.018) 10px,rgba(255,255,255,.018) 11px)',
                    }}
                  />
                  <span className="font-mono text-[.72rem] text-slate-500 relative z-10">
                    🖼 carrier_image.png · 4.2MB
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      label: 'Secret message',
                      val: (
                        <>
                          <span className="border-r-2 border-cyan-400" style={{ animation: 'blk 1s infinite' }}>
                            {typedText}
                          </span>
                        </>
                      ),
                    },
                    { label: 'Algorithm', val: 'LSB Steganography' },
                    { label: 'Encryption', val: 'AES-256 · CBC' },
                    { label: 'Capacity used', val: `${capPct}%` },
                  ].map((f) => (
                    <div
                      key={f.label}
                      className="rounded-lg p-3"
                      style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.07)' }}
                    >
                      <div className="font-mono text-[.62rem] text-slate-500 tracking-widest uppercase mb-1">
                        {f.label}
                      </div>
                      <div className="text-white font-medium text-[.8rem]">{f.val}</div>
                    </div>
                  ))}
                </div>
                <Link
                  to="/encrypt"
                  className="block mt-4 w-full py-3 rounded-lg text-center text-white text-sm font-semibold"
                  style={{
                    background: 'linear-gradient(135deg,#00e5ff,#a855f7)',
                    boxShadow: '0 0 30px rgba(0,229,255,.2)',
                  }}
                >
                  ⬡ Encrypt &amp; Download
                </Link>
              </div>
            </motion.div>
          </ScrollReveal>
        </div>
      </section>

      {/* ──────────────── STATS STRIP ──────────────── */}
      <div
        className="py-16 border-y"
        style={{
          background: 'linear-gradient(180deg,#02060f,#0b1528)',
          borderColor: 'rgba(255,255,255,.07)',
        }}
      >
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {[
            { val: '256', label: 'AES-256 bit encryption', grad: 'from-cyan-400 to-cyan-600' },
            { val: '3+', label: 'Steganography algorithms', grad: 'from-violet-400 to-violet-600' },
            { val: '10MB', label: 'Max image size', grad: 'from-cyan-400 to-cyan-600' },
            { val: '0%', label: 'Visual difference', grad: 'from-violet-400 to-violet-600' },
          ].map((s, i) => (
            <motion.div
              key={s.val}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className={`font-display font-extrabold text-5xl tracking-[-0.04em] leading-none bg-gradient-to-b ${s.grad} bg-clip-text text-transparent`}
              >
                {s.val}
              </div>
              <div className="text-slate-500 text-[.8rem] mt-2 tracking-wide">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ──────────────── ALGORITHMS ──────────────── */}
      <section
        className="relative min-h-screen flex items-center justify-center py-24"
        style={{ background: '#0b1528' }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 20% 50%,rgba(124,58,237,.18) 0%,transparent 60%),radial-gradient(ellipse 50% 50% at 80% 60%,rgba(0,229,255,.1) 0%,transparent 60%)',
          }}
        />
        <div className="relative z-10 max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Visual network canvas */}
          <TechCanvas />

          {/* Cards */}
          <div>
            <ScrollReveal direction="right">
              <Eyebrow>Algorithms</Eyebrow>
              <h2 className="font-display font-extrabold text-[clamp(1.8rem,4vw,3rem)] leading-[1.1] tracking-[-0.03em] mb-8">
                The science of{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg,#00e5ff,#a855f7)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  invisibility
                </span>
              </h2>
            </ScrollReveal>

            <AlgoCard
              name="LSB — Least Significant Bit"
              desc="Replaces the least significant bit of each pixel channel. Maximum speed, minimal footprint. Ideal for text."
              pct={90}
              color="linear-gradient(90deg,#00e5ff,#00b0cc)"
              delay={0}
            />
            <AlgoCard
              name="PVD — Pixel Value Differencing"
              desc="Exploits differences between adjacent pixels. Larger payload capacity with acceptable visual quality."
              pct={72}
              color="linear-gradient(90deg,#a855f7,#7c3aed)"
              delay={0.1}
            />
            <AlgoCard
              name="DWT — Discrete Wavelet Transform"
              desc="Frequency-domain hiding. Highly robust against compression, scaling, and signal processing attacks."
              pct={58}
              color="linear-gradient(90deg,#3b82f6,#1e40af)"
              delay={0.2}
            />
          </div>
        </div>
      </section>

      {/* ──────────────── CTA ──────────────── */}
      <section
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        style={{ background: '#02060f' }}
      >
        <div className="absolute w-[600px] h-[600px] -top-52 -left-52 rounded-full blur-[120px]" style={{ background: 'rgba(124,58,237,.25)' }} />
        <div className="absolute w-[500px] h-[500px] -bottom-40 -right-28 rounded-full blur-[120px]" style={{ background: 'rgba(0,229,255,.18)' }} />

        <div className="relative z-10 text-center max-w-2xl px-6">
          <ScrollReveal>
            <h2 className="font-display font-extrabold text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.06] tracking-[-0.04em] mb-6">
              Your secrets<br />
              deserve{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg,#00e5ff,#a855f7)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                true privacy
              </span>
            </h2>
            <p className="text-slate-400 mb-10 leading-[1.72] font-light text-lg">
              Join thousands using steganography as a second layer of protection. Free to start, no credit card required.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-10 py-4 rounded-xl font-bold text-white"
                style={{
                  background: 'linear-gradient(135deg,#00e5ff,#a855f7)',
                  boxShadow: '0 0 60px rgba(0,229,255,.4),0 8px 32px rgba(0,0,0,.5)',
                  fontSize: '1rem',
                }}
              >
                Create Free Account
              </Link>
              <Link
                to="/learn/history"
                className="inline-flex items-center px-10 py-4 rounded-xl text-white border border-white/[.09] backdrop-blur-md hover:bg-white/[.07] transition-colors font-medium"
                style={{ fontSize: '1rem' }}
              >
                See how it works
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <style>{`@keyframes blk{0%,100%{border-color:#00e5ff}50%{border-color:transparent}}`}</style>
    </div>
  )
}

/* ─── Tech Canvas Component ─── */
function TechCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')!
    let raf: number

    type Node = { x: number; y: number; vx: number; vy: number; r: number; a: number; sp: number }
    let nodes: Node[] = []
    let W = 0
    let H = 0

    const resize = () => {
      const r = c.parentElement!.getBoundingClientRect()
      W = (c.width = r.width)
      H = (c.height = r.height)
      nodes = Array.from({ length: 26 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        r: Math.random() * 3 + 1.5,
        a: Math.random() * Math.PI * 2,
        sp: 0.008 + Math.random() * 0.014,
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      for (const n of nodes) {
        n.a += n.sp
        n.x += Math.cos(n.a) * n.vx
        n.y += Math.sin(n.a) * n.vy
        if (n.x < 0 || n.x > W) n.vx *= -1
        if (n.y < 0 || n.y > H) n.vy *= -1
        n.x = Math.max(0, Math.min(W, n.x))
        n.y = Math.max(0, Math.min(H, n.y))

        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 4)
        g.addColorStop(0, 'rgba(168,85,247,.9)')
        g.addColorStop(1, 'rgba(168,85,247,0)')
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fillStyle = g
        ctx.fill()
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]!
          const b = nodes[j]!
          const dx = a.x - b.x,
            dy = a.y - b.y,
            d = Math.sqrt(dx * dx + dy * dy)
          if (d < 115) {
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = `rgba(168,85,247,${(1 - d / 115) * 0.4})`
            ctx.lineWidth = 0.8
            ctx.stroke()
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }

    setTimeout(resize, 80)
    window.addEventListener('resize', resize)
    draw()
    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <motion.div
      className="relative h-[400px] lg:h-[480px]"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <canvas ref={canvasRef} className="w-full h-full" />
    </motion.div>
  )
}
