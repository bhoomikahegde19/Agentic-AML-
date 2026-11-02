import { create } from 'zustand'

export interface OverviewData {
  status: string
  benchmark_dataset: string
  hardware: {
    os: string
    python_version: string
    ram_gb: number
    cuda_available: boolean
    gpu_name: string | null
    gpu_vram_gb: number
    recommended_llm: string
  }
  ollama: {
    online: boolean
    host: string
    target_model_present?: boolean
    available_models?: string[]
  }
  headline_metrics: {
    pr_auc: number
    roc_auc: number
    f1: number
    mcc: number
    typology_accuracy: number
    case_recall: number
  }
  academic_metadata: {
    institution: string
    department: string
    project_title: string
    team: string[]
    guides: Array<{ role: string; name: string }>
  }
}

export interface AlertCase {
  case_id: string
  matched_gt_id: string | null
  typology_hint: string
  num_accounts: number
  num_transactions: number
  accounts: string
  tx_ids: string
  total_amount: number
  mean_score: number
  max_score: number
  time_span_hours: number
  start_time: string
  end_time: string
  is_ground_truth_illicit: number
  status?: string
  risk_level?: string
  composite_confidence?: number
}

interface AmlState {
  overview: OverviewData | null
  alerts: AlertCase[]
  selectedCaseId: string
  activeDossier: any | null
  graphData: { nodes: any[]; links: any[] } | null
  decisions: any[]
  loading: boolean
  error: string | null
  fetchOverview: () => Promise<void>
  fetchAlerts: () => Promise<void>
  setSelectedCaseId: (id: string) => void
  fetchCaseDossier: (caseId: string) => Promise<any>
  fetchGraph: (caseId: string) => Promise<void>
  submitDecision: (caseId: string, decision: string, notes?: string) => Promise<boolean>
}

export const useAmlStore = create<AmlState>((set, get) => ({
  overview: null,
  alerts: [],
  selectedCaseId: 'CASE_0001',
  activeDossier: null,
  graphData: null,
  decisions: [],
  loading: false,
  error: null,

  fetchOverview: async () => {
    try {
      const res = await fetch('/api/overview')
      if (res.ok) {
        const data = await res.json()
        set({ overview: data })
      }
    } catch (e) {
      console.error('Failed to fetch overview', e)
    }
  },

  fetchAlerts: async () => {
    set({ loading: true })
    try {
      const res = await fetch('/api/alerts')
      if (res.ok) {
        const data = await res.json()
        set({ alerts: data, loading: false })
      }
    } catch (e: any) {
      set({ error: e.message, loading: false })
    }
  },

  setSelectedCaseId: (id: string) => {
    set({ selectedCaseId: id })
    get().fetchCaseDossier(id)
    get().fetchGraph(id)
  },

  fetchCaseDossier: async (caseId: string) => {
    try {
      const res = await fetch(`/api/case/${caseId}`)
      if (res.ok) {
        const data = await res.json()
        set({ activeDossier: data })
        return data
      }
    } catch (e) {
      console.error('Failed to fetch case dossier', e)
    }
    return null
  },

  fetchGraph: async (caseId: string) => {
    try {
      const res = await fetch(`/api/graph/${caseId}`)
      if (res.ok) {
        const data = await res.json()
        set({ graphData: data })
      }
    } catch (e) {
      console.error('Failed to fetch graph data', e)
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
          analyst_id: 'ANALYST_POC',
          notes: notes || '',
        }),
      })
      if (res.ok) {
        // Refresh alert list and case dossier
        get().fetchAlerts()
        get().fetchCaseDossier(caseId)
        return true
      }
    } catch (e) {
      console.error('Failed to submit decision', e)
    }
    return false
  },
}))
