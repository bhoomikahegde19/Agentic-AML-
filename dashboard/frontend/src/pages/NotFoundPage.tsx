import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldAlert } from 'lucide-react'

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-24 pb-32 text-center">
      <div className="max-w-md mx-auto card-raised p-8">
        <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-mono font-semibold text-[#E5E7EB] mb-2">404</h1>
        <h2 className="text-base font-semibold text-[#E5E7EB] mb-2">Page Not Found</h2>
        <p className="text-xs text-[#94A3B8] leading-relaxed mb-6">
          The requested compliance route or investigation dossier does not exist in the active ledger.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white text-xs font-medium rounded-xl transition-all shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  )
}
