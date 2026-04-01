import { motion } from 'framer-motion'

const TIMELINE = [
  { era: 'c. 4000 BCE', title: 'Hieroglyphs & early secrecy', desc: 'Egyptian hieroglyphic writing used to conceal religious and royal messages.' },
  { era: 'c. 500–58 BCE', title: 'Classical ciphers', desc: 'Spartan scytale, Greek steganography, and the Roman Caesar shift.' },
  { era: '9th–16th century', title: 'Medieval breakthroughs', desc: 'Arab frequency analysis, polyalphabetic ciphers, and the Vigenère family.' },
  { era: 'World War II', title: 'Machine cryptography', desc: 'Enigma, Typex, SIGABA and early voice encryption like SIGSALY.' },
  { era: '1949–1970s', title: 'Modern theory', desc: 'Shannon’s information theory, Feistel networks, DES and civilian cryptography.' },
  { era: '1970s–2000s', title: 'Public-key era', desc: 'Diffie–Hellman key exchange, RSA, block ciphers like AES.' },
  { era: '2000s–today', title: 'Network & quantum age', desc: 'PGP, TLS, blockchain, lightweight ciphers, quantum and post‑quantum research.' },
]

const SECURITY_GOALS = [
  {
    title: 'Confidentiality',
    desc: 'Keeping information hidden from everyone except authorized parties – the core goal of encryption.',
  },
  {
    title: 'Integrity',
    desc: 'Ensuring data is not altered in transit or storage without detection.',
  },
  {
    title: 'Authentication',
    desc: 'Verifying the identity of a person, system, or message origin.',
  },
  {
    title: 'Non‑repudiation',
    desc: 'Preventing a sender from denying that they created or sent a message (e.g. via digital signatures).',
  },
]

export default function History() {
  return (
    <motion.div
      className="max-w-5xl mx-auto px-4 py-12 space-y-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Intro */}
      <section>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mb-4">
          Evolution of cryptography
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          Cryptography is the science of protecting information from adversaries. It covers the design of
          cryptosystems (encryption and decryption algorithms) and the analysis of those systems by
          cryptanalysts. Together, cryptography and cryptanalysis form the field of cryptology.
        </p>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed mt-3">
          Over thousands of years, cryptography has evolved from simple hand ciphers and hidden writings
          to mathematically rigorous algorithms that secure global communications, banking, and the
          modern Internet.
        </p>
      </section>

      {/* Security goals cards */}
      <section>
        <h2 className="font-display font-semibold text-xl text-white mb-3">
          Core information‑security goals
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {SECURITY_GOALS.map((goal) => (
            <div
              key={goal.title}
              className="glass-card rounded-2xl p-4 border border-white/10 h-full flex flex-col"
            >
              <h3 className="font-semibold text-white mb-1 text-sm sm:text-base">
                {goal.title}
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">{goal.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Historical vs modern images */}
      <section className="grid gap-6 lg:grid-cols-2 items-stretch">
        <div className="glass-card rounded-2xl border border-white/10 overflow-hidden flex flex-col">
          <div className="relative h-48 sm:h-56 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 flex items-center justify-center">
            <img
              src="/images/history/ancient-crypto.jpg"
              alt="Ancient cryptography: hieroglyphs and classical ciphers"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
            <div className="absolute bottom-3 left-4">
              <p className="text-xs uppercase tracking-wide text-slate-300">
                Historical encryption
              </p>
              <p className="font-display font-semibold text-white text-lg">
                Hieroglyphs, scytales, and Enigma
              </p>
            </div>
          </div>
          <div className="p-4 text-slate-400 text-xs sm:text-sm leading-relaxed">
            Early cryptography focused on hiding messages using substitution ciphers, transposition
            (like the Spartan scytale), and mechanical rotor machines such as Enigma. Security depended
            mainly on keeping the method secret and on human skill.
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-white/10 overflow-hidden flex flex-col">
          <div className="relative h-48 sm:h-56 bg-gradient-to-br from-primary-700 via-slate-900 to-accent-700 flex items-center justify-center">
            <img
              src="/images/history/modern-crypto.jpg"
              alt="Modern cryptography: digital locks, AES, public-key infrastructure"
              className="w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
            <div className="absolute bottom-3 left-4">
              <p className="text-xs uppercase tracking-wide text-slate-200">
                Current generation
              </p>
              <p className="font-display font-semibold text-white text-lg">
                AES, RSA, blockchain & beyond
              </p>
            </div>
          </div>
          <div className="p-4 text-slate-400 text-xs sm:text-sm leading-relaxed">
            Modern cryptography uses strong mathematics, from block ciphers and hash functions to
            public‑key schemes and quantum‑resistant designs. These tools secure web traffic, digital
            payments, messaging apps, cloud storage and more.
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section>
        <h2 className="font-display font-semibold text-xl text-white mb-4">
          Timeline of cryptography techniques
        </h2>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary-500/50 via-accent-500/50 to-slate-700/50" />
          <ul className="space-y-8">
            {TIMELINE.map((item, i) => (
              <motion.li
                key={item.era}
                className="relative pl-14"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <span className="absolute left-0 top-1 w-8 h-8 rounded-full bg-primary-500/20 border-2 border-primary-500 flex items-center justify-center text-xs font-bold text-primary-400">
                  {i + 1}
                </span>
                <span className="text-slate-500 text-xs sm:text-sm">{item.era}</span>
                <h3 className="font-display font-semibold text-white text-base sm:text-lg mt-0.5">
                  {item.title}
                </h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>
    </motion.div>
  )
}
