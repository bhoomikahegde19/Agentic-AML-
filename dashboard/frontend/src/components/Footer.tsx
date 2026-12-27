import React from 'react'
import { Link } from 'react-router-dom'

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-[#263147] bg-[#0B1020] py-6 mt-12">
      <div className="max-w-[1200px] mx-auto px-6 flex items-center justify-between text-sm text-[#94A3B8]">
        <span>Agentic AML</span>
        <Link
          to="/evaluation"
          className="text-[#94A3B8] hover:text-[#F3F4F6] underline underline-offset-4"
        >
          Model results
        </Link>
      </div>
    </footer>
  )
}
