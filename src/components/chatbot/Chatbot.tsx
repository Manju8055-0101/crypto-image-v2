import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const BOT_RESPONSES: Record<string, string> = {
  default:
    "I'm the Crypto Image assistant. I can help with encryption, decryption, steganography, and using the app. What would you like to know?",
  encrypt: 'To encrypt: go to Encrypt, upload an image (PNG/BMP recommended), enter your message and password, choose LSB method, and click Encrypt. Download the result.',
  decrypt: 'To decrypt: go to Decrypt, upload the steganographic image, enter the same password used when encrypting, and click Decrypt. The message will appear below.',
  steganography:
    'Steganography hides data inside other data (e.g. images). We use LSB (Least Significant Bit) to change the lowest bits of pixel values so the image looks unchanged.',
  help: 'You can Encrypt or Decrypt from the nav. Learn more in Learn > History and Types. Take a Quiz to test your knowledge. Need support? Use the Contact page.',
}

function getBotReply(input: string): string {
  const lower = input.toLowerCase()
  if (lower.includes('encrypt') || lower.includes('hide')) return BOT_RESPONSES.encrypt
  if (lower.includes('decrypt') || lower.includes('extract')) return BOT_RESPONSES.decrypt
  if (lower.includes('steganography') || lower.includes('lsb')) return BOT_RESPONSES.steganography
  if (lower.includes('help') || lower.includes('how')) return BOT_RESPONSES.help
  return BOT_RESPONSES.default
}

type Message = { id: string; text: string; fromBot: boolean; time: Date }

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      text: "Hi! I'm the Crypto Image assistant. Ask me about encryption, decryption, or how to use the app.",
      fromBot: true,
      time: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = () => {
    const text = input.trim()
    if (!text) return
    setInput('')
    const userMsg: Message = { id: String(Date.now()), text, fromBot: false, time: new Date() }
    setMessages((m) => [...m, userMsg])
    setTimeout(() => {
      const reply = getBotReply(text)
      setMessages((m) => [
        ...m,
        { id: `bot-${Date.now()}`, text: reply, fromBot: true, time: new Date() },
      ])
    }, 600)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg hover:opacity-90 transition-opacity flex items-center justify-center"
        aria-label="Open chatbot"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-3rem)] rounded-2xl glass-card border border-white/20 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="font-semibold text-white">Crypto Image Assistant</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto max-h-[320px] p-4 space-y-3"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.fromBot ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                      msg.fromBot
                        ? 'bg-white/10 text-slate-200'
                        : 'bg-primary-500/80 text-white'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-white/10 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && send()}
                placeholder="Ask anything..."
                className="flex-1 rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="button"
                onClick={send}
                className="px-4 py-2 rounded-xl bg-primary-500 text-white font-medium hover:bg-primary-600"
              >
                Send
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
