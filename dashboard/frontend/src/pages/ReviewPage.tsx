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
    <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-[#F3F4F6]">Review</h1>
        <p className="text-sm text-[#94A3B8]">
          Cases waiting for human review, followed by previously recorded decisions.
        </p>
      </div>

      {/* Cases needing review */}
      <section className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#263147] flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F3F4F6]">Needs review</h2>
          {!alertsLoading && !alertsError && (
            <span className="text-sm text-[#94A3B8] tabular-nums">
              {pendingCases.length} {pendingCases.length === 1 ? 'case' : 'cases'}
            </span>
          )}
        </div>

        {alertsError ? (
          <div className="p-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-red-300">{alertsError}</p>
            <button
              onClick={() => fetchAlerts()}
              className="px-3.5 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-medium"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#263147] bg-[#161F33] text-[#94A3B8]">
                  <th className="py-3 px-4 font-medium">Case ID</th>
                  <th className="py-3 px-4 font-medium">Risk level</th>
                  <th className="py-3 px-4 font-medium">Pattern</th>
                  <th className="py-3 px-4 font-medium text-right">Total amount</th>
                  <th className="py-3 px-4 font-medium text-right">Accounts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263147]">
                {alertsLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-4 text-center text-[#94A3B8]">
                      Loading cases...
                    </td>
                  </tr>
                ) : pendingCases.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-4 text-center text-[#94A3B8]">
                      No cases are currently waiting for review.
                    </td>
                  </tr>
                ) : (
                  pendingCases.map((c) => {
                    const openCase = () =>
                      navigate(`/case/${encodeURIComponent(c.case_id)}`)
                    return (
                      <tr
                        key={c.case_id}
                        onClick={openCase}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            openCase()
                          }
                        }}
                        tabIndex={0}
                        className="cursor-pointer hover:bg-[#161F33] focus:outline-none focus:bg-[#161F33]"
                      >
                        <td className="py-3.5 px-4 font-mono font-medium text-[#F3F4F6] whitespace-nowrap">
                          {c.case_id}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${riskBadgeClass(
                              c.risk_level
                            )}`}
                          >
                            {formatRiskLevel(c.risk_level)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#E5E7EB]">
                          {formatTypology(c.typology_hint)}
                        </td>
                        <td className="py-3.5 px-4 text-right text-[#E5E7EB] tabular-nums whitespace-nowrap">
                          {formatCurrency(c.total_amount)}
                        </td>
                        <td className="py-3.5 px-4 text-right text-[#94A3B8] tabular-nums whitespace-nowrap">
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
      <section className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#263147] flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F3F4F6]">Decision history</h2>
          {!decisionsLoading && !decisionsError && (
            <span className="text-sm text-[#94A3B8] tabular-nums">
              {decisions.length} {decisions.length === 1 ? 'record' : 'records'}
            </span>
          )}
        </div>

        {decisionsError ? (
          <div className="p-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-red-300">{decisionsError}</p>
            <button
              onClick={() => fetchDecisions()}
              className="px-3.5 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-medium"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#263147] bg-[#161F33] text-[#94A3B8]">
                  <th className="py-3 px-4 font-medium">Case ID</th>
                  <th className="py-3 px-4 font-medium">Decision</th>
                  <th className="py-3 px-4 font-medium">Analyst</th>
                  <th className="py-3 px-4 font-medium">Notes</th>
                  <th className="py-3 px-4 font-medium text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263147]">
                {decisionsLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-4 text-center text-[#94A3B8]">
                      Loading decision history...
                    </td>
                  </tr>
                ) : decisions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-4 text-center text-[#94A3B8]">
                      No decisions recorded yet.
                    </td>
                  </tr>
                ) : (
                  decisions.map((rec) => (
                    <tr
                      key={rec.id}
                      onClick={() =>
                        navigate(`/case/${encodeURIComponent(rec.case_id)}`)
                      }
                      className="cursor-pointer hover:bg-[#161F33]"
                    >
                      <td className="py-3.5 px-4 font-mono font-medium text-[#F3F4F6] whitespace-nowrap">
                        {rec.case_id}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusBadgeClass(
                            rec.decision
                          )}`}
                        >
                          {formatStatus(rec.decision)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#94A3B8] whitespace-nowrap">
                        {rec.analyst_id || NOT_AVAILABLE}
                      </td>
                      <td className="py-3.5 px-4 text-[#E5E7EB]">
                        {rec.notes ? rec.notes : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#94A3B8] tabular-nums whitespace-nowrap">
                        {rec.timestamp || NOT_AVAILABLE}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
