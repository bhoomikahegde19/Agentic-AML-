import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Radio,
  Play,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Shield,
  Clock,
  Terminal,
  FileText,
  Filter,
  Search,
  Sparkles,
} from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'
import { NetworkGraphViewer } from '../components/NetworkGraphViewer'

export const InvestigatePage: React.FC = () => {
  const { caseId: paramCaseId } = useParams<{ caseId?: string }>()
  const navigate = useNavigate()
  const {
    alerts,
    selectedCaseId,
    activeDossier,
    graphData,
    fetchAlerts,
    setSelectedCaseId,
    fetchCaseDossier,
    fetchGraph,
  } = useAmlStore()

  const [filterTypology, setFilterTypology] = useState<string>('ALL')
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [isLiveRunning, setIsLiveRunning] = useState<boolean>(false)
  const [liveEvents, setLiveEvents] = useState<any[]>([])

  const currentCaseId = paramCaseId || selectedCaseId || 'CASE_0001'

  useEffect(() => {
    fetchAlerts()
  }, [])

  useEffect(() => {
    if (paramCaseId && paramCaseId !== selectedCaseId) {
      setSelectedCaseId(paramCaseId)
    } else {
      fetchCaseDossier(currentCaseId)
      fetchGraph(currentCaseId)
    }
  }, [currentCaseId])

  // Run live SSE streaming investigation
  const runLiveInvestigation = () => {
    setIsLiveRunning(true)
    setLiveEvents([])

    const evtSource = new EventSource(`/api/investigate/${currentCaseId}`)

    evtSource.addEventListener('status', (e) => {
      const data = JSON.parse(e.data)
      setLiveEvents((prev) => [...prev, { type: 'status', data }])
    })

    evtSource.addEventListener('agent_start', (e) => {
      const data = JSON.parse(e.data)
      setLiveEvents((prev) => [...prev, { type: 'agent_start', data }])
    })

    evtSource.addEventListener('agent_finding', (e) => {
      const data = JSON.parse(e.data)
      setLiveEvents((prev) => [...prev, { type: 'agent_finding', data }])
    })

    evtSource.addEventListener('complete', (e) => {
      const data = JSON.parse(e.data)
      setLiveEvents((prev) => [...prev, { type: 'complete', data }])
      setIsLiveRunning(false)
      evtSource.close()
      fetchCaseDossier(currentCaseId)
      fetchAlerts()
    })

    evtSource.onerror = () => {
      setIsLiveRunning(false)
      evtSource.close()
    }
  }

  // Filtered alert list
  const filteredAlerts = alerts.filter((a) => {
    const matchesTyp = filterTypology === 'ALL' || a.typology_hint.includes(filterTypology)
    const matchesSearch =
      a.case_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.accounts.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesTyp && matchesSearch
  })

  return (
    <div className="max-w-[1600px] mx-auto px-4 pt-20 pb-16">
      {/* Split Layout: Left Queue / Right Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Col: Alert Queue (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-panel p-4 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Suspicious Alert Queue
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">{filteredAlerts.length} Cases</span>
            </div>

            {/* Filter and Search */}
            <div className="space-y-2 mb-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search account or case ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-slate-500 font-mono focus:border-cyan-500 outline-none"
                />
              </div>

              <div className="flex gap-1 overflow-x-auto text-[10px] font-mono pb-1">
                {['ALL', 'STRUCTURING', 'FAN_OUT', 'CYCLE', 'SCATTER_GATHER', 'BIPARTITE', 'BENIGN'].map(
                  (typ) => (
                    <button
                      key={typ}
                      onClick={() => setFilterTypology(typ)}
                      className={`px-2 py-0.5 rounded-lg whitespace-nowrap transition-colors ${
                        filterTypology === typ
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : 'text-slate-400 hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      {typ}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Case List */}
            <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
              {filteredAlerts.map((c) => {
                const isSelected = c.case_id === currentCaseId
                const isPendingReview = c.status === 'PENDING_HUMAN_REVIEW'
                const isClosed = c.status === 'AUTO_CLOSED'

                let statusBadge = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                if (isPendingReview) statusBadge = 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                else if (isClosed) statusBadge = 'bg-slate-800 text-slate-400 border-slate-700'

                return (
                  <div
                    key={c.case_id}
                    onClick={() => {
                      setSelectedCaseId(c.case_id)
                      navigate(`/investigate/${c.case_id}`)
                    }}
                    className={`p-3 rounded-xl cursor-pointer transition-all border ${
                      isSelected
                        ? 'glass-panel-glow border-cyan-500/60 bg-cyan-950/20'
                        : 'glass-panel border-white/5 hover:border-white/20 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-white">{c.case_id}</span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border ${statusBadge}`}>
                          {c.status || 'AUTO_ESCALATED'}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-cyan-400 font-bold">
                        Score: {(c.max_score * 100).toFixed(0)}%
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-slate-300 truncate mb-1">
                      {c.typology_hint.replace(/_/g, ' ')}
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>${c.total_amount.toLocaleString()} USD</span>
                      <span>{c.num_accounts} Entities</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Col: Split Forensic Console (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Top Bar for Selected Case */}
          <div className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white font-mono">{currentCaseId} Forensics</h2>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30">
                  {activeDossier?.priority || 'HIGH'} PRIORITY
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {activeDossier?.matched_typologies?.[0] || 'SUSPICIOUS FLOW'}
                </span>
              </div>
              <div className="text-xs text-slate-400 font-mono mt-0.5">
                Total Exposure: ${(activeDossier?.total_amount_usd || 0).toLocaleString()} USD | Entities: {activeDossier?.accounts_involved?.length || 0}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={runLiveInvestigation}
                disabled={isLiveRunning}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isLiveRunning ? 'Investigating...' : 'Run Live with Llama'}</span>
              </button>

              <Link
                to={`/case/${currentCaseId}`}
                className="px-3.5 py-2 rounded-xl glass-panel hover:bg-white/10 text-white text-xs font-medium border border-white/10 flex items-center gap-1.5 transition-all"
              >
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                <span>View Full Dossier</span>
              </Link>
            </div>
          </div>

          {/* Interactive Network Graph */}
          {graphData && (
            <NetworkGraphViewer
              nodes={graphData.nodes}
              links={graphData.links}
              caseId={currentCaseId}
              highlightAccounts={activeDossier?.accounts_involved || []}
            />
          )}

          {/* Agent Forensic Timeline / Log Stream */}
          <div className="glass-panel p-5 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Multi-Agent Forensic Timeline & Tool Findings
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {isLiveRunning ? 'Streaming live execution...' : 'Displaying cached audit findings'}
              </span>
            </div>

            {/* Timeline Stream */}
            <div className="space-y-3 font-mono text-xs">
              {/* Triage Finding */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                <div className="flex items-center justify-between text-cyan-400 font-bold mb-1">
                  <span>[Triage Agent]</span>
                  <span className="text-[10px] text-slate-500">PRIORITY DETERMINATION</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {activeDossier?.agent_findings?.triage?.summary || 'Triage completed priority evaluation.'}
                </p>
              </div>

              {/* Transaction Finding */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                <div className="flex items-center justify-between text-teal-400 font-bold mb-1">
                  <span>[Transaction Forensics Agent]</span>
                  <span className="text-[10px] text-slate-500">LEDGER & SMURFING CHECK</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {activeDossier?.agent_findings?.transaction?.summary || 'Ledger analysis complete.'}
                </p>
              </div>

              {/* Network Finding */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                <div className="flex items-center justify-between text-indigo-400 font-bold mb-1">
                  <span>[Network Forensics Agent]</span>
                  <span className="text-[10px] text-slate-500">TOPOLOGY & CYCLE TRACING</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {activeDossier?.agent_findings?.network?.summary || 'Graph topology analysis complete.'}
                </p>
              </div>

              {/* Compliance Finding */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                <div className="flex items-center justify-between text-amber-400 font-bold mb-1">
                  <span>[AML Compliance Agent + RAG]</span>
                  <span className="text-[10px] text-slate-500">STATUTES & POLICY</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {activeDossier?.agent_findings?.compliance?.summary || 'Compliance verification complete.'}
                </p>
              </div>
            </div>

            {/* Bottom action to case file */}
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-mono">
                Disposition: <strong className="text-white">{activeDossier?.status}</strong> (Confidence: {activeDossier?.composite_confidence})
              </span>
              <Link
                to={`/case/${currentCaseId}`}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono font-bold"
              >
                <span>Read Official SAR Narrative & Download PDF</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
