import type { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'
import Chatbot from '../chatbot/Chatbot'

type LayoutProps = {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <>
      <Header />
      <main className="min-h-[calc(100vh-theme(spacing.16))] flex flex-col">
        {children}
      </main>
      <Footer />
      <Chatbot />
    </>
  )
}
