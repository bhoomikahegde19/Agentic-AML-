import { create } from 'zustand'

export interface AlertCase {
  case_id: string
  matched_gt_id?: string | null
  typology_hint?: string | null
  num_accounts?: number | null
  num_transactions?: number | null
  accounts?: string | null
  tx_ids?: string | null
  total_amount?: number | null
  mean_score?: number | null
  max_score?: number | null
  time_span_hours?: number | null
  start_time?: string | null
  end_time?: string | null
  is_ground_truth_illicit?: number | null
  status?: string | null
  risk_level?: string | null
  composite_confidence?: number | null
}

export interface GraphNode {
  id: string
  label: string
  is_suspicious: boolean
  in_degree?: number
  out_degree?: number
}

export interface GraphLink {
  source: string
  target: string
  amount?: number | null
  timestamp?: string | null
  is_suspicious: boolean
  currency?: string
}

export interface GraphData {
  nodes: GraphNode[]
  links: GraphLink[]
}

export interface DecisionRecord {
  id: number
  case_id: string
  decision: string
  analyst_id?: string | null
  notes?: string | null
  timestamp?: string | null
}

export interface EvidenceItem {
  evidence_id?: string
  type?: string
  reference?: string
  description?: string
}

export interface RagCitation {
  chunk_id?: string
  source_doc?: string
  title?: string
  relevance_score?: number
  snippet?: string
}

export interface AgentFinding {
  agent?: string
  summary?: string
  evidence_refs?: string[]
  indicators?: string[]
  confidence?: number
}

export interface ShapReason {
  feature: string
  importance: number
}

export interface CaseDossier {
  case_id: string
  timestamp?: string | null
  priority?: string | null
  status?: string | null
  risk_score?: number | null
  risk_level?: string | null
  accounts_involved?: string[]
  transactions_involved?: string[]
  total_amount_usd?: number | null
  time_span_hours?: number | null
  matched_typologies?: string[]
  evidence_items?: EvidenceItem[]
  rag_citations?: RagCitation[]
  sar_narrative?: string | null
  risk_reasoning?: string | null
  composite_confidence?: number | null
  routing_reason?: string | null
  agent_findings?: Record<string, AgentFinding>
  shap_reasons?: ShapReason[]
  human_decision?: {
    action?: string
    analyst_id?: string
    notes?: string
  } | null
}

interface AmlState {
  alerts: AlertCase[]
  alertsLoading: boolean
  alertsError: string | null

  activeDossier: CaseDossier | null
  caseLoading: boolean
  caseError: string | null

  graphData: GraphData | null
  graphError: string | null

  decisions: DecisionRecord[]
  decisionsLoading: boolean
  decisionsError: string | null

  fetchAlerts: () => Promise<void>
  fetchCaseDossier: (caseId: string) => Promise<CaseDossier | null>
  fetchGraph: (caseId: string) => Promise<void>
  fetchDecisions: () => Promise<void>
  submitDecision: (caseId: string, decision: string, notes?: string) => Promise<{ ok: boolean; error?: string }>
}

export const useAmlStore = create<AmlState>((set, get) => ({
  alerts: [],
  alertsLoading: false,
  alertsError: null,

  activeDossier: null,
  caseLoading: false,
  caseError: null,

  graphData: null,
  graphError: null,

  decisions: [],
  decisionsLoading: false,
  decisionsError: null,

  fetchAlerts: async () => {
    set({ alertsLoading: true, alertsError: null })
    try {
      const res = await fetch('/api/alerts')
      if (!res.ok) {
        throw new Error(`Failed to load alerts (HTTP ${res.status}).`)
      }
      const data = await res.json()
      set({ alerts: Array.isArray(data) ? data : [], alertsLoading: false })
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to load alerts.'
      set({ alertsError: message, alertsLoading: false })
    }
  },

  fetchCaseDossier: async (caseId: string) => {
    set({ caseLoading: true, caseError: null, activeDossier: null })
    try {
      const res = await fetch(`/api/case/${encodeURIComponent(caseId)}`)
      if (!res.ok) {
        throw new Error(
          res.status === 404
            ? `Case ${caseId} was not found.`
            : `Failed to load case ${caseId} (HTTP ${res.status}).`
        )
      }
      const data: CaseDossier = await res.json()
      set({ activeDossier: data, caseLoading: false })
      return data
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : `Failed to load case ${caseId}.`
      set({ caseError: message, caseLoading: false })
      return null
    }
  },

  fetchGraph: async (caseId: string) => {
    set({ graphError: null, graphData: null })
    try {
      const res = await fetch(`/api/graph/${encodeURIComponent(caseId)}`)
      if (!res.ok) {
        throw new Error(`Failed to load transaction graph (HTTP ${res.status}).`)
      }
      const data: GraphData = await res.json()
      set({
        graphData: {
          nodes: Array.isArray(data?.nodes) ? data.nodes : [],
          links: Array.isArray(data?.links) ? data.links : [],
        },
      })
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to load transaction graph.'
      set({ graphError: message })
    }
  },

  fetchDecisions: async () => {
    set({ decisionsLoading: true, decisionsError: null })
    try {
      const res = await fetch('/api/decisions')
      if (!res.ok) {
        throw new Error(`Failed to load decision history (HTTP ${res.status}).`)
      }
      const data = await res.json()
      set({ decisions: Array.isArray(data) ? data : [], decisionsLoading: false })
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to load decision history.'
      set({ decisionsError: message, decisionsLoading: false })
    }
  },

  submitDecision: async (caseId: string, decision: string, notes?: string) => {
    try {
      const res = await fetch('/api/decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          case_id: caseId,
          decision,
          analyst_id: 'ANALYST_01',
          notes: notes || '',
        }),
      })
      if (!res.ok) {
        return { ok: false, error: `Failed to save decision (HTTP ${res.status}).` }
      }
      await Promise.all([
        get().fetchCaseDossier(caseId),
        get().fetchAlerts(),
        get().fetchDecisions(),
      ])
      return { ok: true }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to save decision.'
      return { ok: false, error: message }
    }
  },
}))
