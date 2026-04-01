import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'

const QUESTIONS = [
  { q: 'What does LSB stand for in steganography?', options: ['Least Significant Bit', 'Low Security Block', 'Linear Signal Buffer'], correct: 0 },
  { q: 'Which algorithm does Crypto Image use for hiding messages?', options: ['RSA only', 'LSB (and optionally PVD/DWT)', 'AES only'], correct: 1 },
  { q: 'Is the carrier image visibly changed after LSB encoding?', options: ['Yes, always', 'Barely or not perceptibly', 'Only in JPEG'], correct: 1 },
  { q: 'What is a good image format for LSB steganography?', options: ['JPEG', 'PNG', 'GIF'], correct: 1 },
  { q: 'What does encryption protect?', options: ['Only files', 'Confidentiality and sometimes integrity', 'Only passwords'], correct: 1 },
]

export default function Quiz() {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [done, setDone] = useState(false)

  const current = QUESTIONS[index]
  if (!current) return null

  const select = (optionIndex: number) => {
    if (answered) return
    setAnswered(true)
    if (optionIndex === current.correct) setScore((s) => s + 1)
    if (index + 1 >= QUESTIONS.length) {
      setTimeout(() => setDone(true), 800)
    } else {
      setTimeout(() => {
        setIndex((i) => i + 1)
        setAnswered(false)
      }, 800)
    }
  }

  if (done) {
    const pct = Math.round((score / QUESTIONS.length) * 100)
    return (
      <motion.div
        className="max-w-md mx-auto px-4 py-16"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="glass-card rounded-2xl p-8 text-center">
          <h1 className="font-display font-bold text-2xl text-white mb-2">Quiz complete</h1>
          <p className="text-4xl font-bold text-primary-400 mb-2">{score} / {QUESTIONS.length}</p>
          <p className="text-slate-400 mb-8">{pct}% correct</p>
          <Link
            to="/quiz"
            onClick={() => window.location.reload()}
            className="inline-block px-6 py-3 rounded-xl bg-primary-500 text-white font-semibold"
          >
            Try again
          </Link>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      className="max-w-2xl mx-auto px-4 py-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="font-display font-bold text-3xl text-white mb-2">Quiz</h1>
      <p className="text-slate-400 mb-8">
        Test your knowledge of encryption and steganography.
      </p>

      <div className="glass-card rounded-2xl p-8 border border-white/10">
        <p className="text-slate-500 text-sm mb-4">
          Question {index + 1} of {QUESTIONS.length}
        </p>
        <h2 className="font-display font-semibold text-xl text-white mb-6">{current.q}</h2>
        <AnimatePresence mode="wait">
          <motion.ul
            key={index}
            className="space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {current.options.map((opt, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => select(i)}
                  disabled={answered}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                    !answered
                      ? 'border-white/20 text-slate-300 hover:border-primary-500/50 hover:bg-white/5'
                      : i === current.correct
                        ? 'border-success/50 bg-success/10 text-success'
                        : 'border-white/10 text-slate-500'
                  }`}
                >
                  {opt}
                </button>
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
