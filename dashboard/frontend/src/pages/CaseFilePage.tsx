import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronRight, Download, RefreshCw } from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'
import { NetworkGraphViewer } from '../components/NetworkGraphViewer'
import {
  NOT_AVAILABLE,
  formatCurrency,
  formatEvidenceType,
  formatFeatureName,
  formatHours,
  formatNumber,
  formatRiskLevel,
  formatScore,
  formatStatus,
  formatTypology,
  getTypologyDescription,
  riskBadgeClass,
  statusBadgeClass,
} from '../utils/format'

const DECISION_OPTIONS = [
  { value: 'ESCALATE', label: 'Escalate', style: 'bg-amber-500 hover:bg-amber-400 text-slate-950' },
  { value: 'FILE_SAR', label: 'File SAR', style: 'bg-red-500 hover:bg-red-400 text-white' },
  { value: 'CLOSE', label: 'Close', style: 'bg-[#1E293B] hover:bg-[#273449] text-[#E5E7EB] border border-[#334155]' },
] as const

export const CaseFilePage: React.FC = () => {
  const { caseId } = useParams<{ caseId: string }>()
  const {
    activeDossier,
    caseLoading,
    caseError,
    graphData,
    graphError,
    fetchCaseDossier,
    fetchGraph,
    fetchAlerts,
    submitDecision,
  } = useAmlStore()

  const [openAgentKey, setOpenAgentKey] = useState<string | null>(null)
  const [sarOpen, setSarOpen] = useState(false)

  // Re-run investigation state
  const [confirmRerun, setConfirmRerun] = useState(false)
  const [isRerunning, setIsRerunning] = useState(false)
  const [runningAgent, setRunningAgent] = useState<string | null>(null)
  const [rerunError, setRerunError] = useState<string | null>(null)
  const eventSourceRef = useRef<EventSource | null>(null)

  // Decision state
  const [notes, setNotes] = useState('')
  const [pendingDecision, setPendingDecision] = useState<{ value: string; label: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [decisionMessage, setDecisionMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (!caseId) return
    setOpenAgentKey(null)
    setSarOpen(false)
    setConfirmRerun(false)
    setRerunError(null)
    setPendingDecision(null)
    setDecisionMessage(null)
    setNotes('')
    fetchCaseDossier(caseId)
    fetchGraph(caseId)

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
        eventSourceRef.current = null
      }
    }
  }, [caseId, fetchCaseDossier, fetchGraph])

  const agentEntries = useMemo(() => {
    const map = activeDossier?.agent_findings
    if (!map || typeof map !== 'object') return []
    return Object.entries(map)
  }, [activeDossier])

  const suspiciousLinks = useMemo(() => {
    return (graphData?.links || []).filter((l) => l.is_suspicious)
  }, [graphData])

  const shapReasons = useMemo(() => {
    const items = activeDossier?.shap_reasons
    if (!Array.isArray(items)) return []
    return [...items].sort((a, b) => (b.importance || 0) - (a.importance || 0))
  }, [activeDossier])

  const maxShapImportance = useMemo(() => {
    return shapReasons.reduce((max, item) => Math.max(max, Math.abs(item.importance || 0)), 0)
  }, [shapReasons])

  const startRerunInvestigation = () => {
    if (!caseId || isRerunning) return
    setConfirmRerun(false)
    setRerunError(null)
    setIsRerunning(true)
    setRunningAgent('Starting investigation...')

    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    const evtSource = new EventSource(`/api/investigate/${encodeURIComponent(caseId)}`)
    eventSourceRef.current = evtSource

    evtSource.addEventListener('status', (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data)
        if (data?.message) setRunningAgent(data.message)
      } catch {
        // ignore malformed status payload
      }
    })

    evtSource.addEventListener('agent_start', (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data)
        if (data?.agent) setRunningAgent(`Running: ${data.agent}`)
      } catch {
        // ignore malformed agent payload
      }
    })

    evtSource.addEventListener('complete', () => {
      evtSource.close()
      eventSourceRef.current = null
      setIsRerunning(false)
      setRunningAgent(null)
      fetchCaseDossier(caseId)
      fetchGraph(caseId)
      fetchAlerts()
    })

    evtSource.onerror = () => {
      evtSource.close()
      eventSourceRef.current = null
      setIsRerunning(false)
      setRunningAgent(null)
      setRerunError('Investigation stream failed. Please try again.')
    }
  }

  const handleConfirmDecision = async () => {
    if (!caseId || !pendingDecision) return
    setSubmitting(true)
    setDecisionMessage(null)
    const result = await submitDecision(caseId, pendingDecision.value, notes)
    setSubmitting(false)
    if (result.ok) {
      setDecisionMessage({
        kind: 'success',
        text: `Saved decision "${pendingDecision.label}" for ${caseId}.`,
      })
      setNotes('')
      setPendingDecision(null)
    } else {
      setDecisionMessage({
        kind: 'error',
        text: result.error || 'Failed to save decision.',
      })
    }
  }

  if (!caseId) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <div className="card p-6 text-sm text-[#94A3B8]">Case ID is missing.</div>
      </div>
    )
  }

  if (caseLoading && !activeDossier) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <div className="card p-6 text-sm text-[#94A3B8]">Loading case {caseId}...</div>
      </div>
    )
  }

  if (caseError) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-[#94A3B8] hover:text-[#F3F4F6]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to alerts</span>
        </Link>
        <div className="card p-6 border-red-500/40 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-red-300">{caseError}</p>
          <button
            onClick={() => {
              fetchCaseDossier(caseId)
              fetchGraph(caseId)
            }}
            className="px-3.5 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!activeDossier) return null

  const d = activeDossier
  const typologies = Array.isArray(d.matched_typologies) ? d.matched_typologies : []
  const evidenceItems = Array.isArray(d.evidence_items) ? d.evidence_items : []
  const ragCitations = Array.isArray(d.rag_citations) ? d.rag_citations : []

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-[#94A3B8] hover:text-[#F3F4F6]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to alerts</span>
      </Link>

      {/* 1. Header */}
      <section className="card p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-mono font-semibold text-[#F3F4F6]">
                {d.case_id}
              </h1>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusBadgeClass(
                  d.status
                )}`}
              >
                {formatStatus(d.status)}
              </span>
              {d.risk_level && (
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${riskBadgeClass(
                    d.risk_level
                  )}`}
                >
                  {formatRiskLevel(d.risk_level)} risk
                </span>
              )}
            </div>
            {d.timestamp && (
              <p className="text-sm text-[#94A3B8]">Last updated: {d.timestamp}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setRerunError(null)
                setConfirmRerun(true)
              }}
              disabled={isRerunning}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#161F33] hover:bg-[#1E293B] border border-[#334155] text-sm font-medium text-[#E5E7EB] disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRerunning ? 'animate-spin' : ''}`} />
              <span>{isRerunning ? 'Running...' : 'Re-run investigation'}</span>
            </button>

            <a
              href={`/api/cases/${encodeURIComponent(d.case_id)}/report.pdf`}
              download={`SAR_REPORT_${d.case_id}.pdf`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-sm font-medium text-white"
            >
              <Download className="w-4 h-4" />
              <span>Download report</span>
            </a>
          </div>
        </div>

        {/* Re-run confirmation */}
        {confirmRerun && (
          <div className="p-4 rounded-lg border border-amber-500/40 bg-amber-500/10 space-y-3">
            <p className="text-sm text-amber-200">
              Re-running the investigation will overwrite this saved case, including any recorded human decision. Continue?
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={startRerunInvestigation}
                className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-medium"
              >
                Yes, re-run investigation
              </button>
              <button
                onClick={() => setConfirmRerun(false)}
                className="px-3.5 py-1.5 rounded-lg border border-[#334155] text-[#E5E7EB] hover:bg-[#1E293B] text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Active re-run status */}
        {isRerunning && runningAgent && (
          <div className="p-3.5 rounded-lg border border-[#6366F1]/40 bg-[#6366F1]/10 text-sm text-[#E5E7EB]">
            {runningAgent}
          </div>
        )}

        {rerunError && (
          <div className="p-3.5 rounded-lg border border-red-500/40 bg-red-500/10 text-sm text-red-300">
            {rerunError}
          </div>
        )}

        {/* Key numbers */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-[#263147]">
          <div>
            <span className="text-sm text-[#94A3B8] block">Risk score</span>
            <span className="text-lg font-semibold text-[#F3F4F6] tabular-nums">
              {typeof d.risk_score === 'number' ? `${formatNumber(d.risk_score, 1)} / 100` : NOT_AVAILABLE}
            </span>
          </div>
          <div>
            <span className="text-sm text-[#94A3B8] block">Total amount</span>
            <span className="text-lg font-semibold text-[#F3F4F6] tabular-nums">
              {formatCurrency(d.total_amount_usd)}
            </span>
          </div>
          <div>
            <span className="text-sm text-[#94A3B8] block">Accounts</span>
            <span className="text-lg font-semibold text-[#F3F4F6] tabular-nums">
              {Array.isArray(d.accounts_involved) ? d.accounts_involved.length : NOT_AVAILABLE}
            </span>
          </div>
          <div>
            <span className="text-sm text-[#94A3B8] block">Time span</span>
            <span className="text-lg font-semibold text-[#F3F4F6] tabular-nums">
              {formatHours(d.time_span_hours)}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Why it was flagged */}
      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#F3F4F6]">Why it was flagged</h2>

        {typologies.length > 0 ? (
          <div className="space-y-3">
            {typologies.map((typ) => {
              const desc = getTypologyDescription(typ)
              return (
                <div
                  key={typ}
                  className="p-4 rounded-lg bg-[#0B1020] border border-[#263147] space-y-1"
                >
                  <p className="text-sm font-semibold text-[#F3F4F6]">
                    {formatTypology(typ)}
                  </p>
                  {desc && <p className="text-sm text-[#94A3B8]">{desc}</p>}
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-[#94A3B8]">No matched patterns recorded.</p>
        )}

        <div className="pt-2 border-t border-[#263147]">
          <p className="text-sm font-medium text-[#94A3B8] mb-1">Risk reasoning</p>
          <p className="text-sm text-[#E5E7EB] leading-relaxed">
            {d.risk_reasoning || NOT_AVAILABLE}
          </p>
        </div>
      </section>

      {/* 3. Money flow */}
      <section className="card p-6 space-y-5">
        <h2 className="text-lg font-semibold text-[#F3F4F6]">Money flow</h2>

        {graphError ? (
          <div className="p-4 rounded-lg border border-red-500/40 bg-red-500/10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-red-300">{graphError}</p>
            <button
              onClick={() => fetchGraph(caseId)}
              className="px-3 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-medium"
            >
              Retry
            </button>
          </div>
        ) : !graphData ? (
          <p className="text-sm text-[#94A3B8]">Loading transaction graph...</p>
        ) : (
          <>
            <NetworkGraphViewer
              nodes={graphData.nodes}
              links={graphData.links}
              highlightAccounts={d.accounts_involved || []}
            />

            <div className="space-y-2 pt-2">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-sm font-semibold text-[#F3F4F6]">Case transfers</h3>
                <span className="text-sm text-[#94A3B8]">One entry per account pair</span>
              </div>
              <div className="overflow-x-auto border border-[#263147] rounded-lg">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#263147] bg-[#161F33] text-[#94A3B8]">
                      <th className="py-2.5 px-4 font-medium">From</th>
                      <th className="py-2.5 px-4 font-medium">To</th>
                      <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                      <th className="py-2.5 px-4 font-medium text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263147]">
                    {suspiciousLinks.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-4 px-4 text-center text-[#94A3B8]">
                          No suspicious transfers found in the graph.
                        </td>
                      </tr>
                    ) : (
                      suspiciousLinks.map((link, idx) => (
                        <tr key={`${link.source}-${link.target}-${idx}`}>
                          <td className="py-2.5 px-4 font-mono text-[#E5E7EB] whitespace-nowrap">
                            {link.source}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-[#E5E7EB] whitespace-nowrap">
                            {link.target}
                          </td>
                          <td className="py-2.5 px-4 text-right text-[#E5E7EB] tabular-nums whitespace-nowrap">
                            {formatCurrency(link.amount)}
                          </td>
                          <td className="py-2.5 px-4 text-right text-[#94A3B8] tabular-nums whitespace-nowrap">
                            {link.timestamp || NOT_AVAILABLE}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>

      {/* 4. Agent findings */}
      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#F3F4F6]">Agent findings</h2>

        {agentEntries.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">Not available</p>
        ) : (
          <div className="divide-y divide-[#263147] border border-[#263147] rounded-lg overflow-hidden">
            {agentEntries.map(([key, finding]) => {
              const isOpen = openAgentKey === key
              const indicators = Array.isArray(finding.indicators) ? finding.indicators : []
              return (
                <div key={key} className="bg-[#0B1020]">
                  <button
                    type="button"
                    onClick={() => setOpenAgentKey(isOpen ? null : key)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#161F33]"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-medium text-[#F3F4F6]">
                      {finding.agent || key}
                    </span>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-sm text-[#94A3B8] tabular-nums">
                        Confidence: {formatScore(finding.confidence)}
                      </span>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-[#94A3B8]" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-4 py-4 border-t border-[#263147] bg-[#111827] space-y-3">
                      <p className="text-sm text-[#E5E7EB] leading-relaxed">
                        {finding.summary || NOT_AVAILABLE}
                      </p>
                      {indicators.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-[#94A3B8] mb-1.5">
                            Indicators
                          </p>
                          <ul className="list-disc list-inside space-y-1 text-sm text-[#E5E7EB]">
                            {indicators.map((ind, i) => (
                              <li key={i}>{ind}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* 5. Evidence and rules */}
      <section className="card p-6 space-y-6">
        <h2 className="text-lg font-semibold text-[#F3F4F6]">Evidence and rules</h2>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#94A3B8]">Evidence items</h3>
          {evidenceItems.length === 0 ? (
            <p className="text-sm text-[#94A3B8]">No evidence items recorded.</p>
          ) : (
            <div className="overflow-x-auto border border-[#263147] rounded-lg">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#263147] bg-[#161F33] text-[#94A3B8]">
                    <th className="py-2.5 px-4 font-medium">Type</th>
                    <th className="py-2.5 px-4 font-medium">Reference</th>
                    <th className="py-2.5 px-4 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263147]">
                  {evidenceItems.map((item, idx) => (
                    <tr key={item.evidence_id || idx}>
                      <td className="py-2.5 px-4 text-[#E5E7EB] whitespace-nowrap">
                        {formatEvidenceType(item.type)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[#E5E7EB] whitespace-nowrap">
                        {item.reference || NOT_AVAILABLE}
                      </td>
                      <td className="py-2.5 px-4 text-[#94A3B8]">
                        {item.description || NOT_AVAILABLE}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-3 pt-4 border-t border-[#263147]">
          <h3 className="text-sm font-semibold text-[#94A3B8]">Rules and references</h3>
          {ragCitations.length === 0 ? (
            <p className="text-sm text-[#94A3B8]">No references recorded.</p>
          ) : (
            <div className="space-y-3">
              {ragCitations.map((cite, idx) => (
                <div
                  key={cite.chunk_id || idx}
                  className="p-4 rounded-lg bg-[#0B1020] border border-[#263147] space-y-1.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-[#F3F4F6]">
                      {cite.title || NOT_AVAILABLE}
                    </p>
                    <span className="text-sm text-[#94A3B8]">
                      {cite.source_doc || NOT_AVAILABLE}
                    </span>
                  </div>
                  <p className="text-sm text-[#94A3B8] whitespace-pre-line">
                    {cite.snippet || NOT_AVAILABLE}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Model reasons */}
      <section className="card p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-[#F3F4F6]">Model reasons</h2>
          <p className="text-sm text-[#94A3B8]">
            Feature importance values from SHAP. Bars are scaled relative to the largest value (not percentages).
          </p>
        </div>

        {shapReasons.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">Not available</p>
        ) : (
          <div className="space-y-3">
            {shapReasons.map((item) => {
              const widthPct =
                maxShapImportance > 0
                  ? (Math.abs(item.importance || 0) / maxShapImportance) * 100
                  : 0
              return (
                <div key={item.feature} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm gap-4">
                    <span className="text-[#E5E7EB]">{formatFeatureName(item.feature)}</span>
                    <span className="text-[#94A3B8] tabular-nums">
                      {typeof item.importance === 'number'
                        ? item.importance.toFixed(4)
                        : NOT_AVAILABLE}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#0B1020] rounded-full overflow-hidden border border-[#263147]">
                    <div
                      className="h-full bg-[#6366F1] rounded-full"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* 7. Decision */}
      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#F3F4F6]">Decision</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg bg-[#0B1020] border border-[#263147]">
          <div className="md:col-span-2 space-y-1">
            <span className="text-sm text-[#94A3B8] block">Routing reason</span>
            <span className="text-sm text-[#E5E7EB]">
              {d.routing_reason || NOT_AVAILABLE}
            </span>
          </div>
          <div className="space-y-1">
            <span className="text-sm text-[#94A3B8] block">Confidence</span>
            <span className="text-sm font-semibold text-[#F3F4F6] tabular-nums">
              {formatScore(d.composite_confidence)}
            </span>
          </div>
        </div>

        {d.human_decision?.action && (
          <p className="text-sm text-[#94A3B8]">
            Current saved decision:{' '}
            <span className="text-[#F3F4F6] font-medium">
              {formatStatus(d.human_decision.action)}
            </span>
            {d.human_decision.notes ? ` — ${d.human_decision.notes}` : ''}
          </p>
        )}

        <div className="space-y-1.5">
          <label htmlFor="decision-notes" className="text-sm font-medium text-[#E5E7EB] block">
            Notes
          </label>
          <textarea
            id="decision-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes explaining your decision..."
            className="w-full p-3 rounded-lg bg-[#0B1020] border border-[#263147] text-sm text-[#E5E7EB] placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1]"
          />
        </div>

        {pendingDecision ? (
          <div className="p-4 rounded-lg border border-[#6366F1]/40 bg-[#6366F1]/10 space-y-3">
            <p className="text-sm text-[#E5E7EB]">
              Confirm saving decision{' '}
              <strong className="text-[#F3F4F6]">{pendingDecision.label}</strong>{' '}
              for <span className="font-mono">{d.case_id}</span>?
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmDecision}
                className="px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-medium disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Confirm and save'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setPendingDecision(null)}
                className="px-4 py-2 rounded-lg border border-[#334155] text-[#E5E7EB] hover:bg-[#1E293B] text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            {DECISION_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setDecisionMessage(null)
                  setPendingDecision({ value: opt.value, label: opt.label })
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${opt.style}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {decisionMessage && (
          <p
            className={`text-sm ${
              decisionMessage.kind === 'success' ? 'text-emerald-300' : 'text-red-300'
            }`}
          >
            {decisionMessage.text}
          </p>
        )}
      </section>

      {/* 8. SAR draft (collapsed by default, read-only) */}
      <section className="card overflow-hidden">
        <button
          type="button"
          onClick={() => setSarOpen((prev) => !prev)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#161F33]"
          aria-expanded={sarOpen}
        >
          <h2 className="text-lg font-semibold text-[#F3F4F6]">SAR draft</h2>
          {sarOpen ? (
            <ChevronDown className="w-4 h-4 text-[#94A3B8]" />
          ) : (
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          )}
        </button>

        {sarOpen && (
          <div className="px-6 pb-6 pt-2 border-t border-[#263147]">
            {d.sar_narrative ? (
              <pre className="p-4 rounded-lg bg-[#0B1020] border border-[#263147] text-sm text-[#E5E7EB] whitespace-pre-wrap font-sans leading-relaxed">
                {d.sar_narrative}
              </pre>
            ) : (
              <p className="text-sm text-[#94A3B8]">Not available</p>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
