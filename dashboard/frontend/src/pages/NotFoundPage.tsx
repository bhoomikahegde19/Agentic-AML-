import React from 'react'
import { Link } from 'react-router-dom'

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-[1200px] mx-auto px-6 py-24">
      <div className="max-w-lg mx-auto surface-card p-10 text-center space-y-5">
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
          The page you requested does not exist.
        </p>
        <div>
          <Link to="/" className="btn-primary inline-block px-5 py-2.5 text-[15px]">
            Back to alerts
          </Link>
        </div>
      </div>
    </div>
  )
}
