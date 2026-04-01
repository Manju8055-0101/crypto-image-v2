import { useRef, useEffect, useCallback } from 'react'

const PARTICLE_COUNT = 80
const CONNECT_DISTANCE = 140
const MOUSE_RADIUS = 180
const COLORS = ['#3b82f6', '#a855f7', '#06b6d4', '#10b981']
const BASE_RADIUS = 2
const MAX_RADIUS = 6

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
  baseX: number
  baseY: number
}

export default function CursorParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const mouseRef = useRef({ x: -1000, y: -1000 })
  const rafRef = useRef<number>(0)

  const initParticles = useCallback((width: number, height: number) => {
    const particles: Particle[] = []
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        radius: BASE_RADIUS + Math.random() * (MAX_RADIUS - BASE_RADIUS),
        color: COLORS[Math.floor(Math.random() * COLORS.length)]!,
        baseX: Math.random() * width,
        baseY: Math.random() * height,
      })
    }
    return particles
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const setSize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.scale(dpr, dpr)
      if (particlesRef.current.length === 0) {
        particlesRef.current = initParticles(w, h)
      }
    }

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if ('touches' in e) {
        const t = e.touches[0]
        if (t) {
          mouseRef.current = { x: t.clientX, y: t.clientY }
        }
        return
      }
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }

    const handleLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 }
    }

    setSize()
    window.addEventListener('resize', setSize)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('touchmove', handleMove, { passive: true })
    window.addEventListener('mouseleave', handleLeave)

    const animate = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      ctx.clearRect(0, 0, w, h)

      const mx = mouseRef.current.x
      const my = mouseRef.current.y
      const particles = particlesRef.current

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]!
        const dx = mx - p.x
        const dy = my - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < MOUSE_RADIUS && mx > 0) {
          const force = (1 - dist / MOUSE_RADIUS) * 0.08
          p.vx += (dx / dist) * force
          p.vy += (dy / dist) * force
        }

        // Spring back to base
        p.vx += (p.baseX - p.x) * 0.005
        p.vy += (p.baseY - p.y) * 0.005
        p.vx *= 0.92
        p.vy *= 0.92
        p.x += p.vx
        p.y += p.vy

        p.x = Math.max(0, Math.min(w, p.x))
        p.y = Math.max(0, Math.min(h, p.y))

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = 0.85
        ctx.fill()
        ctx.globalAlpha = 1
      }

      // Draw connections
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.15)'
      ctx.lineWidth = 0.8
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i]!
          const b = particles[j]!
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < CONNECT_DISTANCE) {
            ctx.globalAlpha = 1 - dist / CONNECT_DISTANCE
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
            ctx.globalAlpha = 1
          }
        }
      }

      rafRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', setSize)
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('touchmove', handleMove)
      window.removeEventListener('mouseleave', handleLeave)
      cancelAnimationFrame(rafRef.current)
    }
  }, [initParticles])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ width: '100%', height: '100%' }}
      aria-hidden
    />
  )
}
