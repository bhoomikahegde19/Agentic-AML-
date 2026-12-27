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
} from '../utils/format'

const STATUS_ORDER = [
  'PENDING_HUMAN_REVIEW',
  'AUTO_ESCALATED',
  'ESCALATE',
  'FILE_SAR',
  'AUTO_CLOSED',
  'APPROVE',
  'CLOSE',
  'PENDING_INVESTIGATION',
]

export const AlertsPage: React.FC = () => {
  const navigate = useNavigate()
  const { alerts, alertsLoading, alertsError, fetchAlerts } = useAmlStore()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  const statusCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const a of alerts) {
      const key = a.status || ''
      if (key) counts.set(key, (counts.get(key) || 0) + 1)
    }
    return counts
  }, [alerts])

  const filterOptions = useMemo(() => {
    const opts: Array<{ value: string; label: string }> = [
      { value: 'ALL', label: `All statuses (${alerts.length})` },
    ]
    const seen = new Set<string>()
    for (const s of STATUS_ORDER) {
      const count = statusCounts.get(s)
      if (count) {
        opts.push({ value: s, label: `${formatStatus(s)} (${count})` })
        seen.add(s)
      }
    }
    for (const [s, count] of statusCounts.entries()) {
      if (!seen.has(s)) {
        opts.push({ value: s, label: `${formatStatus(s)} (${count})` })
      }
    }
    return opts
  }, [alerts.length, statusCounts])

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

  const scrollToAlerts = () => {
    const el = document.getElementById('alerts-list')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div>
      {/* Intro band */}
      <section
        className="w-full py-16 sm:py-20"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="max-w-[1200px] mx-auto px-6 space-y-5">
          <h1 className="text-3xl sm:text-[42px] leading-[1.15] font-semibold max-w-2xl">
            Anti-money laundering case review
          </h1>
          <p
            className="text-[17px] leading-relaxed max-w-2xl"
            style={{ color: 'var(--text-secondary)' }}
          >
            Inspect flagged transaction cases, review the underlying money flow and matched rules, and record investigator decisions.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={scrollToAlerts}
              className="btn-primary px-6 py-3 text-[15px]"
            >
              View alerts
            </button>
          </div>
        </div>
      </section>

      {/* Alerts table section */}
      <section
        id="alerts-list"
        className="max-w-[1200px] mx-auto px-6 py-14 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold">Flagged cases</h2>

          {!alertsError && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative sm:w-80">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-secondary)' }}
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search case ID, account, or pattern"
                  aria-label="Search alerts"
                  className="input-field w-full pl-9 pr-3 py-2.5"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="input-field px-3 py-2.5 min-w-[210px]"
              >
                {filterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {alertsError && (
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
        )}

        {!alertsError && (
          <div className="surface-card overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Risk level</th>
                  <th>Pattern</th>
                  <th className="text-right">Total amount</th>
                  <th className="text-right">Accounts</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {alertsLoading ? (
                  <tr>
                    <td colSpan={6} style={{ color: 'var(--text-secondary)' }}>
                      Loading alerts...
                    </td>
                  </tr>
                ) : filteredAlerts.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ color: 'var(--text-secondary)' }}>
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
                          {alert.case_id}
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 text-[13px] font-medium rounded-sm ${riskBadgeClass(
                              alert.risk_level
                            )}`}
                          >
                            {formatRiskLevel(alert.risk_level)}
                          </span>
                        </td>
                        <td>{formatTypology(alert.typology_hint)}</td>
                        <td className="text-right tabular-nums whitespace-nowrap">
                          {formatCurrency(alert.total_amount)}
                        </td>
                        <td
                          className="text-right tabular-nums whitespace-nowrap"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {typeof alert.num_accounts === 'number'
                            ? alert.num_accounts
                            : NOT_AVAILABLE}
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 text-[13px] font-medium rounded-sm ${statusBadgeClass(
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
        )}
      </section>
    </div>
  )
}
