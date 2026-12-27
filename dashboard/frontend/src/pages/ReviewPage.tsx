import React, { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAmlStore } from '../store/useAmlStore'
import {
  NOT_AVAILABLE,
  formatCurrency,
  formatRiskLevel,
  formatStatus,
  formatTypology,
  riskBadgeClass,
  statusBadgeClass,
} from '../utils/format'

export const ReviewPage: React.FC = () => {
  const navigate = useNavigate()
  const {
    alerts,
    alertsLoading,
    alertsError,
    decisions,
    decisionsLoading,
    decisionsError,
    fetchAlerts,
    fetchDecisions,
  } = useAmlStore()

  useEffect(() => {
    fetchAlerts()
    fetchDecisions()
  }, [fetchAlerts, fetchDecisions])

  const pendingCases = useMemo(
    () => alerts.filter((a) => a.status === 'PENDING_HUMAN_REVIEW'),
    [alerts]
  )

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Review</h1>
        <p className="text-[16px]" style={{ color: 'var(--text-secondary)' }}>
          Pending cases awaiting investigator review and previously recorded decisions.
        </p>
      </div>

      {/* Pending cases */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold">Pending cases</h2>
          {!alertsLoading && !alertsError && (
            <span
              className="text-[15px] tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {pendingCases.length} {pendingCases.length === 1 ? 'case' : 'cases'}
            </span>
          )}
        </div>

        {alertsError ? (
          <div className="notice-error p-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[15px]">{alertsError}</p>
            <button
              type="button"
              onClick={() => fetchAlerts()}
              className="btn-primary px-4 py-2 text-[15px]"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="surface-card overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Risk level</th>
                  <th>Pattern</th>
                  <th className="text-right">Total amount</th>
                  <th className="text-right">Accounts</th>
                </tr>
              </thead>
              <tbody>
                {alertsLoading ? (
                  <tr>
                    <td colSpan={5} style={{ color: 'var(--text-secondary)' }}>
                      Loading pending cases...
                    </td>
                  </tr>
                ) : pendingCases.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ color: 'var(--text-secondary)' }}>
                      No cases are waiting for review.
                    </td>
                  </tr>
                ) : (
                  pendingCases.map((c) => {
                    const openCase = () =>
                      navigate(`/case/${encodeURIComponent(c.case_id)}`)
                    return (
                      <tr
                        key={c.case_id}
                        className="clickable-row"
                        onClick={openCase}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            openCase()
                          }
                        }}
                        tabIndex={0}
                      >
                        <td className="font-semibold whitespace-nowrap tabular-nums">
                          {c.case_id}
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 text-[13px] font-medium rounded-sm ${riskBadgeClass(
                              c.risk_level
                            )}`}
                          >
                            {formatRiskLevel(c.risk_level)}
                          </span>
                        </td>
                        <td>{formatTypology(c.typology_hint)}</td>
                        <td className="text-right tabular-nums whitespace-nowrap">
                          {formatCurrency(c.total_amount)}
                        </td>
                        <td
                          className="text-right tabular-nums whitespace-nowrap"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {typeof c.num_accounts === 'number'
                            ? c.num_accounts
                            : NOT_AVAILABLE}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Decision history */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold">Decision history</h2>
          {!decisionsLoading && !decisionsError && (
            <span
              className="text-[15px] tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {decisions.length} {decisions.length === 1 ? 'record' : 'records'}
            </span>
          )}
        </div>

        {decisionsError ? (
          <div className="notice-error p-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[15px]">{decisionsError}</p>
            <button
              type="button"
              onClick={() => fetchDecisions()}
              className="btn-primary px-4 py-2 text-[15px]"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="surface-card overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Decision</th>
                  <th>Analyst</th>
                  <th>Notes</th>
                  <th className="text-right">Time</th>
                </tr>
              </thead>
              <tbody>
                {decisionsLoading ? (
                  <tr>
                    <td colSpan={5} style={{ color: 'var(--text-secondary)' }}>
                      Loading decision history...
                    </td>
                  </tr>
                ) : decisions.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ color: 'var(--text-secondary)' }}>
                      No decisions recorded yet.
                    </td>
                  </tr>
                ) : (
                  decisions.map((rec) => {
                    const openCase = () =>
                      navigate(`/case/${encodeURIComponent(rec.case_id)}`)
                    return (
                      <tr
                        key={rec.id}
                        className="clickable-row"
                        onClick={openCase}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            openCase()
                          }
                        }}
                        tabIndex={0}
                      >
                        <td className="font-semibold whitespace-nowrap tabular-nums">
                          {rec.case_id}
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 text-[13px] font-medium rounded-sm ${statusBadgeClass(
                              rec.decision
                            )}`}
                          >
                            {formatStatus(rec.decision)}
                          </span>
                        </td>
                        <td
                          className="whitespace-nowrap"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {rec.analyst_id || NOT_AVAILABLE}
                        </td>
                        <td>{rec.notes ? rec.notes : '—'}</td>
                        <td
                          className="text-right tabular-nums whitespace-nowrap"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {rec.timestamp || NOT_AVAILABLE}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
