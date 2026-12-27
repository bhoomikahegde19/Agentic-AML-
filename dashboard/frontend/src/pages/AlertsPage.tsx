import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'
import {
  NOT_AVAILABLE,
  formatCurrency,
  formatRiskLevel,
  formatStatus,
  formatTypology,
  riskBadgeClass,
  statusBadgeClass,
  statusBucket,
} from '../utils/format'

const STATUS_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'PENDING_HUMAN_REVIEW', label: 'Needs review' },
  { value: 'AUTO_ESCALATED', label: 'Auto-escalated' },
  { value: 'AUTO_CLOSED', label: 'Auto-closed' },
  { value: 'APPROVE', label: 'Approved' },
  { value: 'ESCALATE', label: 'Escalated' },
  { value: 'FILE_SAR', label: 'SAR filed' },
  { value: 'CLOSE', label: 'Closed' },
  { value: 'PENDING_INVESTIGATION', label: 'Pending investigation' },
]

export const AlertsPage: React.FC = () => {
  const navigate = useNavigate()
  const { alerts, alertsLoading, alertsError, fetchAlerts } = useAmlStore()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  const counts = useMemo(() => {
    let review = 0
    let escalated = 0
    let closed = 0
    for (const a of alerts) {
      const bucket = statusBucket(a.status)
      if (bucket === 'review') review += 1
      else if (bucket === 'escalated') escalated += 1
      else if (bucket === 'closed') closed += 1
    }
    return { review, escalated, closed }
  }, [alerts])

  const availableFilterOptions = useMemo(() => {
    const present = new Set(alerts.map((a) => a.status).filter(Boolean) as string[])
    return STATUS_FILTER_OPTIONS.filter(
      (opt) => opt.value === 'ALL' || present.has(opt.value)
    )
  }, [alerts])

  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return alerts.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false
      if (!q) return true
      const caseMatch = a.case_id?.toLowerCase().includes(q)
      const accMatch = a.accounts?.toLowerCase().includes(q)
      const patternMatch = formatTypology(a.typology_hint).toLowerCase().includes(q)
      return Boolean(caseMatch || accMatch || patternMatch)
    })
  }, [alerts, search, statusFilter])

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-[#F3F4F6]">Alerts</h1>
        <p className="text-sm text-[#94A3B8]">
          Suspicious cases flagged by the detection model.
        </p>
      </div>

      {/* Three small counts */}
      {!alertsError && (
        <div className="flex flex-wrap gap-3">
          <div className="card px-4 py-3 min-w-[150px]">
            <span className="text-sm text-[#94A3B8] block">Needs review</span>
            <span className="text-xl font-semibold text-amber-300 tabular-nums">
              {alertsLoading ? '—' : counts.review}
            </span>
          </div>
          <div className="card px-4 py-3 min-w-[150px]">
            <span className="text-sm text-[#94A3B8] block">Escalated</span>
            <span className="text-xl font-semibold text-red-300 tabular-nums">
              {alertsLoading ? '—' : counts.escalated}
            </span>
          </div>
          <div className="card px-4 py-3 min-w-[150px]">
            <span className="text-sm text-[#94A3B8] block">Closed</span>
            <span className="text-xl font-semibold text-emerald-300 tabular-nums">
              {alertsLoading ? '—' : counts.closed}
            </span>
          </div>
        </div>
      )}

      {/* Error state */}
      {alertsError && (
        <div className="card p-5 border-red-500/40 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-red-300">{alertsError}</p>
          <button
            onClick={() => fetchAlerts()}
            className="px-3.5 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filters + Table */}
      {!alertsError && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-[#263147] flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by case ID, account, or pattern"
                aria-label="Search alerts"
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#0B1020] border border-[#263147] rounded-lg text-[#E5E7EB] placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="px-3 py-2 text-sm bg-[#0B1020] border border-[#263147] rounded-lg text-[#E5E7EB] focus:outline-none focus:border-[#6366F1]"
            >
              {availableFilterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#263147] text-[#94A3B8] bg-[#161F33]">
                  <th className="py-3 px-4 font-medium">Case ID</th>
                  <th className="py-3 px-4 font-medium">Risk level</th>
                  <th className="py-3 px-4 font-medium">Pattern</th>
                  <th className="py-3 px-4 font-medium text-right">Total amount</th>
                  <th className="py-3 px-4 font-medium text-right">Accounts</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263147]">
                {alertsLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-[#94A3B8]">
                      Loading alerts...
                    </td>
                  </tr>
                ) : filteredAlerts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-[#94A3B8]">
                      No matching alerts found.
                    </td>
                  </tr>
                ) : (
                  filteredAlerts.map((alert) => {
                    const openCase = () =>
                      navigate(`/case/${encodeURIComponent(alert.case_id)}`)
                    return (
                      <tr
                        key={alert.case_id}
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
                          {alert.case_id}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${riskBadgeClass(
                              alert.risk_level
                            )}`}
                          >
                            {formatRiskLevel(alert.risk_level)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#E5E7EB]">
                          {formatTypology(alert.typology_hint)}
                        </td>
                        <td className="py-3.5 px-4 text-right text-[#E5E7EB] tabular-nums whitespace-nowrap">
                          {formatCurrency(alert.total_amount)}
                        </td>
                        <td className="py-3.5 px-4 text-right text-[#94A3B8] tabular-nums whitespace-nowrap">
                          {typeof alert.num_accounts === 'number'
                            ? alert.num_accounts
                            : NOT_AVAILABLE}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusBadgeClass(
                              alert.status
                            )}`}
                          >
                            {formatStatus(alert.status)}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
