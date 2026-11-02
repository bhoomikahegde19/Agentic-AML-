import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  FileText,
  Download,
  Shield,
  AlertTriangle,
  Scale,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Activity,
  Layers,
  ArrowLeft,
} from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'
import { RiskGauge } from '../components/RiskGauge'

export const CaseFilePage: React.FC = () => {
  const { caseId: paramCaseId } = useParams<{ caseId?: string }>()
  const { selectedCaseId, activeDossier, fetchCaseDossier } = useAmlStore()
  const [activeCitation, setActiveCitation] = useState<any | null>(null)

  const currentCaseId = paramCaseId || selectedCaseId || 'CASE_0001'

  useEffect(() => {
    fetchCaseDossier(currentCaseId)
  }, [currentCaseId])

  if (!activeDossier) {
    return (
      <div className="max-w-4xl mx-auto px-6 pt-32 text-center text-slate-400 font-mono">
        Loading case dossier {currentCaseId}...
      </div>
    )
  }

  const d = activeDossier
  const statusColor =
    d.status === 'AUTO_ESCALATED'
      ? 'bg-red-500/20 text-red-300 border-red-500/40'
      : d.status === 'PENDING_HUMAN_REVIEW'
      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'

  return (
    <div className="max-w-5xl mx-auto px-6 pt-24 pb-24">
      {/* Back link */}
      <Link
        to={`/investigate/${currentCaseId}`}
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-300 font-mono mb-6 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Interactive Graph Console</span>
      </Link>

      {/* Dossier Header Card */}
      <div className="glass-panel p-8 rounded-3xl border border-white/10 mb-10 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                CONFIDENTIAL DOSSIER
              </span>
              <span className={`font-mono text-xs px-2.5 py-0.5 rounded-full border font-bold ${statusColor}`}>
                {d.status}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
              {d.case_id}
            </h1>

            <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
              {d.risk_reasoning}
            </p>

            <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400 pt-2">
              <div>
                Total Volume: <strong className="text-white">${d.total_amount_usd.toLocaleString()} USD</strong>
              </div>
              <div>
                Entities: <strong className="text-white">{d.accounts_involved.length}</strong>
              </div>
              <div>
                Time Window: <strong className="text-white">{d.time_span_hours} Hours</strong>
              </div>
            </div>
          </div>

          {/* Risk Gauge */}
          <div className="flex flex-col items-center">
            <RiskGauge score={d.risk_score} level={d.risk_level} size={150} />
            <div className="text-[11px] font-mono text-slate-400 mt-2">
              Composite Confidence: {(d.composite_confidence * 100).toFixed(0)}%
            </div>
          </div>
        </div>

        {/* Action button */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-slate-400 font-mono">
            Routing Rationale: <span className="text-slate-200">{d.routing_reason}</span>
          </div>

          <a
            href={`/api/report/${d.case_id}.pdf`}
            download
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download Official PDF SAR Report</span>
          </a>
        </div>
      </div>

      {/* Matched Typologies & Regulatory Citations */}
      <section className="mb-10">
        <h2 className="text-base font-bold text-white uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
          <Scale className="w-4 h-4 text-cyan-400" />
          <span>1. Identified Typologies & Regulatory RAG Citations</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {d.matched_typologies.map((typ: string) => (
            <div key={typ} className="glass-panel p-4 rounded-xl border border-white/10 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 font-bold font-mono text-xs">
                AML
              </div>
              <div>
                <div className="text-xs font-bold text-white font-mono">{typ}</div>
                <div className="text-[10px] text-slate-400">Statutory Violation Flag</div>
              </div>
            </div>
          ))}
        </div>

        {/* Regulatory Citations Cards */}
        <div className="glass-panel p-5 rounded-2xl border border-white/10">
          <div className="text-xs font-mono font-bold text-cyan-300 mb-3 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Curated Knowledge Base Citations (RAG Retrieval)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
            {d.rag_citations?.map((c: any) => (
              <div
                key={c.chunk_id}
                onClick={() => setActiveCitation(c)}
                className="p-3 rounded-xl bg-black/40 border border-white/5 hover:border-cyan-500/40 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>{c.chunk_id}</span>
                  <span className="text-cyan-400">{(c.relevance_score * 100).toFixed(0)}% Match</span>
                </div>
                <div className="font-bold text-white text-xs mb-1 truncate">{c.title}</div>
                <p className="text-slate-400 text-[11px] line-clamp-3 leading-relaxed">{c.snippet}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Forensic Evidence Ledger */}
      <section className="mb-10">
        <h2 className="text-base font-bold text-white uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-teal-400" />
          <span>2. Forensic Evidence List (Deterministic Grounding)</span>
        </h2>

        <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
          <table className="w-full text-xs text-left font-mono">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 bg-black/30">
                <th className="py-2.5 px-4">Evidence ID</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Reference</th>
                <th className="py-2.5 px-4">Forensic Finding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {d.evidence_items?.map((ev: any) => (
                <tr key={ev.evidence_id} className="hover:bg-white/5">
                  <td className="py-2.5 px-4 font-bold text-cyan-300">{ev.evidence_id}</td>
                  <td className="py-2.5 px-4 text-[11px] text-slate-400">{ev.type}</td>
                  <td className="py-2.5 px-4 font-bold text-white">{ev.reference}</td>
                  <td className="py-2.5 px-4 text-slate-300">{ev.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Official SAR Narrative Section */}
      <section className="mb-10">
        <h2 className="text-base font-bold text-white uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4 text-amber-400" />
          <span>3. Official Regulatory SAR Narrative</span>
        </h2>

        <div className="glass-panel p-6 rounded-2xl border border-white/10 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed bg-[#060a14]">
          {d.sar_narrative}
        </div>
      </section>

      {/* Modal for citation detail */}
      {activeCitation && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel-glow max-w-lg w-full p-6 rounded-2xl border border-cyan-500/40">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-mono text-cyan-400">{activeCitation.chunk_id}</span>
                <h3 className="text-base font-bold text-white mt-1">{activeCitation.title}</h3>
                <span className="text-xs font-mono text-slate-400">Source: {activeCitation.source_doc}</span>
              </div>
              <button
                onClick={() => setActiveCitation(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
            <div className="p-4 rounded-xl bg-black/50 border border-white/5 text-xs text-slate-300 font-mono leading-relaxed max-h-72 overflow-y-auto mb-4">
              {activeCitation.snippet}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Relevance Confidence: {(activeCitation.relevance_score * 100).toFixed(1)}% | Retrieved via vector cosine similarity.
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
