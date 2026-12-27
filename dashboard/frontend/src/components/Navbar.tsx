import React from 'react'
import { Link, useLocation } from 'react-router-dom'

export const Navbar: React.FC = () => {
  const location = useLocation()

  const isAlertsActive =
    location.pathname === '/' || location.pathname.startsWith('/case')
  const isReviewActive = location.pathname.startsWith('/review')

  return (
    <header className="w-full bg-[#111827] border-b border-[#263147]">
      <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
        <Link
          to="/"
          className="text-base font-semibold tracking-tight text-[#F3F4F6]"
        >
          Agentic AML
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-2 text-sm">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-md font-medium ${
              isAlertsActive
                ? 'bg-[#6366F1]/15 text-[#F3F4F6] border border-[#6366F1]/40'
                : 'text-[#94A3B8] hover:text-[#F3F4F6] border border-transparent'
            }`}
          >
            Alerts
          </Link>
          <Link
            to="/review"
            className={`px-3 py-1.5 rounded-md font-medium ${
              isReviewActive
                ? 'bg-[#6366F1]/15 text-[#F3F4F6] border border-[#6366F1]/40'
                : 'text-[#94A3B8] hover:text-[#F3F4F6] border border-transparent'
            }`}
          >
            Review
          </Link>
        </nav>
      </div>
    </header>
  )
}
