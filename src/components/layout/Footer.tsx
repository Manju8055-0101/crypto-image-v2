import { Link } from 'react-router-dom'
import Logo from '../common/Logo'

const footerLinks = [
  { to: '/encrypt', label: 'Encrypt' },
  { to: '/decrypt', label: 'Decrypt' },
  { to: '/learn/history', label: 'History' },
  { to: '/learn/types', label: 'Types' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/qa', label: 'Q&A' },
  { to: '/contact', label: 'Contact' },
]

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-900/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <Logo className="h-8 w-auto" />
              <span className="font-display font-bold text-white">Crypto Image</span>
            </Link>
            <p className="text-slate-400 text-sm max-w-md">
              Hide secret messages in images with steganography. Encrypt and decrypt securely with LSB, PVD, and DWT algorithms.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Product</h3>
            <ul className="space-y-2">
              {footerLinks.slice(0, 4).map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-slate-400 hover:text-white text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Support</h3>
            <ul className="space-y-2">
              {footerLinks.slice(4).map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-slate-400 hover:text-white text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-white/10 text-center text-slate-500 text-sm">
          © {new Date().getFullYear()} Crypto Image. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
