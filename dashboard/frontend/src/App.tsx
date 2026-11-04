import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'

import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { ArchitecturePage } from './pages/ArchitecturePage'
import { DetectionPage } from './pages/DetectionPage'
import { InvestigatePage } from './pages/InvestigatePage'
import { CaseFilePage } from './pages/CaseFilePage'
import { ReviewPage } from './pages/ReviewPage'
import { EvaluationPage } from './pages/EvaluationPage'
import { RoadmapPage } from './pages/RoadmapPage'
import { NotFoundPage } from './pages/NotFoundPage'

// Scroll restoration helper
const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const AnimatedRoutes = () => {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="min-h-[calc(100vh-140px)]"
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route path="/detection" element={<DetectionPage />} />
          <Route path="/investigate" element={<InvestigatePage />} />
          <Route path="/investigate/:caseId" element={<InvestigatePage />} />
          <Route path="/case/:caseId" element={<CaseFilePage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/evaluation" element={<EvaluationPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen bg-[#0B1020] text-[#E5E7EB]">
        <Navbar />
        <main className="flex-1">
          <AnimatedRoutes />
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
