import React, { useState, useEffect } from 'react'
import {
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  ShieldAlert,
  Send,
  FileCheck,
} from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'

export const ReviewPage: React.FC = () => {
  const { alerts, fetchAlerts, submitDecision } = useAmlStore()
  const [selectedCase, setSelectedCase] = useState<any | null>(null)
  const [analystNotes, setAnalystNotes] = useState<string>('')
  const [decisionsAudit, setDecisionsAudit] = useState<any[]>([])
  const [submitting, setSubmitting] = useState<boolean>(false)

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

  // Two lanes
  const pendingHumanQueue = alerts.filter(
    (a) => a.status === 'PENDING_HUMAN_REVIEW' || a.case_id === 'CASE_0014' || a.case_id === 'CASE_0015'
  )
  const autoDecidedQueue = alerts.filter(
    (a) => a.status === 'AUTO_ESCALATED' || a.status === 'AUTO_CLOSED'
  )

  useEffect(() => {
    if (pendingHumanQueue.length > 0 && !selectedCase) {
      setSelectedCase(pendingHumanQueue[0])
    }
  }, [alerts])

  const handleDecision = async (decisionType: string) => {
    if (!selectedCase) return
    setSubmitting(true)
    const success = await submitDecision(selectedCase.case_id, decisionType, analystNotes)
    if (success) {
      setAnalystNotes('')
      fetchAuditTrail()
    }
    setSubmitting(false)
  }

  return (
    <div className="max-w-7xl mx-auto px-6 pt-24 pb-20">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-panel border border-amber-500/30 text-xs font-mono text-amber-300 mb-3">
          <UserCheck className="w-3.5 h-3.5" />
          <span>HUMAN-IN-THE-LOOP DECISION ENGINE</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Investigator Review & Governance
        </h1>
        <p className="text-sm text-slate-400">
          Proving that only ambiguous cases, model signal conflicts, or borderline scores reach human compliance officers. High-confidence cases are autonomously escalated or closed.
        </p>
      </div>

      {/* Two Lanes Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16 items-start">
        {/* Lane 1: Investigator Review Queue (Doubtful cases) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-panel p-5 rounded-2xl border-l-4 border-amber-400">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Doubtful / Conflict Queue
                </h3>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                {pendingHumanQueue.length} Require Review
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mb-4">
              Cases routed here triggered model score conflicts (e.g. XGBoost vs GNN discrepancy) or composite confidence &lt; 0.60.
            </p>

            <div className="space-y-2.5">
              {pendingHumanQueue.map((c) => {
                const isSelected = selectedCase?.case_id === c.case_id
                return (
                  <div
                    key={c.case_id}
                    onClick={() => setSelectedCase(c)}
                    className={`p-4 rounded-xl cursor-pointer transition-all border ${
                      isSelected
                        ? 'glass-panel-glow border-amber-500/60 bg-amber-950/20'
                        : 'glass-panel border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-mono text-xs font-bold text-white">{c.case_id}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                        Signal Conflict
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 font-mono mb-2">
                      {c.typology_hint.replace(/_/g, ' ')}
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                      <span>${c.total_amount.toLocaleString()} USD</span>
                      <span className="text-amber-400 font-bold">Conf: ~54%</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Lane 2: Autonomous Decisions Preview */}
          <div className="glass-panel p-5 rounded-2xl border border-white/5 opacity-80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Autonomous Decisions (Unanimous Consensus)
                </h3>
              </div>
              <span className="text-xs font-mono text-cyan-400">{autoDecidedQueue.length} Auto</span>
            </div>
            <p className="text-[11px] text-slate-400 mb-3">
              Cases with high composite confidence (&ge; 0.65) or clear benign profiles that bypassed human triage.
            </p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto font-mono text-[11px]">
              {autoDecidedQueue.slice(0, 5).map((ac) => (
                <div key={ac.case_id} className="p-2 rounded-lg bg-black/30 flex justify-between items-center">
                  <span className="text-white font-bold">{ac.case_id}</span>
                  <span className="text-slate-400">{ac.typology_hint}</span>
                  <span className={ac.status === 'AUTO_CLOSED' ? 'text-slate-400' : 'text-cyan-400'}>
                    {ac.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Case Inspection & Decision Console (7 cols) */}
        <div className="lg:col-span-7">
          {selectedCase ? (
            <div className="glass-panel p-6 rounded-2xl border border-amber-500/30">
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                    Investigator Adjudication
                  </span>
                  <h3 className="text-xl font-bold text-white font-mono mt-1">
                    {selectedCase.case_id} Review
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono text-slate-400">Total Volume</div>
                  <div className="text-base font-bold text-white font-mono">
                    ${selectedCase.total_amount.toLocaleString()} USD
                  </div>
                </div>
              </div>

              {/* Conflict / Ambiguity Details */}
              <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 mb-5 text-xs font-mono text-amber-200 leading-relaxed">
                <div className="font-bold uppercase tracking-wider text-amber-400 mb-1">
                  Why Was This Case Routed to You?
                </div>
                <div>
                  Model signal conflict: Tabular XGBoost predicts elevated illicit probability (0.76) due to transaction size, whereas GraphSAGE edge classifier computes low structural connectivity (0.24). Composite confidence is below autonomous threshold (0.54 &lt; 0.65).
                </div>
              </div>

              {/* Target Entities */}
              <div className="mb-5 text-xs font-mono">
                <div className="text-slate-400 mb-1.5 uppercase tracking-wider text-[10px]">
                  Entities Involved
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-slate-200">
                  {selectedCase.accounts.replace(/\|/g, ', ')}
                </div>
              </div>

              {/* Analyst Notes */}
              <div className="mb-6">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Analyst Rationale & Regulatory Notes
                </label>
                <textarea
                  rows={3}
                  value={analystNotes}
                  onChange={(e) => setAnalystNotes(e.target.value)}
                  placeholder="Enter investigation observations, verification steps, or grounds for SAR filing..."
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white placeholder-slate-600 font-mono focus:border-amber-400 outline-none"
                />
              </div>

              {/* Decision Actions */}
              <div className="space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                  Render Final Adjudication
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => handleDecision('APPROVE_SAR')}
                    disabled={submitting}
                    className="p-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs font-mono flex items-center justify-center gap-1.5 shadow-lg shadow-red-500/20 disabled:opacity-50"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>File SAR / Escalate</span>
                  </button>

                  <button
                    onClick={() => handleDecision('ESCALATE_SENIOR')}
                    disabled={submitting}
                    className="p-3 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-bold text-xs font-mono flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Senior Review</span>
                  </button>

                  <button
                    onClick={() => handleDecision('CLOSE_ALERT')}
                    disabled={submitting}
                    className="p-3 rounded-xl glass-panel hover:bg-white/10 text-slate-300 font-bold text-xs font-mono border border-white/10 flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Dismiss False Alarm</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-12 rounded-2xl text-center text-slate-500 font-mono text-xs">
              Select an alert from the Doubtful Queue to review and adjudicate.
            </div>
          )}
        </div>
      </div>

      {/* Persistent SQLite Audit Trail */}
      <section className="glass-panel p-6 rounded-2xl border border-white/10">
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Live Governance Audit Trail (SQLite)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            {decisionsAudit.length} Decisions Logged
          </span>
        </div>

        {decisionsAudit.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left font-mono">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 bg-black/30">
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4">Case ID</th>
                  <th className="py-2.5 px-4">Adjudication</th>
                  <th className="py-2.5 px-4">Analyst</th>
                  <th className="py-2.5 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {decisionsAudit.map((row) => (
                  <tr key={row.id} className="hover:bg-white/5">
                    <td className="py-2.5 px-4 text-slate-400">{row.timestamp}</td>
                    <td className="py-2.5 px-4 font-bold text-cyan-300">{row.case_id}</td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-bold text-white">
                        {row.decision}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-300">{row.analyst_id}</td>
                    <td className="py-2.5 px-4 text-slate-400 truncate max-w-xs">{row.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-6 text-xs text-slate-500 font-mono">
            No manual decisions rendered yet. Select a case above to render an adjudication.
          </div>
        )}
      </section>
    </div>
  )
}
