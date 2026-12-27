import React from 'react'

export const Footer: React.FC = () => {
  return (
    <footer
      className="w-full py-10 mt-16"
      style={{
        backgroundColor: 'var(--footer-bg)',
        color: 'var(--footer-text)',
      }}
    >
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[15px]">
        <span className="font-semibold">Agentic AML</span>
        <span style={{ color: 'var(--footer-muted)' }}>
          Financial-crime case review workbench
        </span>
      </div>
    </footer>
  )
}
