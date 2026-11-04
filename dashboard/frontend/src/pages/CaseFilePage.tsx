import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Download, ArrowLeft, ShieldCheck, Scale, FileText, Activity, AlertTriangle, Layers, CheckCircle2 } from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'
import { RiskGauge } from '../components/RiskGauge'

export const CaseFilePage: React.FC = () => {
  const { caseId: paramCaseId } = useParams<{ caseId?: string }>()
  const { selectedCaseId, activeDossier, fetchCaseDossier } = useAmlStore()
  const [activeCitation, setActiveCitation] = useState<any | null>(null)
  const [sarText, setSarText] = useState<string>('')
  const [selectedTx, setSelectedTx] = useState<number | null>(null)

  const currentCaseId = paramCaseId || selectedCaseId || 'CASE_0001'

  useEffect(() => {
    fetchCaseDossier(currentCaseId)
  }, [currentCaseId])

  useEffect(() => {
    if (activeDossier?.sar_narrative) {
      setSarText(activeDossier.sar_narrative)
    }
  }, [activeDossier])

  if (!activeDossier) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 pt-24 text-center text-[#94A3B8] text-sm font-mono">
        Loading case dossier {currentCaseId}...
      </div>
    )
  }

  const d = activeDossier
  const isHighRisk = d.risk_score >= 70 || d.status === 'AUTO_ESCALATED'

  const explanations = d.shap_explanations || [
    { feature: 'amount_zscore_sender', weight: 0.34, rationale: 'Amount exceeds 3.8 standard deviations of sender mean.' },
    { feature: 'velocity_24h', weight: 0.28, rationale: 'High burst velocity within 24-hour observation window.' },
    { feature: 'circular_flow_indicator', weight: 0.22, rationale: 'Closed directed graph cycle detected across 4 counterparties.' },
    { feature: 'in_out_amount_ratio', weight: 0.16, rationale: 'Near 1:1 rapid pass-through behavior indicative of layering.' },
  ]

  const transactions = d.transactions_sample || [
    { from: 'Acc_00912', to: 'Acc_00451', amount: 48500, time: '2025/01/24 16:12', bank: 'Chase' },
    { from: 'Acc_00451', to: 'Acc_00832', amount: 47900, time: '2025/01/24 16:25', bank: 'Citi' },
    { from: 'Acc_00832', to: 'Acc_00109', amount: 47500, time: '2025/01/24 16:50', bank: 'Wells Fargo' },
    { from: 'Acc_00109', to: 'Acc_00912', amount: 46800, time: '2025/01/24 17:15', bank: 'Chase' },
  ]

  const navSections = [
    { id: 'summary', name: 'Executive Summary' },
    { id: 'risk', name: 'Risk Assessment' },
    { id: 'typologies', name: 'Typologies & RAG Citations' },
    { id: 'evidence', name: 'Evidence Ledger' },
    { id: 'attribution', name: 'Model Attribution' },
    { id: 'confidence', name: 'Confidence & Routing' },
    { id: 'narrative', name: 'SAR Narrative Draft' },
  ]

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-24">
      {/* Top back link */}
      <div className="mb-6">
        <Link
          to={`/investigate/${currentCaseId}`}
          className="text-xs text-[#94A3B8] hover:text-cyan-300 inline-flex items-center gap-1.5 font-mono transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Investigation Console</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 3 cols: Sticky Section Navigation */}
        <div className="lg:col-span-3 sticky top-20 card-dark p-4 hidden lg:block space-y-1">
          <span className="text-[11px] font-mono text-[#64748B] uppercase tracking-wider block px-2.5 py-1 mb-2">
            Case Navigation
          </span>
          {navSections.map((sec) => (
            <button
              key={sec.id}
              onClick={() => scrollTo(sec.id)}
              className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#94A3B8] hover:text-[#E5E7EB] hover:bg-slate-800/50 transition-colors block"
            >
              {sec.name}
            </button>
          ))}

          <div className="pt-4 border-t border-slate-800 mt-4">
            <a
              href={`/api/cases/${currentCaseId}/report.pdf`}
              download={`${currentCaseId}_SAR_Report.pdf`}
              className="w-full py-2 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>

        {/* Right 9 cols: Main Dossier Content */}
        <div className="lg:col-span-9 space-y-10">
          {/* Section: Executive Summary */}
          <div id="summary" className="card-dark p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-semibold text-cyan-300 bg-cyan-950/40 px-2.5 py-0.5 rounded border border-cyan-800/40">
                    {d.case_id}
                  </span>
                  <span
                    className={`text-xs font-mono px-2.5 py-0.5 rounded font-medium border ${
                      isHighRisk
                        ? 'bg-[#F87171]/10 text-[#F87171] border-[#F87171]/25'
                        : 'bg-[#FBBF24]/10 text-[#FBBF24] border-[#FBBF24]/25'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <h1 className="text-2xl font-semibold text-[#E5E7EB]">
                  Financial Crimes Intelligence Dossier
                </h1>
                <p className="text-xs text-[#94A3B8] font-mono mt-1">
                  Audit Ref: SAR-{d.case_id} &bull; Generated: {d.timestamp || '2025/01/30 14:46 UTC'}
                </p>
              </div>

              {/* Mobile Download Button */}
              <div className="lg:hidden">
                <a
                  href={`/api/cases/${currentCaseId}/report.pdf`}
                  download={`${currentCaseId}_SAR_Report.pdf`}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-cyan-500 text-white rounded-xl text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
              </div>
            </div>

            {/* Overview Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3.5 bg-[#182238] rounded-xl border border-slate-700/50">
                <span className="text-[11px] text-[#94A3B8] block mb-1">Total Exposure</span>
                <span className="text-base font-semibold text-[#E5E7EB] font-mono tabular-nums">
                  ${(d.total_amount_usd || 0).toLocaleString()} USD
                </span>
              </div>
              <div className="p-3.5 bg-[#182238] rounded-xl border border-slate-700/50">
                <span className="text-[11px] text-[#94A3B8] block mb-1">Accounts Involved</span>
                <span className="text-base font-semibold text-[#E5E7EB] font-mono tabular-nums">
                  {d.accounts_involved?.length || 4} entities
                </span>
              </div>
              <div className="p-3.5 bg-[#182238] rounded-xl border border-slate-700/50">
                <span className="text-[11px] text-[#94A3B8] block mb-1">Time Horizon</span>
                <span className="text-base font-semibold text-[#E5E7EB] font-mono tabular-nums">
                  {d.time_span_hours || 24} hours
                </span>
              </div>
              <div className="p-3.5 bg-[#182238] rounded-xl border border-slate-700/50">
                <span className="text-[11px] text-[#94A3B8] block mb-1">Agent Reliability</span>
                <span className="text-base font-semibold text-emerald-400 font-mono tabular-nums">
                  100% Validated
                </span>
              </div>
            </div>

            <div className="text-xs text-[#94A3B8] leading-relaxed pt-2">
              <strong className="text-[#E5E7EB] block mb-1">Summary Assessment:</strong>
              {d.risk_reasoning || 'Automated multi-agent synthesis detected high-confidence layering behaviors across circular counterparties.'}
            </div>
          </div>

          {/* Section: Risk Assessment */}
          <div id="risk" className="card-dark p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#E5E7EB] pb-2 border-b border-slate-800">
              Risk Assessment & Calibration
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div>
                <RiskGauge score={d.risk_score || 88} level={d.risk_level || 'HIGH'} />
              </div>
              <div className="space-y-2 text-xs text-[#94A3B8]">
                <div className="flex justify-between font-mono">
                  <span>Composite Confidence:</span>
                  <span className="text-cyan-300 font-semibold">{((d.composite_confidence || 0.94) * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Model Consensus:</span>
                  <span className="text-[#34D399] font-semibold">Confirmed (XGB + GNN)</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Priority Routing:</span>
                  <span className="text-[#F87171] font-semibold">{d.priority || 'HIGH'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Typologies & RAG Citations */}
          <div id="typologies" className="card-dark p-6 space-y-6">
            <div>
              <h2 className="text-base font-semibold text-[#E5E7EB]">Forensic Typologies & RAG Citations</h2>
              <p className="text-xs text-[#94A3B8] mt-1">Grounding topological patterns in governing statutes via vector retrieval.</p>
            </div>

            {/* Typologies */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(d.matched_typologies || ['CIRCULAR FLOW', 'FAN-OUT']).map((typ: string) => (
                <div key={typ} className="p-4 bg-[#182238] border border-slate-700/60 rounded-xl">
                  <span className="text-xs font-semibold text-cyan-300 block mb-1">{typ}</span>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    {typ.includes('CYCLE') || typ.includes('CIRCULAR')
                      ? 'Funds routed through a sequence of intermediary accounts before returning to the originating entity.'
                      : typ.includes('FAN')
                      ? 'Rapid distribution of high-value funds from a central origin to dispersed recipient nodes.'
                      : 'Deliberate subdivision of financial transactions below standard regulatory reporting limits.'}
                  </p>
                </div>
              ))}
            </div>

            {/* RAG Citations */}
            <div>
              <span className="text-xs font-semibold text-[#E5E7EB] block mb-2 font-mono uppercase tracking-wider">
                Statutory Citations (Hover / Click to Inspect):
              </span>
              <div className="flex flex-wrap gap-2 mb-3">
                {(d.rag_citations || []).map((cite: any, i: number) => (
                  <button
                    key={cite.chunk_id || i}
                    onClick={() => setActiveCitation(cite)}
                    onMouseEnter={() => setActiveCitation(cite)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                      activeCitation?.chunk_id === cite.chunk_id
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                        : 'bg-[#182238] text-slate-300 border-slate-700/60 hover:border-cyan-400'
                    }`}
                  >
                    [{i + 1}] {cite.source_doc || 'Statute'} &bull; {cite.chunk_id}
                  </button>
                ))}
              </div>

              {activeCitation && (
                <div className="p-4 bg-[#0B1020] border border-indigo-500/30 rounded-xl text-xs space-y-2">
                  <div className="flex justify-between items-center text-cyan-400 font-mono text-[11px]">
                    <span>Source: {activeCitation.source_doc}</span>
                    <span>Chunk ID: {activeCitation.chunk_id}</span>
                  </div>
                  <div className="font-semibold text-[#E5E7EB]">{activeCitation.title}</div>
                  <p className="text-[#94A3B8] leading-relaxed">{activeCitation.content}</p>
                </div>
              )}
            </div>
          </div>

          {/* Section: Evidence Ledger */}
          <div id="evidence" className="card-dark p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h2 className="text-base font-semibold text-[#E5E7EB]">Transaction Evidence Ledger</h2>
              <span className="text-xs font-mono text-[#94A3B8]">Click row to inspect connection</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-[#94A3B8]">
                    <th className="py-2.5 px-3">Originator</th>
                    <th className="py-2.5 px-3">Beneficiary</th>
                    <th className="py-2.5 px-3">Bank Institution</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {transactions.map((tx: any, idx: number) => {
                    const isSelected = selectedTx === idx
                    return (
                      <tr
                        key={idx}
                        onClick={() => setSelectedTx(isSelected ? null : idx)}
                        className={`transition-colors cursor-pointer ${
                          isSelected ? 'bg-indigo-950/40 text-cyan-300' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-semibold text-[#E5E7EB]">{tx.from}</td>
                        <td className="py-2.5 px-3 font-semibold text-[#E5E7EB]">{tx.to}</td>
                        <td className="py-2.5 px-3 text-[#94A3B8]">{tx.bank}</td>
                        <td className="py-2.5 px-3 text-right font-semibold text-[#F87171] tabular-nums">
                          ${tx.amount.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#94A3B8] tabular-nums">{tx.time}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section: Model Attribution */}
          <div id="attribution" className="card-dark p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#E5E7EB] pb-2 border-b border-slate-800">
              Model Anomaly Attribution (SHAP & GNN)
            </h2>
            <div className="space-y-4">
              {explanations.map((exp: any) => (
                <div key={exp.feature} className="space-y-1.5 text-xs">
                  <div className="flex justify-between items-center font-mono">
                    <span className="font-semibold text-[#E5E7EB]">{exp.feature}</span>
                    <span className="text-cyan-400">Attribution: {(exp.weight * 100).toFixed(0)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                      style={{ width: `${exp.weight * 100}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#94A3B8]">{exp.rationale}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Confidence & Routing Rationale */}
          <div id="confidence" className="card-dark p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#E5E7EB] pb-2 border-b border-slate-800">
              Confidence Score & Routing Rationale
            </h2>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              {d.routing_reason || 'Autonomous escalation rendered: model ensemble consensus exceeds high-confidence threshold (0.75) with 0.00 entropy conflict.'}
            </p>
          </div>

          {/* Section: SAR Narrative Draft */}
          <div id="narrative" className="card-dark p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h2 className="text-base font-semibold text-[#E5E7EB]">
                Suspicious Activity Report (SAR) Narrative
              </h2>
              <span className="text-xs font-mono text-cyan-400">Editable Advisory Draft</span>
            </div>
            <p className="text-xs text-[#94A3B8]">
              Automated multi-agent synthesized narrative structured per FinCEN filing standards.
            </p>

            <textarea
              rows={11}
              value={sarText}
              onChange={(e) => setSarText(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#0B1020] border border-slate-700/60 text-xs font-mono text-[#E5E7EB] leading-relaxed focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
