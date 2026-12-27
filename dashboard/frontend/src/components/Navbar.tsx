import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'

type Theme = 'light' | 'dark'

function getInitialTheme(): Theme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

export const Navbar: React.FC = () => {
  const location = useLocation()
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('aml-theme', theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const isAlertsActive =
    location.pathname === '/' || location.pathname.startsWith('/case')
  const isReviewActive = location.pathname.startsWith('/review')

  return (
    <header
      className="w-full"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div className="max-w-[1200px] mx-auto px-6 h-[72px] flex items-center justify-between gap-4">
        <Link
          to="/"
          className="text-[20px] font-semibold tracking-tight whitespace-nowrap"
          style={{ color: 'var(--text-primary)' }}
        >
          Agentic AML
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-6">
          <Link
            to="/"
            className="text-[15px] font-medium py-1 whitespace-nowrap"
            style={{
              color: isAlertsActive ? 'var(--accent)' : 'var(--text-secondary)',
              borderBottom: isAlertsActive ? '2px solid var(--accent)' : '2px solid transparent',
            }}
          >
            Alerts
          </Link>
          <Link
            to="/review"
            className="text-[15px] font-medium py-1 whitespace-nowrap"
            style={{
              color: isReviewActive ? 'var(--accent)' : 'var(--text-secondary)',
              borderBottom: isReviewActive ? '2px solid var(--accent)' : '2px solid transparent',
            }}
          >
            Review
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            className="btn-secondary p-2 inline-flex items-center justify-center"
          >
            {theme === 'light' ? (
              <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>
    </header>
  )
}
