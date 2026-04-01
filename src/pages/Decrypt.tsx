import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { decodeLSB } from '../lib/steganography'
import { trackHistoryEvent } from '../services/historyStorage'

export default function Decrypt() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [decrypted, setDecrypted] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'decoding' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadImage = (f: File) => {
    if (!f.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    setError('')
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setDecrypted(null)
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

  const decode = () => {
    if (!file) {
      setError('Please select an image.')
      return
    }
    setStatus('decoding')
    setError('')
    setDecrypted(null)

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

      const result = decodeLSB(imageData, password || undefined)
      if (!result.success) {
        void trackHistoryEvent({
          type: 'decrypt.execute',
          status: 'error',
          metadata: { filename: file?.name, reason: result.error || 'Decryption failed' },
        })
        setStatus('error')
        setError(result.error || 'Decryption failed.')
        return
      }
      setDecrypted(result.message ?? '')
      void trackHistoryEvent({
        type: 'decrypt.execute',
        status: 'success',
        metadata: {
          filename: file?.name,
          password_used: !!password,
          message_length: (result.message ?? '').length,
        },
      })
      setStatus('done')
    }
    img.onerror = () => {
      void trackHistoryEvent({
        type: 'decrypt.execute',
        status: 'error',
        metadata: { filename: file?.name, reason: 'Failed to load image' },
      })
      setStatus('error')
      setError('Failed to load image.')
    }
    img.src = URL.createObjectURL(file)
  }

  const copyToClipboard = () => {
    if (!decrypted) return
    navigator.clipboard.writeText(decrypted)
  }

  return (
    <motion.div
      className="max-w-3xl mx-auto px-4 py-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="font-display font-bold text-3xl text-white mb-2">Decrypt image</h1>
      <p className="text-slate-400 mb-8">
        Upload an image that contains a hidden message. Enter the password if one was used when encrypting.
      </p>

      <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Steganographic image</label>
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
              <p className="text-slate-400">Drop image here or click to browse</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Password (if used when encrypting)
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Leave empty if no password"
            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {decrypted !== null && (
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-400">Decrypted message</span>
              <button
                type="button"
                onClick={copyToClipboard}
                className="text-sm text-primary-400 hover:text-primary-300"
              >
                Copy
              </button>
            </div>
            <p className="text-white whitespace-pre-wrap break-words">{decrypted}</p>
          </div>
        )}

        <button
          type="button"
          onClick={decode}
          disabled={status === 'decoding' || !file}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'decoding' ? 'Decoding...' : 'Decrypt'}
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </motion.div>
  )
}
