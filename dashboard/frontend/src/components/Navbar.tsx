import React, { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAmlStore } from '../store/useAmlStore'

export const Navbar: React.FC = () => {
  const location = useLocation()
  const { overview, selectedCaseId, fetchOverview } = useAmlStore()

  useEffect(() => {
    fetchOverview()
  }, [])

  const isLlmOnline = overview?.ollama?.online ?? false

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Architecture', path: '/architecture' },
    { name: 'Detection', path: '/detection' },
    { name: 'Investigate', path: '/investigate' },
    { name: 'Case File', path: `/case/${selectedCaseId || 'CASE_0001'}` },
    { name: 'Review', path: '/review' },
    { name: 'Evaluation', path: '/evaluation' },
    { name: 'Roadmap', path: '/roadmap' },
  ]

  const isLinkActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    const section = path.split('/')[1]
    return location.pathname.startsWith(`/${section}`)
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B1020]/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="text-base font-semibold tracking-tight text-[#E5E7EB] hover:text-white transition-colors flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" />
          <span>Agentic AML</span>
        </Link>

        {/* Navigation Links with animated sliding underline */}
        <nav className="hidden md:flex items-center gap-1 text-[14px]">
          {navLinks.map((item) => {
            const active = isLinkActive(item.path)
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`relative px-3 py-1.5 rounded-md font-medium transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-[#94A3B8] hover:text-[#E5E7EB] hover:bg-slate-800/40'
                }`}
              >
                <span>{item.name}</span>
                {active && (
                  <motion.div
                    layoutId="navbar-underline"
                    className="absolute bottom-0 left-2 right-2 h-[2px] bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            )
          })}
        </nav>

        {/* LLM Status Dot */}
        <div className="flex items-center gap-2 text-xs font-mono px-2.5 py-1 rounded-full bg-[#121A2E] border border-slate-700/50">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isLlmOnline ? 'bg-[#34D399]' : 'bg-[#64748B]'
            }`}
          />
          <span className="text-[#94A3B8]">
            {isLlmOnline ? 'LLM Online' : 'LLM Offline'}
          </span>
        </div>
      </div>
    </header>
  )
}
