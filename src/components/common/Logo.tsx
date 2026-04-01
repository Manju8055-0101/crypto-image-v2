type LogoProps = {
  className?: string
}

export default function Logo({ className = '' }: LogoProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <rect
        width="36"
        height="36"
        x="2"
        y="2"
        rx="8"
        stroke="url(#logoGrad)"
        strokeWidth="2"
        fill="rgba(15,23,42,0.95)"
      />
      <path
        d="M12 20l6 6 12-12"
        stroke="url(#logoGrad)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="20" cy="14" r="2.5" fill="url(#logoGrad)" />
    </svg>
  )
}
