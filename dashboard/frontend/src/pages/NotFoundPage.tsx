import React from 'react'
import { Link } from 'react-router-dom'

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-[1200px] mx-auto px-6 py-20">
      <div className="max-w-md mx-auto card p-8 text-center space-y-4">
        <p className="font-mono text-2xl font-semibold text-[#F3F4F6]">404</p>
        <h1 className="text-lg font-semibold text-[#F3F4F6]">Page not found</h1>
        <p className="text-sm text-[#94A3B8]">
          The requested page does not exist.
        </p>
        <div>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-medium"
          >
            Back to alerts
          </Link>
        </div>
      </div>
    </div>
  )
}
