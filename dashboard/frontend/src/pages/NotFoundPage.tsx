import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6">
      <div className="max-w-md w-full glass-panel p-8 rounded-3xl border border-white/10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 mx-auto mb-6">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-4xl font-extrabold text-white font-mono mb-2">404</h1>
        <h2 className="text-lg font-bold text-slate-200 mb-3">Forensic Route Not Located</h2>
        <p className="text-xs text-slate-400 leading-relaxed mb-6">
          The requested compliance route or investigation dossier does not exist in the active ledger.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs font-mono shadow-lg shadow-cyan-500/25 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Intelligence Console</span>
        </Link>
      </div>
    </div>
  )
}
