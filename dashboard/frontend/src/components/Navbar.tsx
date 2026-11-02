import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Shield, Cpu, Activity, AlertTriangle, FileText, UserCheck, Layers, MapPin, Radio } from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'

export const Navbar: React.FC = () => {
  const location = useLocation()
  const { overview, selectedCaseId, fetchOverview } = useAmlStore()
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    fetchOverview()
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      if (total > 0) {
        setScrollProgress((window.scrollY / total) * 100)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { name: 'Home', path: '/', icon: Shield },
    { name: 'Architecture', path: '/architecture', icon: Layers },
    { name: 'Detection Lab', path: '/detection', icon: Activity },
    { name: 'Investigate', path: '/investigate', icon: Radio },
    { name: 'Case File', path: `/case/${selectedCaseId}`, icon: FileText },
    { name: 'Human Review', path: '/review', icon: UserCheck },
    { name: 'Evaluation', path: '/evaluation', icon: AlertTriangle },
    { name: 'Roadmap', path: '/roadmap', icon: MapPin },
  ]

  const isLlmOnline = overview?.ollama?.online ?? false

  return (
    <>
      {/* Scroll Progress Bar */}
      <div
        className="fixed top-0 left-0 h-[2px] bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-400 z-50 transition-all duration-100 ease-out"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Floating Glass Navbar */}
      <header className="fixed top-3 left-1/2 -translate-x-1/2 w-[96%] max-w-7xl z-40 transition-all">
        <nav className="glass-panel px-4 py-2.5 rounded-2xl flex items-center justify-between border border-white/10 shadow-2xl shadow-cyan-950/20">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-teal-500/10 border border-cyan-500/40 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
              <Shield className="w-4 h-4 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-sm text-white">AGENTIC AML</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  POC
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-mono tracking-wider">DSCE AI&ML</div>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 text-xs font-medium">
            {navLinks.map((item) => {
              const Icon = item.icon
              const isActive =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path.split('/')[1] ? `/${item.path.split('/')[1]}` : item.path)

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all duration-200 relative ${
                    isActive
                      ? 'text-cyan-300 bg-cyan-500/15 border border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.15)] font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-300' : 'text-slate-500'}`} />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </div>

          {/* Status Badges */}
          <div className="flex items-center gap-2">
            {/* Synthetic Data POC Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700/60 text-[11px] font-mono text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>Synthetic IBM Data</span>
            </div>

            {/* LLM Status Pill */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono transition-colors ${
                isLlmOnline
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
              }`}
              title={
                isLlmOnline
                  ? `Ollama online: ${overview?.hardware?.recommended_llm}`
                  : 'Ollama offline: Operating on deterministic template engine'
              }
            >
              <Cpu className="w-3 h-3" />
              <span>{isLlmOnline ? 'LLM Online' : 'LLM Offline (Fallback)'}</span>
            </div>
          </div>
        </nav>
      </header>
    </>
  )
}
