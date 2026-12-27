import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'

import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { AlertsPage } from './pages/AlertsPage'
import { CaseFilePage } from './pages/CaseFilePage'
import { ReviewPage } from './pages/ReviewPage'
import { EvaluationPage } from './pages/EvaluationPage'
import { NotFoundPage } from './pages/NotFoundPage'

const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const InvestigateRedirect = () => {
  const { caseId } = useParams<{ caseId: string }>()
  return <Navigate to={caseId ? `/case/${encodeURIComponent(caseId)}` : '/'} replace />
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen bg-[#0B1020] text-[#E5E7EB]">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<AlertsPage />} />
            <Route path="/case/:caseId" element={<CaseFilePage />} />
            <Route path="/investigate" element={<Navigate to="/" replace />} />
            <Route path="/investigate/:caseId" element={<InvestigateRedirect />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/evaluation" element={<EvaluationPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
