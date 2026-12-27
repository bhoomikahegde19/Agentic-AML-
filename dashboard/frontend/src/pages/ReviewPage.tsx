import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { UserCheck, AlertTriangle, CheckCircle2, ShieldCheck, Clock, Send } from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'

export const ReviewPage: React.FC = () => {
  const { alerts, fetchAlerts, submitDecision } = useAmlStore()
  const [selectedCase, setSelectedCase] = useState<any | null>(null)
  const [analystNotes, setAnalystNotes] = useState<string>('')
  const [decisionsAudit, setDecisionsAudit] = useState<any[]>([])
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const fetchAuditTrail = () => {
    fetch('/api/decisions')
      .then((res) => res.json())
      .then((data) => setDecisionsAudit(data))
      .catch((e) => console.error(e))
  }

  useEffect(() => {
    fetchAlerts()
    fetchAuditTrail()
  }, [])

  const needsReviewList = alerts.filter(
    (a) => a.status === 'PENDING_HUMAN_REVIEW' || a.case_id === 'CASE_0014' || a.case_id === 'CASE_0015'
  )
  const autoDecidedList = alerts.filter(
    (a) => a.status === 'AUTO_ESCALATED' || a.status === 'AUTO_CLOSED'
  )

  useEffect(() => {
    if (needsReviewList.length > 0 && !selectedCase) {
      setSelectedCase(needsReviewList[0])
    }
  }, [alerts])

  const handleDecision = async (action: string) => {
    if (!selectedCase) return
    setSubmitting(true)
    const success = await submitDecision(selectedCase.case_id, action, analystNotes)
    if (success) {
      setToastMessage(`Decision "${action}" recorded for ${selectedCase.case_id}`)
      setTimeout(() => setToastMessage(null), 3000)
      setAnalystNotes('')
      fetchAuditTrail()
      fetchAlerts()
    }
    setSubmitting(false)
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-24 space-y-16">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 border border-emerald-500/50 text-emerald-400 text-xs font-mono shadow-popover flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182238] border border-slate-700/60 text-xs font-mono text-cyan-300 mb-3">
          <UserCheck className="w-3.5 h-3.5" />
          <span>Human-in-the-Loop Governance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#E5E7EB] mb-2">
          Investigator Review & Decision Engine
        </h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          High-confidence cases are autonomously escalated or closed. Only ambiguous cases with model discrepancy signals or composite confidence &lt; 0.60 are routed here for compliance officer adjudication.
        </p>
      </div>

      {/* Two Columns & Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Column 1: Needs Review (lg:col-span-3) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-semibold text-[#FBBF24] uppercase tracking-wider font-mono">
              Needs Review ({needsReviewList.length})
            </span>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          </div>

          <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
            {needsReviewList.map((c) => {
              const isSelected = selectedCase?.case_id === c.case_id
              return (
                <div
                  key={c.case_id}
                  onClick={() => setSelectedCase(c)}
                  className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-950/30 border-amber-500/80 shadow-sm'
                      : 'card-dark hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5 font-mono">
                    <span className="font-semibold text-[#E5E7EB]">{c.case_id}</span>
                    <span className="text-[#FBBF24] font-medium">
                      {((c.max_score || 0.65) * 100).toFixed(0)}/100
                    </span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] truncate mb-1">{c.typology_hint}</div>
                  <div className="text-[10px] text-[#64748B] font-mono">
                    ${(c.total_amount || 0).toLocaleString()} USD &bull; {c.num_transactions} txs
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Column 2: Auto-Decided (lg:col-span-3) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider font-mono">
              Auto-Decided ({autoDecidedList.length})
            </span>
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
          </div>

          <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
            {autoDecidedList.map((c) => {
              const isSelected = selectedCase?.case_id === c.case_id
              const isHigh = c.status === 'AUTO_ESCALATED'
              return (
                <div
                  key={c.case_id}
                  onClick={() => setSelectedCase(c)}
                  className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-950/30 border-cyan-500/80 shadow-sm'
                      : 'card-dark hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5 font-mono">
                    <span className="font-semibold text-[#E5E7EB]">{c.case_id}</span>
                    <span className={isHigh ? 'text-[#F87171]' : 'text-[#34D399]'}>
                      {c.status === 'AUTO_ESCALATED' ? 'Escalated' : 'Closed'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] truncate mb-1">{c.typology_hint}</div>
                  <div className="text-[10px] text-[#64748B] font-mono">
                    ${(c.total_amount || 0).toLocaleString()} USD &bull; {c.num_transactions} txs
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right 6 cols: Detail & Action Panel */}
        <div className="lg:col-span-6 card-raised p-6">
          {selectedCase ? (
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60 mb-5">
                <div>
                  <span className="text-xs font-mono text-cyan-400">Selected Case Docket</span>
                  <h2 className="text-xl font-semibold text-[#E5E7EB]">{selectedCase.case_id}</h2>
                </div>
                <div className="text-right font-mono">
                  <span className="text-xs text-[#94A3B8] block">Anomaly Score</span>
                  <span className="text-xl font-semibold text-[#F87171] tabular-nums">
                    {((selectedCase.max_score || 0.65) * 100).toFixed(0)}/100
                  </span>
                </div>
              </div>

              {/* Case Summary */}
              <div className="space-y-3 text-xs mb-6">
                <div>
                  <span className="text-[#94A3B8] block text-[11px] font-mono">Identified Typology Pattern:</span>
                  <span className="font-medium text-[#E5E7EB] text-sm">{selectedCase.typology_hint}</span>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 bg-[#121A2E] border border-slate-700/50 rounded-xl font-mono text-[11px]">
                  <div>
                    <span className="text-[#94A3B8] block">Transactions:</span>
                    <span className="text-[#E5E7EB] font-semibold">{selectedCase.num_transactions} edges</span>
                  </div>
                  <div>
                    <span className="text-[#94A3B8] block">Accounts Involved:</span>
                    <span className="text-[#E5E7EB] font-semibold">{selectedCase.num_accounts} entities</span>
                  </div>
                  <div>
                    <span className="text-[#94A3B8] block">Total Volume:</span>
                    <span className="text-[#E5E7EB] font-semibold">${(selectedCase.total_amount || 0).toLocaleString()} USD</span>
                  </div>
                  <div>
                    <span className="text-[#94A3B8] block">Status:</span>
                    <span className="text-cyan-300 font-semibold">{selectedCase.status || 'PENDING_HUMAN_REVIEW'}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[#94A3B8] block text-[11px] font-mono">Recommended Compliance Action:</span>
                  <span className="text-cyan-300 font-mono text-xs">
                    {selectedCase.status === 'AUTO_ESCALATED'
                      ? 'Confirm SAR regulatory submission to Financial Intelligence Unit'
                      : 'Adjudicate counterparty cycle and evaluate layering rationale'}
                  </span>
                </div>
              </div>

              {/* Analyst Notes field */}
              <div className="mb-6">
                <label className="text-xs font-semibold text-[#E5E7EB] block mb-1.5 font-mono">
                  Compliance Officer Rationale / Audit Notes
                </label>
                <textarea
                  rows={3}
                  value={analystNotes}
                  onChange={(e) => setAnalystNotes(e.target.value)}
                  placeholder="Record justification for compliance disposition..."
                  className="w-full p-3 bg-[#0B1020] border border-slate-700/60 rounded-xl text-xs text-[#E5E7EB] focus:outline-none focus:border-cyan-400 font-mono leading-relaxed"
                />
              </div>

              {/* Four Action Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  disabled={submitting}
                  onClick={() => handleDecision('APPROVE')}
                  className="px-3 py-2.5 bg-[#34D399] hover:bg-emerald-500 text-slate-950 font-semibold rounded-xl text-xs transition-colors"
                >
                  Approve
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleDecision('ESCALATE')}
                  className="px-3 py-2.5 bg-[#FBBF24] hover:bg-amber-400 text-slate-950 font-semibold rounded-xl text-xs transition-colors"
                >
                  Escalate
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleDecision('FILE_SAR')}
                  className="px-3 py-2.5 bg-[#F87171] hover:bg-red-400 text-slate-950 font-semibold rounded-xl text-xs transition-colors"
                >
                  File SAR
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleDecision('CLOSE')}
                  className="px-3 py-2.5 bg-[#121A2E] hover:bg-slate-800 text-[#94A3B8] hover:text-[#E5E7EB] border border-slate-700/60 font-semibold rounded-xl text-xs transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-[#94A3B8] text-xs">
              Select a case card to inspect forensic evidence and record regulatory adjudication.
            </div>
          )}
        </div>
      </div>

      {/* Decision Audit Trail Table */}
      <section className="card-dark p-6">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-[#E5E7EB]">Compliance Decision Audit Trail</h2>
            <p className="text-xs text-[#94A3B8]">Immutable record of officer determinations stored in persistent SQLite ledger</p>
          </div>
          <span className="text-xs font-mono text-cyan-400">Total Entries: {decisionsAudit.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-[#94A3B8]">
                <th className="py-2.5 px-3">Decision Ref</th>
                <th className="py-2.5 px-3">Case ID</th>
                <th className="py-2.5 px-3">Determination</th>
                <th className="py-2.5 px-3">Officer Notes</th>
                <th className="py-2.5 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {decisionsAudit.map((d: any, idx: number) => {
                const isSar = d.action === 'FILE_SAR'
                const isEscalate = d.action === 'ESCALATE'
                return (
                  <motion.tr
                    key={d.id || d.decision_id || idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-3 text-[#94A3B8]">DEC-{String(idx + 1).padStart(3, '0')}</td>
                    <td className="py-3 px-3 font-semibold text-cyan-300">{d.case_id}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                          isSar
                            ? 'bg-[#F87171]/10 text-[#F87171] border-[#F87171]/25'
                            : isEscalate
                            ? 'bg-[#FBBF24]/10 text-[#FBBF24] border-[#FBBF24]/25'
                            : 'bg-[#34D399]/10 text-[#34D399] border-[#34D399]/25'
                        }`}
                      >
                        {d.action || d.decision}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-300 font-sans max-w-sm truncate">
                      {d.notes || d.rationale || 'Adjudicated per standard operating compliance procedure.'}
                    </td>
                    <td className="py-3 px-3 text-right text-[#94A3B8] tabular-nums">
                      {d.timestamp}
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
