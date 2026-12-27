export const NOT_AVAILABLE = 'Not available'

const STATUS_LABELS: Record<string, string> = {
  PENDING_HUMAN_REVIEW: 'Needs review',
  PENDING_INVESTIGATION: 'Pending investigation',
  AUTO_ESCALATED: 'Auto-escalated',
  AUTO_CLOSED: 'Auto-closed',
  APPROVE: 'Approved',
  ESCALATE: 'Escalated',
  FILE_SAR: 'SAR filed',
  CLOSE: 'Closed',
}

export function formatStatus(status?: string | null): string {
  if (!status) return NOT_AVAILABLE
  return STATUS_LABELS[status] || status.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())
}

export function statusBadgeClass(status?: string | null): string {
  switch (status) {
    case 'AUTO_ESCALATED':
    case 'ESCALATE':
    case 'FILE_SAR':
      return 'badge-high'
    case 'PENDING_HUMAN_REVIEW':
    case 'PENDING_INVESTIGATION':
      return 'badge-med'
    case 'AUTO_CLOSED':
    case 'CLOSE':
    case 'APPROVE':
      return 'badge-low'
    default:
      return 'badge-neutral'
  }
}

export function formatRiskLevel(level?: string | null): string {
  if (!level) return NOT_AVAILABLE
  const upper = level.toUpperCase()
  if (upper === 'CRITICAL') return 'Critical'
  if (upper === 'HIGH') return 'High'
  if (upper === 'MEDIUM') return 'Medium'
  if (upper === 'LOW') return 'Low'
  return level
}

export function riskBadgeClass(level?: string | null): string {
  const upper = (level || '').toUpperCase()
  if (upper === 'CRITICAL' || upper === 'HIGH') return 'badge-high'
  if (upper === 'MEDIUM') return 'badge-med'
  if (upper === 'LOW') return 'badge-low'
  return 'badge-neutral'
}

const TYPOLOGY_LABELS: Record<string, string> = {
  BIPARTITE_LAYERING: 'Bipartite multi-tier layering',
  'BIPARTITE MULTI-TIER LAYERING': 'Bipartite multi-tier layering',
  FAN_OUT: 'Rapid fan-out dispersion',
  'RAPID FAN-OUT DISPERSION': 'Rapid fan-out dispersion',
  FAN_IN: 'Fan-in aggregation',
  SCATTER_GATHER: 'Scatter-gather funnel',
  'SCATTER-GATHER BIPARTITE FUNNEL': 'Scatter-gather funnel',
  STRUCTURING: 'Structuring / smurfing',
  'STRUCTURING / SMURFING': 'Structuring / smurfing',
  CYCLE: 'Circular flow / round-tripping',
  'CIRCULAR FLOW / ROUND-TRIPPING': 'Circular flow / round-tripping',
  BENIGN: 'No laundering pattern',
  BENIGN_TRANSACTION_PATTERN: 'No laundering pattern',
}

export function formatTypology(raw?: string | null): string {
  if (!raw) return NOT_AVAILABLE
  const key = raw.trim().toUpperCase()
  return TYPOLOGY_LABELS[key] || raw.replace(/_/g, ' ')
}

const TYPOLOGY_DESCRIPTIONS: Record<string, string> = {
  'BIPARTITE MULTI-TIER LAYERING':
    'Money passes through several layers of intermediary accounts to make the original source harder to trace.',
  BIPARTITE_LAYERING:
    'Money passes through several layers of intermediary accounts to make the original source harder to trace.',
  'RAPID FAN-OUT DISPERSION':
    'One account quickly splits and sends money out to many different recipient accounts.',
  FAN_OUT:
    'One account quickly splits and sends money out to many different recipient accounts.',
  'SCATTER-GATHER BIPARTITE FUNNEL':
    'Money is split across multiple intermediary accounts and then collected back into a destination account.',
  SCATTER_GATHER:
    'Money is split across multiple intermediary accounts and then collected back into a destination account.',
  'STRUCTURING / SMURFING':
    'Large sums are broken into smaller transfers that stay below standard reporting thresholds.',
  STRUCTURING:
    'Large sums are broken into smaller transfers that stay below standard reporting thresholds.',
  'CIRCULAR FLOW / ROUND-TRIPPING':
    'Money moves through a chain of accounts and loops back toward the account it started from.',
  CYCLE:
    'Money moves through a chain of accounts and loops back toward the account it started from.',
  BENIGN_TRANSACTION_PATTERN:
    'No known money-laundering pattern was matched by the compliance rules.',
  BENIGN:
    'No known money-laundering pattern was matched by the compliance rules.',
}

export function getTypologyDescription(raw?: string | null): string | null {
  if (!raw) return null
  const key = raw.trim().toUpperCase()
  return TYPOLOGY_DESCRIPTIONS[key] || null
}

export function formatCurrency(amount?: number | null): string {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return NOT_AVAILABLE
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatNumber(val?: number | null, digits = 0): string {
  if (typeof val !== 'number' || Number.isNaN(val)) return NOT_AVAILABLE
  return val.toFixed(digits)
}

export function formatHours(hours?: number | null): string {
  if (typeof hours !== 'number' || Number.isNaN(hours)) return NOT_AVAILABLE
  return `${hours.toFixed(hours % 1 === 0 ? 0 : 1)} hr${hours === 1 ? '' : 's'}`
}

export function formatEvidenceType(type?: string | null): string {
  if (!type) return NOT_AVAILABLE
  if (type === 'TRANSACTION_RECORD') return 'Transaction record'
  if (type === 'ACCOUNT_LEDGER') return 'Account ledger'
  return type.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())
}

export function formatFeatureName(name?: string | null): string {
  if (!name) return NOT_AVAILABLE
  return name.replace(/_/g, ' ')
}

export function formatScore(val?: number | null): string {
  if (typeof val !== 'number' || Number.isNaN(val)) return NOT_AVAILABLE
  return val.toFixed(2)
}
