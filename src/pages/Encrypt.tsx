import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { encodeLSB } from '../lib/steganography'
import { saveEncryption } from '../services/api'
import { trackHistoryEvent } from '../services/historyStorage'

export default function Encrypt() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'encoding' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadImage = (f: File) => {
    if (!f.type.startsWith('image/')) {
      setError('Please choose an image file (PNG, JPG, BMP, WebP).')
      return
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB.')
      return
    }
    setError('')
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setResultUrl(null)
    setStatus('idle')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) loadImage(f)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) loadImage(f)
  }

  const encode = async () => {
    if (!file || !message.trim()) {
      setError('Please select an image and enter a message.')
      return
    }
    setStatus('encoding')
    setError('')

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = canvasRef.current
      if (!canvas) {
        setStatus('error')
        setError('Canvas not available.')
        return
      }
      const w = img.naturalWidth
      const h = img.naturalHeight
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        setStatus('error')
        setError('Could not get canvas context.')
        return
      }
      ctx.drawImage(img, 0, 0)
      const imageData = ctx.getImageData(0, 0, w, h)

      const result = encodeLSB(imageData, message.trim(), password || undefined)
      if (!result.success) {
        void trackHistoryEvent({
          type: 'encrypt.execute',
          status: 'error',
          metadata: {
            filename: file?.name,
            reason: result.error || 'Encoding failed',
          },
        })
        setStatus('error')
        setError(result.error || 'Encoding failed.')
        return
      }

      ctx.putImageData(imageData, 0, 0)
      const dataUrl = canvas.toDataURL('image/png')
      setResultUrl(dataUrl)
      setStatus('done')
      void trackHistoryEvent({
        type: 'encrypt.execute',
        status: 'success',
        metadata: {
          filename: file?.name,
          message_length: message.trim().length,
          password_used: !!password,
        },
      })

      const token = localStorage.getItem('crypto-image-token')
      if (token) {
        // Fire-and-forget save of encrypted image metadata in the backend
        void saveEncryption({
          token,
          imageDataUrl: dataUrl,
          originalFilename: file?.name,
          algorithm: 'LSB',
        }).catch(() => {
          // Ignore backend errors for now; user still gets the image
        })
      }
    }
    img.onerror = () => {
      void trackHistoryEvent({
        type: 'encrypt.execute',
        status: 'error',
        metadata: { filename: file?.name, reason: 'Failed to load image' },
      })
      setStatus('error')
      setError('Failed to load image.')
    }
    img.src = URL.createObjectURL(file)
  }

  const download = () => {
    if (!resultUrl) return
    const a = document.createElement('a')
    a.href = resultUrl
    a.download = file?.name?.replace(/\.[^.]+$/, '_encrypted.png') || 'encrypted.png'
    a.click()
  }

  return (
    <motion.div
      className="max-w-3xl mx-auto px-4 py-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="font-display font-bold text-3xl text-white mb-2">Encrypt message</h1>
      <p className="text-slate-400 mb-8">
        Upload an image, enter your secret message and optional password. We'll hide it using LSB steganography.
      </p>

      <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Carrier image</label>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center cursor-pointer hover:border-primary-500/50 hover:bg-white/5 transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="max-h-48 mx-auto rounded-lg object-contain"
              />
            ) : (
              <p className="text-slate-400">Drop an image here or click to browse (max 10MB)</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Secret message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message to hide..."
            rows={4}
            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
          />
          <p className="mt-1 text-xs text-slate-500">
            {message.length} characters. Use PNG for best results.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Password (optional)
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Leave empty for no password"
            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {status === 'done' && resultUrl && (
          <div className="rounded-xl bg-success/10 border border-success/30 text-success px-4 py-3 text-sm flex items-center justify-between">
            <span>Message encoded. Download the image below.</span>
            <button
              type="button"
              onClick={download}
              className="px-4 py-2 rounded-lg bg-success/20 font-medium hover:bg-success/30"
            >
              Download
            </button>
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="button"
            onClick={encode}
            disabled={status === 'encoding' || !file || !message.trim()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === 'encoding' ? 'Encoding...' : 'Encrypt'}
          </button>
          {resultUrl && (
            <button
              type="button"
              onClick={download}
              className="px-6 py-3 rounded-xl border border-white/20 text-slate-300 hover:bg-white/5"
            >
              Download image
            </button>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </motion.div>
  )
}
