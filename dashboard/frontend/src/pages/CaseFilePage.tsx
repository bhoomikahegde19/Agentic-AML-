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
  { value: 'ESCALATE', label: 'Escalate', className: 'btn-warning' },
  { value: 'FILE_SAR', label: 'File SAR', className: 'btn-danger' },
  { value: 'CLOSE', label: 'Close', className: 'btn-secondary' },
] as const

interface CollapsibleSectionProps {
  title: string
  isOpen: boolean
  onToggle: () => void
  children: React.ReactNode
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  isOpen,
  onToggle,
  children,
}) => (
  <section className="surface-card">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="w-full px-8 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
      style={{
        backgroundColor: isOpen ? 'var(--bg-surface-subtle)' : 'var(--bg-surface)',
        borderBottom: isOpen ? '1px solid var(--border)' : 'none',
      }}
    >
      <h2 className="text-xl font-semibold">{title}</h2>
      {isOpen ? (
        <ChevronDown className="w-5 h-5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
      ) : (
        <ChevronRight className="w-5 h-5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
      )}
    </button>
    {isOpen && <div className="px-8 py-6">{children}</div>}
  </section>
)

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

  // Sections 4–8 start collapsed
  const [openSections, setOpenSections] = useState({
    agents: false,
    evidence: false,
    modelReasons: false,
    decision: false,
    sar: false,
  })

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
    setOpenSections({
      agents: false,
      evidence: false,
      modelReasons: false,
      decision: false,
      sar: false,
    })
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

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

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
        <div className="surface-card p-8 text-[15px]" style={{ color: 'var(--text-secondary)' }}>
          Case ID is missing.
        </div>
      </div>
    )
  }

  if (caseLoading && !activeDossier) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <div className="surface-card p-8 text-[15px]" style={{ color: 'var(--text-secondary)' }}>
          Loading case {caseId}...
        </div>
      </div>
    )
  }

  if (caseError) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-12 space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[15px] font-medium"
          style={{ color: 'var(--accent)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to alerts</span>
        </Link>
        <div className="notice-error p-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[15px]">{caseError}</p>
          <button
            type="button"
            onClick={() => {
              fetchCaseDossier(caseId)
              fetchGraph(caseId)
            }}
            className="btn-primary px-4 py-2 text-[15px]"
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
    <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-[15px] font-medium"
        style={{ color: 'var(--accent)' }}
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to alerts</span>
      </Link>

      {/* 1. Header summary (OPEN) */}
      <section className="surface-card p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold tabular-nums">{d.case_id}</h1>
              <span
                className={`inline-block px-3 py-1 text-[13px] font-medium rounded-sm ${statusBadgeClass(
                  d.status
                )}`}
              >
                {formatStatus(d.status)}
              </span>
              {d.risk_level && (
                <span
                  className={`inline-block px-3 py-1 text-[13px] font-medium rounded-sm ${riskBadgeClass(
                    d.risk_level
                  )}`}
                >
                  {formatRiskLevel(d.risk_level)} risk
                </span>
              )}
            </div>
            {d.timestamp && (
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                Last updated: {d.timestamp}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setRerunError(null)
                setConfirmRerun(true)
              }}
              disabled={isRerunning}
              className="btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-[15px]"
            >
              <RefreshCw className={`w-4 h-4 ${isRerunning ? 'animate-spin' : ''}`} />
              <span>{isRerunning ? 'Running...' : 'Re-run investigation'}</span>
            </button>

            <a
              href={`/api/cases/${encodeURIComponent(d.case_id)}/report.pdf`}
              download={`SAR_REPORT_${d.case_id}.pdf`}
              className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-[15px]"
            >
              <Download className="w-4 h-4" />
              <span>Download report</span>
            </a>
          </div>
        </div>

        {confirmRerun && (
          <div className="notice-warning p-5 space-y-3">
            <p className="text-[15px]">
              Re-running the investigation will overwrite this saved case, including any recorded human decision. Continue?
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={startRerunInvestigation}
                className="btn-warning px-4 py-2 text-[15px]"
              >
                Yes, re-run investigation
              </button>
              <button
                type="button"
                onClick={() => setConfirmRerun(false)}
                className="btn-secondary px-4 py-2 text-[15px]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {isRerunning && runningAgent && (
          <div className="notice-warning p-4 text-[15px]">{runningAgent}</div>
        )}

        {rerunError && (
          <div className="notice-error p-4 text-[15px]">{rerunError}</div>
        )}

        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div>
            <span className="text-[14px] block mb-1" style={{ color: 'var(--text-secondary)' }}>
              Risk score
            </span>
            <span className="text-xl font-semibold tabular-nums">
              {typeof d.risk_score === 'number'
                ? `${formatNumber(d.risk_score, 1)} / 100`
                : NOT_AVAILABLE}
            </span>
          </div>
          <div>
            <span className="text-[14px] block mb-1" style={{ color: 'var(--text-secondary)' }}>
              Total amount
            </span>
            <span className="text-xl font-semibold tabular-nums">
              {formatCurrency(d.total_amount_usd)}
            </span>
          </div>
          <div>
            <span className="text-[14px] block mb-1" style={{ color: 'var(--text-secondary)' }}>
              Accounts
            </span>
            <span className="text-xl font-semibold tabular-nums">
              {Array.isArray(d.accounts_involved) ? d.accounts_involved.length : NOT_AVAILABLE}
            </span>
          </div>
          <div>
            <span className="text-[14px] block mb-1" style={{ color: 'var(--text-secondary)' }}>
              Time span
            </span>
            <span className="text-xl font-semibold tabular-nums">
              {formatHours(d.time_span_hours)}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Why it was flagged (OPEN) */}
      <section className="surface-card p-8 space-y-5">
        <h2 className="text-xl font-semibold">Why it was flagged</h2>

        {typologies.length > 0 ? (
          <div className="space-y-3">
            {typologies.map((typ) => {
              const desc = getTypologyDescription(typ)
              return (
                <div
                  key={typ}
                  className="p-5 space-y-1"
                  style={{
                    backgroundColor: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <p className="text-[16px] font-semibold">{formatTypology(typ)}</p>
                  {desc && (
                    <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                      {desc}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
            No matched patterns recorded.
          </p>
        )}

        <div className="pt-4" style={{ borderTop: '1px solid var(--border)' }}>
          <p
            className="text-[14px] font-medium mb-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            Risk reasoning
          </p>
          <p className="text-[15px] leading-relaxed">
            {d.risk_reasoning || NOT_AVAILABLE}
          </p>
        </div>
      </section>

      {/* 3. Money flow (OPEN) */}
      <section className="surface-card p-8 space-y-6">
        <h2 className="text-xl font-semibold">Money flow</h2>

        {graphError ? (
          <div className="notice-error p-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[15px]">{graphError}</p>
            <button
              type="button"
              onClick={() => fetchGraph(caseId)}
              className="btn-primary px-4 py-2 text-[15px]"
            >
              Retry
            </button>
          </div>
        ) : !graphData ? (
          <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
            Loading transaction graph...
          </p>
        ) : (
          <>
            <NetworkGraphViewer
              nodes={graphData.nodes}
              links={graphData.links}
              highlightAccounts={d.accounts_involved || []}
            />

            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[17px] font-semibold">Case transfers</h3>
                <span className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                  One entry per account pair
                </span>
              </div>
              <div
                className="overflow-x-auto"
                style={{ border: '1px solid var(--border)' }}
              >
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>From</th>
                      <th>To</th>
                      <th className="text-right">Amount</th>
                      <th className="text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suspiciousLinks.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ color: 'var(--text-secondary)' }}>
                          No suspicious transfers found in the graph.
                        </td>
                      </tr>
                    ) : (
                      suspiciousLinks.map((link, idx) => (
                        <tr key={`${link.source}-${link.target}-${idx}`}>
                          <td className="font-medium whitespace-nowrap">{link.source}</td>
                          <td className="font-medium whitespace-nowrap">{link.target}</td>
                          <td className="text-right tabular-nums whitespace-nowrap">
                            {formatCurrency(link.amount)}
                          </td>
                          <td
                            className="text-right tabular-nums whitespace-nowrap"
                            style={{ color: 'var(--text-secondary)' }}
                          >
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

      {/* 4. Agent findings (COLLAPSED) */}
      <CollapsibleSection
        title="Agent findings"
        isOpen={openSections.agents}
        onToggle={() => toggleSection('agents')}
      >
        {agentEntries.length === 0 ? (
          <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
            Not available
          </p>
        ) : (
          <div className="space-y-4">
            {agentEntries.map(([key, finding]) => {
              const indicators = Array.isArray(finding.indicators) ? finding.indicators : []
              return (
                <div
                  key={key}
                  className="p-5 space-y-2.5"
                  style={{
                    backgroundColor: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[16px] font-semibold">
                      {finding.agent || key}
                    </h3>
                    <span
                      className="text-[14px] tabular-nums"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Confidence: {formatScore(finding.confidence)}
                    </span>
                  </div>
                  <p className="text-[15px] leading-relaxed">
                    {finding.summary || NOT_AVAILABLE}
                  </p>
                  {indicators.length > 0 && (
                    <ul
                      className="list-disc list-inside space-y-1 text-[15px] pt-1"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {indicators.map((ind, i) => (
                        <li key={i}>{ind}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </CollapsibleSection>

      {/* 5. Evidence and rules (COLLAPSED) */}
      <CollapsibleSection
        title="Evidence and rules"
        isOpen={openSections.evidence}
        onToggle={() => toggleSection('evidence')}
      >
        <div className="space-y-8">
          <div className="space-y-3">
            <h3 className="text-[17px] font-semibold">Evidence items</h3>
            {evidenceItems.length === 0 ? (
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                No evidence items recorded.
              </p>
            ) : (
              <div
                className="overflow-x-auto"
                style={{ border: '1px solid var(--border)' }}
              >
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Reference</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {evidenceItems.map((item, idx) => (
                      <tr key={item.evidence_id || idx}>
                        <td className="whitespace-nowrap">
                          {formatEvidenceType(item.type)}
                        </td>
                        <td className="font-medium whitespace-nowrap">
                          {item.reference || NOT_AVAILABLE}
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>
                          {item.description || NOT_AVAILABLE}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div
            className="space-y-3 pt-6"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <h3 className="text-[17px] font-semibold">Rules and references</h3>
            {ragCitations.length === 0 ? (
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                No references recorded.
              </p>
            ) : (
              <div className="space-y-3">
                {ragCitations.map((cite, idx) => (
                  <div
                    key={cite.chunk_id || idx}
                    className="p-5 space-y-1.5"
                    style={{
                      backgroundColor: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-[16px] font-semibold">
                        {cite.title || NOT_AVAILABLE}
                      </p>
                      <span
                        className="text-[14px]"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {cite.source_doc || NOT_AVAILABLE}
                      </span>
                    </div>
                    <p
                      className="text-[15px] whitespace-pre-line leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {cite.snippet || NOT_AVAILABLE}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CollapsibleSection>

      {/* 6. Model reasons (COLLAPSED) */}
      <CollapsibleSection
        title="Model reasons"
        isOpen={openSections.modelReasons}
        onToggle={() => toggleSection('modelReasons')}
      >
        <div className="space-y-5">
          <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
            Feature importance values from SHAP. Bars are scaled relative to the largest value (not percentages).
          </p>

          {shapReasons.length === 0 ? (
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              Not available
            </p>
          ) : (
            <div className="space-y-4">
              {shapReasons.map((item) => {
                const widthPct =
                  maxShapImportance > 0
                    ? (Math.abs(item.importance || 0) / maxShapImportance) * 100
                    : 0
                return (
                  <div key={item.feature} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[15px] gap-4">
                      <span className="font-medium">{formatFeatureName(item.feature)}</span>
                      <span
                        className="tabular-nums"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {typeof item.importance === 'number'
                          ? item.importance.toFixed(4)
                          : NOT_AVAILABLE}
                      </span>
                    </div>
                    <div
                      className="w-full h-2.5 overflow-hidden"
                      style={{
                        backgroundColor: 'var(--bg-surface-subtle)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div
                        className="h-full"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: 'var(--accent)',
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* 7. Decision (COLLAPSED) */}
      <CollapsibleSection
        title="Decision"
        isOpen={openSections.decision}
        onToggle={() => toggleSection('decision')}
      >
        <div className="space-y-5">
          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-5 p-5"
            style={{
              backgroundColor: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="md:col-span-2 space-y-1">
              <span className="text-[14px] block" style={{ color: 'var(--text-secondary)' }}>
                Routing reason
              </span>
              <span className="text-[15px]">{d.routing_reason || NOT_AVAILABLE}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[14px] block" style={{ color: 'var(--text-secondary)' }}>
                Confidence
              </span>
              <span className="text-[16px] font-semibold tabular-nums">
                {formatScore(d.composite_confidence)}
              </span>
            </div>
          </div>

          {d.human_decision?.action && (
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              Current saved decision:{' '}
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                {formatStatus(d.human_decision.action)}
              </span>
              {d.human_decision.notes ? ` — ${d.human_decision.notes}` : ''}
            </p>
          )}

          <div className="space-y-2">
            <label htmlFor="decision-notes" className="text-[15px] font-medium block">
              Notes
            </label>
            <textarea
              id="decision-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes explaining your decision"
              className="input-field w-full p-3"
            />
          </div>

          {pendingDecision ? (
            <div className="notice-warning p-5 space-y-3">
              <p className="text-[15px]">
                Confirm saving decision <strong>{pendingDecision.label}</strong> for{' '}
                <strong>{d.case_id}</strong>?
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmDecision}
                  className="btn-primary px-5 py-2.5 text-[15px]"
                >
                  {submitting ? 'Saving...' : 'Confirm and save'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setPendingDecision(null)}
                  className="btn-secondary px-5 py-2.5 text-[15px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              {DECISION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setDecisionMessage(null)
                    setPendingDecision({ value: opt.value, label: opt.label })
                  }}
                  className={`${opt.className} px-5 py-2.5 text-[15px]`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {decisionMessage && (
            <div
              className={`${
                decisionMessage.kind === 'success' ? 'notice-success' : 'notice-error'
              } p-4 text-[15px]`}
            >
              {decisionMessage.text}
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* 8. SAR draft (COLLAPSED, read-only) */}
      <CollapsibleSection
        title="SAR draft"
        isOpen={openSections.sar}
        onToggle={() => toggleSection('sar')}
      >
        {d.sar_narrative ? (
          <pre
            className="p-6 text-[15px] whitespace-pre-wrap leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border)',
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            {d.sar_narrative}
          </pre>
        ) : (
          <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
            Not available
          </p>
        )}
      </CollapsibleSection>
    </div>
  )
}
